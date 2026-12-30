import type { CommandContext } from "@customTypes/command"
import { commandRepository } from "@repositories/command.repository"
import {
	type InteractiveKind,
	type InteractiveRecord,
	interactiveRepository,
} from "@repositories/interactive.repository"
import { messageRepository } from "@repositories/message.repository"
import { analytics } from "@services/analytics"
import { wsManager } from "@services/wsManager"
import { logger } from "@utils/logger"
import {
	decryptPollVote,
	getAggregateVotesInPollMessage,
	getInteractiveResponse,
	getKeyAuthor,
	jidNormalizedUser,
	normalizeMessageContent,
	proto,
	toNumber,
	updateMessageWithEventResponse,
	updateMessageWithPollUpdate,
	type WAMessage,
	type WAMessageKey,
	WAMessageStatus,
	WAMessageStubType,
	type WAMessageUpdate,
	type WASocket,
} from "baileys"
import { handleAntiDeleteEvent } from "./antiDelete"
import { handleInteractiveSendNackFallback } from "./commandMenuPanel"
import { handleGroupModeration } from "./groupModeration"

type NormalizedEventRsvp = "GOING" | "NOT_GOING" | "MAYBE"

type LooseEventResponse = proto.IEventResponse & {
	response?: proto.Message.IEventResponseMessage | null
	eventResponse?: string | number | null
}

function resolveEventResponseBucket(
	rsvp: LooseEventResponse,
): NormalizedEventRsvp | null {
	const raw =
		rsvp.response?.response ??
		rsvp.eventResponseMessage?.response ??
		rsvp.eventResponse
	if (
		raw === proto.Message.EventResponseMessage.EventResponseType.GOING ||
		raw === "GOING" ||
		raw === 1
	) {
		return "GOING"
	}
	if (
		raw === proto.Message.EventResponseMessage.EventResponseType.NOT_GOING ||
		raw === "NOT_GOING" ||
		raw === 2
	) {
		return "NOT_GOING"
	}
	if (
		raw === proto.Message.EventResponseMessage.EventResponseType.MAYBE ||
		raw === "MAYBE" ||
		raw === 3
	) {
		return "MAYBE"
	}
	return null
}

export interface ExtractedInteractiveMeta {
	kind: InteractiveKind
	title: string
	normalizedProto: proto.IMessage
}

/**
 * Extracts Poll or Event metadata and preserves messageContextInfo (messageSecret) from a proto.IMessage.
 */
export function extractInteractiveMeta(
	rawMessage: proto.IMessage | null | undefined,
): ExtractedInteractiveMeta | null {
	if (!rawMessage) return null
	const inner = normalizeMessageContent(rawMessage) || rawMessage
	const poll =
		inner.pollCreationMessage ||
		inner.pollCreationMessageV2 ||
		inner.pollCreationMessageV3
	const event = inner.eventMessage

	const withSecret: proto.IMessage = inner.messageContextInfo?.messageSecret
		? inner
		: {
				...inner,
				messageContextInfo: rawMessage.messageContextInfo,
			}

	if (poll) {
		return {
			kind: "poll",
			title: poll.name || "Untitled Poll",
			normalizedProto: withSecret,
		}
	}

	if (event) {
		return {
			kind: "event",
			title: event.name || "Untitled Event",
			normalizedProto: withSecret,
		}
	}

	return null
}

/**
 * Resolves the canonical WhatsApp JID of a message creator (preferring PN when mapped).
 */
async function resolveCanonicalCreatorJid(
	sock: WASocket,
	msg: Pick<WAMessage, "key">,
): Promise<string> {
	const mePn = sock.authState?.creds?.me?.id || sock.user?.id || ""
	const meNorm = mePn ? jidNormalizedUser(mePn) : ""

	if (msg.key.fromMe && meNorm) {
		return meNorm
	}

	const extKey = msg.key as WAMessage["key"] & { participantAlt?: string }
	const rawCreator =
		extKey.participantAlt || msg.key.participant || msg.key.remoteJid || ""
	if (!rawCreator) return meNorm

	const normCreator = jidNormalizedUser(rawCreator)
	if (normCreator.endsWith("@lid") && sock.signalRepository?.lidMapping) {
		const mappedPn = await sock.signalRepository.lidMapping
			.getPNForLID(normCreator)
			.catch(() => null)
		if (mappedPn) {
			return jidNormalizedUser(mappedPn)
		}
	}
	return normCreator
}

/**
 * Caches a sent/received message in memory and persists Polls/Events with messageSecret to PostgreSQL.
 */
export async function cacheAndPersistInteractiveMessage(
	agentId: string,
	sock: WASocket,
	fullMsg: WAMessage | null | undefined,
): Promise<void> {
	const msgId = fullMsg?.key?.id
	const jid = fullMsg?.key?.remoteJid
	if (!msgId || !jid || !fullMsg.message) return

	const meta = extractInteractiveMeta(fullMsg.message)
	if (!meta) return

	const creatorJid = await resolveCanonicalCreatorJid(sock, fullMsg)
	await interactiveRepository.saveInteractiveMessage({
		agentId,
		jid,
		messageId: msgId,
		kind: meta.kind,
		creatorJid,
		title: meta.title,
		message: meta.normalizedProto,
	})
}

/**
 * Extracts a command trigger payload (`id`) from incoming WhatsApp button, list, template,
 * or native-flow replies via Baileys `getInteractiveResponse()`.
 */
export function extractInteractiveCommandInput(
	rawMessage: proto.IMessage | WAMessage | null | undefined,
): string {
	const res = getInteractiveResponse(rawMessage)
	if (!res) return ""
	return (res.id || "").trim()
}

export interface ResolveStoredMessageOptions {
	expectedFromMe?: boolean
	requireFromMe?: boolean
	ownJids?: ReadonlyArray<string | null | undefined>
}

const handledPollVoteKeys = new Set<string>()
const MAX_TRACKED_POLL_VOTES = 500

function makePollVoteDedupeKey(
	agentId: string,
	chatJid: string,
	voteMsgId: string,
): string {
	return `${agentId}:${chatJid}:${voteMsgId}`
}

function markHandledPollVote(
	agentId: string,
	chatJid: string,
	voteMsgId: string | null | undefined,
): void {
	if (!voteMsgId) return
	if (handledPollVoteKeys.size >= MAX_TRACKED_POLL_VOTES) {
		const oldest = handledPollVoteKeys.values().next().value
		if (oldest) handledPollVoteKeys.delete(oldest)
	}
	handledPollVoteKeys.add(makePollVoteDedupeKey(agentId, chatJid, voteMsgId))
}

function consumeHandledPollVote(
	agentId: string,
	chatJid: string,
	voteMsgId: string | null | undefined,
): boolean {
	if (!voteMsgId) return false
	const key = makePollVoteDedupeKey(agentId, chatJid, voteMsgId)
	if (!handledPollVoteKeys.has(key)) return false
	handledPollVoteKeys.delete(key)
	return true
}

/**
 * Stores a WAMessage in memory under both the legacy `${jid}:${id}` key and a strict
 * `fromMe`-scoped suffix (`:me` / `:them`) as recommended by Baileys v7.2.0+.
 */
export function storeCachedMessage(
	store: Map<string, WAMessage>,
	jid: string,
	msg: WAMessage | null | undefined,
): void {
	const msgId = msg?.key?.id
	if (!msg || !msgId || !jid) return
	store.set(`${jid}:${msgId}`, msg)
	if (typeof msg.key.fromMe === "boolean") {
		store.set(`${jid}:${msgId}:${msg.key.fromMe ? "me" : "them"}`, msg)
	}
}

/**
 * Resolves a cached WAMessage from `messageStore`, enforcing exact `fromMe` scoping when requested
 * while falling back cleanly to legacy `${jid}:${id}` entries.
 */
export function getCachedMessage(
	store: Map<string, WAMessage>,
	jid: string,
	msgId: string,
	expectedFromMe?: boolean,
): WAMessage | undefined {
	if (typeof expectedFromMe === "boolean") {
		const scoped = store.get(
			`${jid}:${msgId}:${expectedFromMe ? "me" : "them"}`,
		)
		if (scoped) return scoped
		const legacy = store.get(`${jid}:${msgId}`)
		if (legacy && Boolean(legacy.key?.fromMe) === expectedFromMe) {
			return legacy
		}
		return undefined
	}
	return (
		store.get(`${jid}:${msgId}`) ||
		store.get(`${jid}:${msgId}:me`) ||
		store.get(`${jid}:${msgId}:them`)
	)
}

/**
 * Resolves a stored proto.IMessage from memory store first, falling back to PostgreSQL interactive_messages.
 * Enforces strict `fromMe` / ownership boundaries per Baileys v7.2.0 `getMessage` semantics.
 */
export async function resolveStoredProtoMessage(
	agentId: string,
	jid: string | null | undefined,
	msgId: string | null | undefined,
	messageStore: Map<string, WAMessage>,
	options?: ResolveStoredMessageOptions,
): Promise<proto.IMessage | undefined> {
	if (!jid || !msgId) return undefined
	const effectiveExpectedFromMe =
		typeof options?.expectedFromMe === "boolean"
			? options.expectedFromMe
			: options?.requireFromMe
				? true
				: undefined
	const cached = getCachedMessage(
		messageStore,
		jid,
		msgId,
		effectiveExpectedFromMe,
	) as (WAMessage & Partial<proto.IMessage>) | undefined
	if (cached) {
		if (options?.requireFromMe && cached.key?.fromMe !== true) {
			return undefined
		}
		return (cached.message || cached) as proto.IMessage
	}

	const dbRecord = await interactiveRepository.getInteractiveMessage(
		agentId,
		jid,
		msgId,
	)
	if (dbRecord) {
		const normalizedCreator = dbRecord.creatorJid
			? jidNormalizedUser(dbRecord.creatorJid)
			: ""
		const allowedOwners = new Set(
			(options?.ownJids ?? [])
				.filter((v): v is string => Boolean(v))
				.map((v) => jidNormalizedUser(v)),
		)
		const isOwned =
			allowedOwners.size > 0
				? Boolean(normalizedCreator) && allowedOwners.has(normalizedCreator)
				: true

		if (options?.requireFromMe && allowedOwners.size > 0 && !isOwned) {
			return undefined
		}
		if (
			options?.expectedFromMe === false &&
			allowedOwners.size > 0 &&
			normalizedCreator &&
			isOwned
		) {
			return undefined
		}

		const synthetic: WAMessage = {
			key: {
				remoteJid: jid,
				id: msgId,
				fromMe: options?.expectedFromMe ?? isOwned,
			},
			message: dbRecord.messageJson,
			pollUpdates:
				dbRecord.kind === "poll"
					? (dbRecord.updatesJson as proto.IPollUpdate[])
					: undefined,
			eventResponses:
				dbRecord.kind === "event"
					? (dbRecord.updatesJson as proto.IEventResponse[])
					: undefined,
		}
		storeCachedMessage(messageStore, jid, synthetic)
		return dbRecord.messageJson
	}

	return undefined
}

async function resolveLidAndPnCandidates(
	sock: WASocket,
	jids: (string | null | undefined)[],
): Promise<string[]> {
	const candidates: string[] = []
	for (const raw of jids) {
		if (!raw) continue
		const norm = jidNormalizedUser(raw)
		if (norm && !candidates.includes(norm)) {
			candidates.push(norm)
		}
		if (norm.endsWith("@lid") && sock.signalRepository?.lidMapping) {
			const pn = await sock.signalRepository.lidMapping
				.getPNForLID(norm)
				.catch(() => null)
			if (pn) {
				const cleanPn = jidNormalizedUser(pn)
				if (cleanPn && !candidates.includes(cleanPn)) {
					candidates.push(cleanPn)
				}
			}
		} else if (
			norm.endsWith("@s.whatsapp.net") &&
			sock.signalRepository?.lidMapping
		) {
			const lid = await sock.signalRepository.lidMapping
				.getLIDForPN(norm)
				.catch(() => null)
			if (lid) {
				const cleanLid = jidNormalizedUser(lid)
				if (cleanLid && !candidates.includes(cleanLid)) {
					candidates.push(cleanLid)
				}
			}
		}
	}
	return candidates
}

/**
 * Decrypts incoming pollUpdateMessage payloads arriving via messages.upsert and persists tally updates.
 */
export async function handleIncomingPollVote(
	agentId: string,
	sock: WASocket,
	msg: WAMessage,
	messageStore: Map<string, WAMessage>,
): Promise<boolean> {
	const pollUpdateMsg = msg.message?.pollUpdateMessage
	const creationKey = pollUpdateMsg?.pollCreationMessageKey
	if (!pollUpdateMsg?.vote || !creationKey?.id) {
		return false
	}

	const chatJid = creationKey.remoteJid || msg.key.remoteJid
	if (!chatJid) return false

	const dbRecord = await interactiveRepository.getInteractiveMessage(
		agentId,
		chatJid,
		creationKey.id,
	)
	const pollProto =
		dbRecord?.messageJson ||
		(await resolveStoredProtoMessage(
			agentId,
			chatJid,
			creationKey.id,
			messageStore,
		))

	const pollEncKey = pollProto?.messageContextInfo?.messageSecret
	if (!pollEncKey) {
		logger.warn(
			"/modules/baileys/utils/interactiveMessages.ts",
			`[${agentId}] Missing messageSecret for poll ${creationKey.id} in ${chatJid}; cannot decrypt vote.`,
		)
		return false
	}

	const meId = sock.authState?.creds?.me?.id || sock.user?.id || ""
	const meLid = sock.authState?.creds?.me?.lid || sock.user?.lid || ""
	const meNorm = meId ? jidNormalizedUser(meId) : ""
	const meLidNorm = meLid ? jidNormalizedUser(meLid) : ""

	const extVoteKey = msg.key as WAMessage["key"] & {
		participantAlt?: string
		remoteJidAlt?: string
	}
	const extCreationKey = creationKey as typeof creationKey & {
		participantAlt?: string
	}

	const creatorCandidates = await resolveLidAndPnCandidates(sock, [
		dbRecord?.creatorJid,
		creationKey.fromMe ? meNorm : undefined,
		creationKey.fromMe ? meLidNorm : undefined,
		extCreationKey.participantAlt,
		creationKey.participant,
		getKeyAuthor(creationKey, meNorm || "me"),
	])

	const voterCandidates = await resolveLidAndPnCandidates(sock, [
		msg.key.fromMe ? meNorm : undefined,
		msg.key.fromMe ? meLidNorm : undefined,
		extVoteKey.participantAlt,
		extVoteKey.remoteJidAlt,
		msg.key.participant,
		msg.key.remoteJid,
		getKeyAuthor(msg.key, meNorm || "me"),
	])

	let decryptedVote: proto.Message.PollVoteMessage | null = null
	let matchedVoterJid = voterCandidates[0] || getKeyAuthor(msg.key, meNorm)

	for (const pollCreatorJid of creatorCandidates) {
		for (const voterJid of voterCandidates) {
			try {
				decryptedVote = decryptPollVote(pollUpdateMsg.vote, {
					pollCreatorJid,
					pollMsgId: creationKey.id,
					pollEncKey,
					voterJid,
				})
				matchedVoterJid = voterJid
				break
			} catch {
				// Try next PN/LID identity permutation
			}
		}
		if (decryptedVote) break
	}

	if (!decryptedVote) {
		logger.warn(
			"/modules/baileys/utils/interactiveMessages.ts",
			`[${agentId}] Failed decrypting poll vote on ${creationKey.id} across ${creatorCandidates.length}x${voterCandidates.length} JID candidates.`,
		)
		return false
	}

	const pollUpdate: proto.IPollUpdate = {
		pollUpdateMessageKey: msg.key,
		vote: decryptedVote,
		senderTimestampMs: toNumber(pollUpdateMsg.senderTimestampMs),
	}

	await interactiveRepository.upsertPollVote(
		agentId,
		chatJid,
		creationKey.id,
		pollUpdate,
	)
	markHandledPollVote(agentId, chatJid, msg.key.id)

	const cachedMsg = getCachedMessage(messageStore, chatJid, creationKey.id)
	if (cachedMsg) {
		updateMessageWithPollUpdate(cachedMsg, pollUpdate)
	}

	analytics.track({
		eventName: "poll_vote_received",
		category: "whatsapp",
		platform: "whatsapp",
		agentId,
		userId: matchedVoterJid,
		displayName: msg.pushName || null,
		chatJid,
		params: {
			pollMessageId: creationKey.id,
			selectedCount: decryptedVote.selectedOptions?.length || 0,
			pollTitle: dbRecord?.title || undefined,
		},
	})

	return true
}

/**
 * Handles Baileys 'messages.update' batches for pollVotes, eventResponses, and in-place edits.
 */
export async function handleMessagesUpdateEvents(
	updates: WAMessageUpdate[],
	ctx: {
		agentId: string
		sock: WASocket
		messageStore: Map<string, WAMessage>
	},
): Promise<void> {
	if (!updates?.length) return
	const { agentId, messageStore } = ctx

	for (const { key, update } of updates) {
		const chatJid = key.remoteJid
		const msgId = key.id
		if (!chatJid || !msgId) continue

		// Sync asynchronous delivery failures (e.g. NACK 479 smax-invalid) and auto-fallback rejected interactive panels
		if (update.status === WAMessageStatus.ERROR) {
			const stubParams = Array.isArray(update.messageStubParameters)
				? update.messageStubParameters
				: []
			const errorCode = stubParams[0] ? String(stubParams[0]) : undefined
			const failedRecord = await messageRepository.patchMessageContent(
				agentId,
				msgId,
				(current) => ({
					status: "failed",
					content: {
						...current.content,
						...(errorCode ? { errorCode } : {}),
					},
				}),
			)
			if (failedRecord) {
				wsManager.broadcast({
					type: "message_update",
					agentId,
					payload: failedRecord,
				})
			}

			try {
				await handleInteractiveSendNackFallback({
					agentId,
					sock: ctx.sock,
					key,
					status: update.status,
					stubParameters: stubParams,
				})
			} catch (err) {
				logger.warn(
					"/modules/baileys/utils/interactiveMessages.ts",
					`[${agentId}] Async interactive NACK fallback failed for ${msgId}: ${err}`,
				)
			}
		}

		if (update.pollUpdates?.length) {
			for (const voteUpdate of update.pollUpdates) {
				const voteMsgId = voteUpdate.pollUpdateMessageKey?.id
				if (!consumeHandledPollVote(agentId, chatJid, voteMsgId)) {
					const updatedRecord = await interactiveRepository.upsertPollVote(
						agentId,
						chatJid,
						msgId,
						voteUpdate,
					)
					const voteKey = voteUpdate.pollUpdateMessageKey
					const voterJid = voteKey
						? commandRepository.normalizeJid(
								voteKey.participant || voteKey.remoteJid || "",
							)
						: null
					analytics.track({
						eventName: "poll_vote_received",
						category: "whatsapp",
						platform: "whatsapp",
						agentId,
						userId: voterJid,
						chatJid,
						params: {
							pollMessageId: msgId,
							selectedCount: voteUpdate.vote?.selectedOptions?.length || 0,
							pollTitle: updatedRecord?.title || undefined,
						},
					})
				}
				const cached = getCachedMessage(messageStore, chatJid, msgId)
				if (cached) {
					updateMessageWithPollUpdate(cached, voteUpdate)
				}
			}
		}

		if (update.eventResponses?.length) {
			for (const rsvp of update.eventResponses) {
				const updatedRecord = await interactiveRepository.upsertEventResponse(
					agentId,
					chatJid,
					msgId,
					rsvp,
				)
				const cached = getCachedMessage(messageStore, chatJid, msgId)
				if (cached) {
					updateMessageWithEventResponse(cached, rsvp)
				}
				const rsvpKey = rsvp.eventResponseMessageKey
				const responder = rsvpKey
					? commandRepository.normalizeJid(
							rsvpKey.participant || rsvpKey.remoteJid || "",
						)
					: null
				const bucket = resolveEventResponseBucket(rsvp as LooseEventResponse)
				analytics.track({
					eventName: "event_rsvp_received",
					category: "whatsapp",
					platform: "whatsapp",
					agentId,
					userId: responder,
					chatJid,
					params: {
						eventMessageId: msgId,
						response: bucket ?? undefined,
						eventTitle: updatedRecord?.title || undefined,
					},
				})
			}
		}

		// Sync revoked (deleted for everyone) messages: run hybrid Anti-Delete before overwriting DB row
		if (update.messageStubType === WAMessageStubType.REVOKE) {
			await handleAntiDeleteEvent({
				agentId,
				sock: ctx.sock,
				chatJid,
				msgId,
				messageStore,
			})
			const updatedRecord = await messageRepository.patchMessageContent(
				agentId,
				msgId,
				(current) => ({
					content: {
						...current.content,
						...(current.content.originalText === undefined &&
						typeof current.content.text === "string" &&
						current.content.deleted !== true
							? { originalText: current.content.text }
							: {}),
						deleted: true,
						text: "This message was deleted",
					},
				}),
			)
			if (updatedRecord) {
				wsManager.broadcast({
					type: "message_update",
					agentId,
					payload: updatedRecord,
				})
			}
			continue
		}

		// Sync edited text/caption payloads in memory store, PostgreSQL & WebSocket
		const editedInner = update.message?.editedMessage?.message
		if (editedInner) {
			const cached = getCachedMessage(messageStore, chatJid, msgId)
			if (cached) {
				cached.message = editedInner
			}
			const nextText =
				editedInner.conversation ||
				editedInner.extendedTextMessage?.text ||
				editedInner.imageMessage?.caption ||
				editedInner.videoMessage?.caption ||
				""
			const updatedRecord = await messageRepository.patchMessageContent(
				agentId,
				msgId,
				(current) => ({
					content: {
						...current.content,
						...(nextText ? { text: nextText, caption: nextText } : {}),
						edited: true,
					},
				}),
			)
			if (updatedRecord) {
				wsManager.broadcast({
					type: "message_update",
					agentId,
					payload: updatedRecord,
				})
			}

			// Enforce group Anti-Link / Anti-Toxic rules on edited group messages too
			if (chatJid.endsWith("@g.us") && !key.fromMe) {
				try {
					const groupSettings = await commandRepository.getGroupSettings(
						agentId,
						chatJid,
					)
					if (
						groupSettings.botEnabled &&
						(groupSettings.antiLinkEnabled || groupSettings.antiToxicEnabled)
					) {
						const senderJid = commandRepository.normalizeJid(
							key.participant || chatJid,
						)
						await handleGroupModeration({
							agentId,
							sock: ctx.sock,
							rawMsg: { key, message: editedInner },
							jid: chatJid,
							senderJid,
							groupSettings,
						})
					}
				} catch (err) {
					logger.warn(
						"/modules/baileys/utils/interactiveMessages.ts",
						`[${agentId}] Failed enforcing group moderation on edited message ${msgId}: ${err}`,
					)
				}
			}
		}
	}
}

/**
 * Aggregates and formats Poll vote counts + voter mentions cleanly for WhatsApp display.
 */
export function formatPollResultText(
	record: InteractiveRecord,
	meId?: string,
): { text: string; mentions: string[] } {
	const meNorm = meId ? jidNormalizedUser(meId) : undefined
	const aggregated = getAggregateVotesInPollMessage(
		{
			message: record.messageJson,
			pollUpdates: record.updatesJson as proto.IPollUpdate[],
		},
		meNorm,
	)

	const totalVotes = aggregated.reduce(
		(sum, opt) => sum + (opt.voters?.length || 0),
		0,
	)
	const uniqueVoters = new Set<string>()
	const optionLines = aggregated.map((opt, idx) => {
		const voters = (opt.voters || [])
			.map((v) => commandRepository.normalizeJid(v))
			.filter(Boolean)
		for (const v of voters) uniqueVoters.add(v)

		const pct =
			totalVotes > 0 ? Math.round((voters.length / totalVotes) * 100) : 0
		const barFilled = Math.round(pct / 10)
		const bar = `${"█".repeat(barFilled)}${"░".repeat(10 - barFilled)}`
		const voterList =
			voters.length > 0
				? voters.map((v) => `@${v.split("@")[0]}`).join(", ")
				: "_No votes yet_"

		return (
			`*${idx + 1}. ${opt.name}*\n` +
			`   [${bar}] *${voters.length}* vote(s) (${pct}%)\n` +
			`   👤 ${voterList}`
		)
	})

	const text =
		`📊 *Poll Results: ${record.title || "Poll"}*\n` +
		`🗳️ Total selections: *${totalVotes}* (${uniqueVoters.size} voter(s))\n` +
		`───────────────────────────\n` +
		`${optionLines.join("\n\n")}`

	return {
		text,
		mentions: Array.from(uniqueVoters),
	}
}

/**
 * Aggregates and formats Event RSVP responses cleanly for WhatsApp display.
 */
export function formatEventResultText(
	record: InteractiveRecord,
	meId?: string,
): { text: string; mentions: string[] } {
	const meNorm = meId ? jidNormalizedUser(meId) : undefined
	const responsesByBucket: Record<NormalizedEventRsvp, string[]> = {
		GOING: [],
		MAYBE: [],
		NOT_GOING: [],
	}

	// Supports Baileys process-message shape (response), WAProto shape (eventResponseMessage), and stringified eventResponse
	for (const rawItem of (record.updatesJson || []) as LooseEventResponse[]) {
		const bucket = resolveEventResponseBucket(rawItem)
		if (!bucket) continue
		const responder = getKeyAuthor(rawItem.eventResponseMessageKey, meNorm)
		const normalized = responder
			? commandRepository.normalizeJid(responder)
			: ""
		if (normalized && !responsesByBucket[bucket].includes(normalized)) {
			responsesByBucket[bucket].push(normalized)
		}
	}

	const eventMsg = record.messageJson.eventMessage
	const startSec = eventMsg?.startTime ? toNumber(eventMsg.startTime) : 0
	const startStr =
		startSec > 0
			? new Date(startSec * 1000).toLocaleString("en-GB", {
					dateStyle: "medium",
					timeStyle: "short",
				})
			: "Scheduled"

	const labelMap: Record<NormalizedEventRsvp, string> = {
		GOING: "✅ Going",
		MAYBE: "🤔 Maybe",
		NOT_GOING: "❌ Not Going",
	}

	const allMentions = new Set<string>()
	const orderedBuckets: NormalizedEventRsvp[] = ["GOING", "MAYBE", "NOT_GOING"]
	const sections = orderedBuckets.map((bucket) => {
		const responders = responsesByBucket[bucket]
		for (const r of responders) allMentions.add(r)

		const tagList =
			responders.length > 0
				? responders.map((r) => `@${r.split("@")[0]}`).join(", ")
				: "_None_"
		return `*${labelMap[bucket]} (${responders.length}):*\n${tagList}`
	})

	const text =
		`📅 *Event RSVP Summary: ${record.title || "Event"}*\n` +
		`🕒 *Starts:* ${startStr}\n` +
		`───────────────────────────\n` +
		`${sections.join("\n\n")}`

	return {
		text,
		mentions: Array.from(allMentions),
	}
}

/**
 * Parses pipe-delimited Poll command arguments cleanly (`question | opt1 | opt2 ...` + optional `--multi`).
 */
export function parsePollInput(rawText: string): {
	name: string
	values: string[]
	selectableCount: number
} | null {
	let cleaned = rawText.trim()
	let selectableCount = 1

	if (/(?:^|\s)(--multi|-m)(?=\s|$)/i.test(cleaned)) {
		selectableCount = 0
		cleaned = cleaned.replace(/(?:^|\s)(--multi|-m)(?=\s|$)/gi, " ").trim()
	}

	const parts = cleaned
		.split("|")
		.map((s) => s.trim())
		.filter(Boolean)

	if (parts.length < 3) return null
	const name = parts[0]
	if (!name) return null

	const values = Array.from(new Set(parts.slice(1))).slice(0, 12)
	if (values.length < 2) return null

	return {
		name,
		values,
		selectableCount,
	}
}

/**
 * Parses natural user date/time expressions (YYYY-MM-DD HH:MM, DD/MM/YYYY HH:MM, HH:MM, besok HH:MM, +2h).
 */
export function parseEventDateTime(
	rawInput: string,
	now = new Date(),
): Date | null {
	const input = rawInput.trim()
	if (!input) return null

	// 1. Relative offset: +30m, +2h, +1d
	const relMatch = input.match(/^\+(\d+)\s*([mhd])$/i)
	if (relMatch?.[1] && relMatch[2]) {
		const amount = Number.parseInt(relMatch[1], 10)
		const unit = relMatch[2].toLowerCase()
		if (!Number.isFinite(amount) || amount <= 0) return null
		const multiplier =
			unit === "m" ? 60_000 : unit === "h" ? 3_600_000 : 86_400_000
		return new Date(now.getTime() + amount * multiplier)
	}

	// 2. Time-only or relative day + HH:MM (e.g. "20:00", "besok 19:30", "today 21:00")
	const relDayMatch = input.match(
		/^(?:(today|hari\s*ini|tomorrow|besok)\s+)?(\d{1,2})[:.](\d{2})$/i,
	)
	if (relDayMatch?.[2] && relDayMatch[3]) {
		const dayKeyword = (relDayMatch[1] || "").toLowerCase().replace(/\s+/g, "")
		const hour = Number.parseInt(relDayMatch[2], 10)
		const minute = Number.parseInt(relDayMatch[3], 10)
		if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null

		const d = new Date(now.getTime())
		d.setHours(hour, minute, 0, 0)
		if (dayKeyword === "tomorrow" || dayKeyword === "besok") {
			d.setDate(d.getDate() + 1)
		} else if (!dayKeyword && d.getTime() <= now.getTime()) {
			// If bare time like "20:00" already passed today, schedule for tomorrow
			d.setDate(d.getDate() + 1)
		}
		return d
	}

	// 3. DD/MM/YYYY HH:MM or DD-MM-YYYY HH:MM
	const dmyMatch = input.match(
		/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[\sT]+(\d{1,2})[:.](\d{2}))?$/,
	)
	if (dmyMatch?.[1] && dmyMatch[2] && dmyMatch[3]) {
		const day = Number.parseInt(dmyMatch[1], 10)
		const month = Number.parseInt(dmyMatch[2], 10)
		const year = Number.parseInt(dmyMatch[3], 10)
		const hour = dmyMatch[4] ? Number.parseInt(dmyMatch[4], 10) : 9
		const minute = dmyMatch[5] ? Number.parseInt(dmyMatch[5], 10) : 0
		if (
			month < 1 ||
			month > 12 ||
			day < 1 ||
			day > 31 ||
			hour > 23 ||
			minute > 59
		) {
			return null
		}
		const d = new Date(year, month - 1, day, hour, minute, 0, 0)
		return Number.isNaN(d.getTime()) ? null : d
	}

	// 4. YYYY-MM-DD HH:MM or ISO-like string
	const ymdMatch = input.match(
		/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[\sT]+(\d{1,2})[:.](\d{2}))?$/,
	)
	if (ymdMatch?.[1] && ymdMatch[2] && ymdMatch[3]) {
		const year = Number.parseInt(ymdMatch[1], 10)
		const month = Number.parseInt(ymdMatch[2], 10)
		const day = Number.parseInt(ymdMatch[3], 10)
		const hour = ymdMatch[4] ? Number.parseInt(ymdMatch[4], 10) : 9
		const minute = ymdMatch[5] ? Number.parseInt(ymdMatch[5], 10) : 0
		if (
			month < 1 ||
			month > 12 ||
			day < 1 ||
			day > 31 ||
			hour > 23 ||
			minute > 59
		) {
			return null
		}
		const d = new Date(year, month - 1, day, hour, minute, 0, 0)
		return Number.isNaN(d.getTime()) ? null : d
	}

	const fallback = new Date(input)
	return Number.isNaN(fallback.getTime()) ? null : fallback
}

export const PIN_DURATION_MAP: Record<
	string,
	{ seconds: 86400 | 604800 | 2592000; label: string }
> = {
	"24h": { seconds: 86400, label: "24 Hours" },
	"1d": { seconds: 86400, label: "24 Hours" },
	"86400": { seconds: 86400, label: "24 Hours" },
	"7d": { seconds: 604800, label: "7 Days" },
	"7": { seconds: 604800, label: "7 Days" },
	"604800": { seconds: 604800, label: "7 Days" },
	"30d": { seconds: 2592000, label: "30 Days" },
	"30": { seconds: 2592000, label: "30 Days" },
	"2592000": { seconds: 2592000, label: "30 Days" },
}

/**
 * Resolves a stored Poll or Event record either from a replied message or the latest record in chat.
 */
export async function resolveInteractiveTarget(
	ctx: CommandContext,
	kind: InteractiveKind,
): Promise<InteractiveRecord | null> {
	const quoted = await ctx.getQuotedMessage()
	if (quoted?.key?.id) {
		const exact = await interactiveRepository.getInteractiveMessage(
			ctx.agentId,
			ctx.jid,
			quoted.key.id,
		)
		if (exact && exact.kind === kind) {
			return exact
		}
	}

	return await interactiveRepository.getLatestInteractiveMessage(
		ctx.agentId,
		ctx.jid,
		kind,
	)
}

/**
 * Shared handler for pinning or unpinning a replied chat message using Baileys PinInChatMessage.
 */
export async function executePinMessageAction(
	ctx: CommandContext,
	args: string[],
	mode: "pin" | "unpin",
	messageStore: Map<string, WAMessage>,
): Promise<void> {
	const quoted = await ctx.getQuotedMessage()
	if (!quoted?.key?.id) {
		await ctx.reply(
			`❌ Reply to the message you want to ${mode}!\nExample: *${ctx.prefix}${ctx.commandName}*${mode === "pin" ? " `[24h | 7d | 30d]`" : ""} (replying to target message)`,
		)
		return
	}

	const durationKey = (args[0] || "7d").toLowerCase()
	const durationEntry = PIN_DURATION_MAP[durationKey]
	if (mode === "pin" && args[0] && !durationEntry) {
		await ctx.reply(
			`❌ Invalid pin duration *"${args[0]}"*.\nSupported durations: \`24h\`, \`7d\` (default), \`30d\``,
		)
		return
	}

	const cached = getCachedMessage(messageStore, ctx.jid, quoted.key.id)
	const sourceKey = cached?.key || quoted.key
	const targetKey: WAMessageKey = {
		remoteJid: ctx.jid,
		id: sourceKey.id || quoted.key.id,
		fromMe: Boolean(sourceKey.fromMe),
		...(ctx.isGroup && sourceKey.participant
			? { participant: sourceKey.participant }
			: {}),
	}

	try {
		if (mode === "pin") {
			const resolved = durationEntry || {
				seconds: 604800 as const,
				label: "7 Days",
			}
			await ctx.sock.sendMessage(ctx.jid, {
				pin: targetKey,
				type: proto.PinInChat.Type.PIN_FOR_ALL,
				time: resolved.seconds,
			})
			await ctx.reply(`📌 Message pinned for *${resolved.label}*.`)
			return
		}

		await ctx.sock.sendMessage(ctx.jid, {
			pin: targetKey,
			type: proto.PinInChat.Type.UNPIN_FOR_ALL,
		})
		await ctx.reply("📍 Message unpinned from chat.")
	} catch (error) {
		await ctx.reply(`❌ Failed to ${mode} message: ${error}`)
	}
}
