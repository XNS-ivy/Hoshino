import type NodeCache from "@cacheable/node-cache"
import type { CommandContext } from "@customTypes/command"
import { commandRepository } from "@repositories/command.repository"
import {
	findGroupParticipant,
	getParticipantIdentities,
	invalidateCachedGroupMetadata,
	resolveUserIdentities,
	setCachedGroupMetadata,
	withTimeout,
} from "@services/contextBuilder"
import type { GroupMetadata, GroupParticipant, WASocket } from "baileys"

export interface ResolvedGroupTarget {
	inputJid: string
	targetIdentities: string[]
	matchedParticipant: GroupParticipant | undefined
	preferredJid: string
	groupMeta: GroupMetadata | null
}

export interface ParticipantActionResult {
	ok: boolean
	status: string
	usedJid: string
	error?: string
}

/**
 * Fetches group metadata from cache or socket fallback.
 */
const GROUP_METADATA_TIMEOUT_MS = 5000
const GROUP_METADATA_FAILURE_TTL_MS = 30_000

const inFlightGroupQueries = new WeakMap<
	WASocket,
	Map<string, Promise<GroupMetadata | undefined>>
>()
const failedGroupUntil = new WeakMap<WASocket, Map<string, number>>()

/**
 * Fetches group metadata with caching, per-socket in-flight deduplication,
 * negative failure cooldown, and a bounded timeout so message processing
 * cannot stall when WhatsApp group queries hang or error.
 */
export async function getOrFetchGroupMetadata(
	sock: WASocket,
	jid: string,
	groupCache: NodeCache<unknown>,
	timeoutMs: number = GROUP_METADATA_TIMEOUT_MS,
): Promise<GroupMetadata | undefined> {
	if (!jid.endsWith("@g.us")) {
		return undefined
	}

	const cached = groupCache.get(jid) as GroupMetadata | undefined
	if (cached) {
		setCachedGroupMetadata(jid, cached, sock)
		return cached
	}

	let cooldownMap = failedGroupUntil.get(sock)
	if (!cooldownMap) {
		cooldownMap = new Map()
		failedGroupUntil.set(sock, cooldownMap)
	}

	const retryAfter = cooldownMap.get(jid)
	if (retryAfter !== undefined) {
		if (Date.now() < retryAfter) {
			return undefined
		}
		cooldownMap.delete(jid)
	}

	let socketInFlight = inFlightGroupQueries.get(sock)
	if (!socketInFlight) {
		socketInFlight = new Map()
		inFlightGroupQueries.set(sock, socketInFlight)
	}

	const existing = socketInFlight.get(jid)
	if (existing) {
		return existing
	}

	const fetchPromise = (async (): Promise<GroupMetadata | undefined> => {
		let timer: ReturnType<typeof setTimeout> | undefined
		try {
			const timeoutPromise = new Promise<never>((_, reject) => {
				timer = setTimeout(() => {
					reject(new Error(`Group metadata timeout after ${timeoutMs}ms`))
				}, timeoutMs)
			})

			const meta = await Promise.race([sock.groupMetadata(jid), timeoutPromise])
			if (meta) {
				cooldownMap.delete(jid)
				groupCache.set(jid, meta)
				setCachedGroupMetadata(jid, meta, sock)
			}
			return meta
		} catch {
			cooldownMap.set(jid, Date.now() + GROUP_METADATA_FAILURE_TTL_MS)
			return undefined
		} finally {
			if (timer) {
				clearTimeout(timer)
			}
			socketInFlight.delete(jid)
		}
	})()

	socketInFlight.set(jid, fetchPromise)
	return fetchPromise
}

/**
 * Resolves group subject name if the JID is a group chat.
 */
export async function resolveGroupSubject(
	jid: string,
	sock: WASocket,
	groupCache: NodeCache<unknown>,
): Promise<string | undefined> {
	if (!jid.endsWith("@g.us")) {
		return undefined
	}

	const meta = await getOrFetchGroupMetadata(sock, jid, groupCache)
	return meta?.subject
}

/**
 * Force-refreshes cached metadata for a given group JID.
 */
export async function refreshGroupCache(
	sock: WASocket,
	groupId: string,
	groupCache: NodeCache<unknown>,
): Promise<GroupMetadata | undefined> {
	if (!groupId) {
		return undefined
	}

	invalidateCachedGroupMetadata(groupId)
	try {
		const meta = await sock.groupMetadata(groupId)
		if (meta) {
			groupCache.set(groupId, meta)
			setCachedGroupMetadata(groupId, meta, sock)
		}
		return meta
	} catch {
		return undefined
	}
}

/**
 * Parses on/off toggle intent from command trigger or first argument.
 * Returns null when neither enable nor disable intent is supplied.
 */
export function parseToggleFlag(
	cmdName: string,
	args: string[],
	enableAliases: string[] = [],
	disableAliases: string[] = [],
): boolean | null {
	const cmd = cmdName.toLowerCase()
	const action = (args[0] || "").toLowerCase()

	if (
		enableAliases.includes(cmd) ||
		action === "on" ||
		action === "enable" ||
		action === "1" ||
		action === "true" ||
		action === "aktif"
	) {
		return true
	}

	if (
		disableAliases.includes(cmd) ||
		action === "off" ||
		action === "disable" ||
		action === "0" ||
		action === "false" ||
		action === "mati"
	) {
		return false
	}

	return null
}

/**
 * Formats an invite token or URL into a raw WhatsApp invite code.
 */
export function extractInviteCode(rawInput: string): string {
	const trimmed = rawInput.trim()
	const match = trimmed.match(
		/chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9]+)/i,
	)
	if (match?.[1]) {
		return match[1]
	}
	return trimmed.replace(/[^A-Za-z0-9]/g, "")
}

/**
 * Collects one or more normalized user JIDs from mentions, phone arguments, or quoted message sender.
 */
export async function extractTargetJidsFromContext(
	ctx: CommandContext,
	args: string[],
): Promise<string[]> {
	const candidates: string[] = []
	const mentions = (await ctx.getMentions()).filter(Boolean)
	candidates.push(...mentions)

	const expandedArgs = args
		.flatMap((token) => token.split(","))
		.map((token) => token.trim())
		.filter(Boolean)

	for (const arg of expandedArgs) {
		const cleanDigits = arg.replace(/[^0-9]/g, "")
		if (cleanDigits.length >= 6 && cleanDigits.length <= 16) {
			const normalized = commandRepository.normalizeJid(
				arg.includes("@") ? arg : cleanDigits,
			)
			if (normalized && !normalized.endsWith("@g.us")) {
				candidates.push(normalized)
			}
		}
	}

	if (candidates.length === 0) {
		const quoted = await ctx.getQuotedMessage()
		if (quoted?.senderJid) {
			const normalizedQuoted = commandRepository.normalizeJid(quoted.senderJid)
			if (normalizedQuoted && !normalizedQuoted.endsWith("@g.us")) {
				candidates.push(normalizedQuoted)
			}
		}
	}

	return commandRepository.normalizeJidList(candidates)
}

/**
 * Collects all normalized identities belonging to the active bot account.
 */
export async function resolveBotIdentities(
	sock: WASocket,
	groupMeta: GroupMetadata | null,
): Promise<string[]> {
	const credsMe = sock.authState?.creds?.me
	return resolveUserIdentities(
		sock,
		[sock.user?.id, sock.user?.lid, credsMe?.id, credsMe?.lid],
		groupMeta,
		false,
	)
}

/**
 * Resolves a single target user's identities and matching GroupParticipant record, refreshing metadata on cache miss.
 */
export async function resolveGroupTarget(
	sock: WASocket,
	groupJid: string,
	targetJid: string,
	initialMeta: GroupMetadata | null,
	preferPnForUnmatched = false,
): Promise<ResolvedGroupTarget> {
	let groupMeta = initialMeta
	const targetDigits = targetJid.split("@")[0]?.replace(/[^0-9]/g, "") || ""
	const initialCandidates = commandRepository.normalizeJidList([
		targetJid,
		...(targetDigits.length >= 6 && !targetJid.endsWith("@lid")
			? [`${targetDigits}@lid`, `${targetDigits}@s.whatsapp.net`]
			: []),
	])

	// Resolve locally first (cache + groupMetadata + auth.keys) to avoid hanging on slow USync lookups
	let targetIdentities = await resolveUserIdentities(
		sock,
		initialCandidates,
		groupMeta,
		false,
	)
	let matchedParticipant = findGroupParticipant(
		groupMeta?.participants,
		targetIdentities,
	)

	if (!matchedParticipant) {
		try {
			const freshMeta = await withTimeout(
				sock.groupMetadata(groupJid),
				8_000,
				null,
			)
			if (freshMeta) {
				setCachedGroupMetadata(groupJid, freshMeta, sock)
				groupMeta = freshMeta
				targetIdentities = await resolveUserIdentities(
					sock,
					initialCandidates,
					groupMeta,
					false,
				)
				matchedParticipant = findGroupParticipant(
					groupMeta.participants,
					targetIdentities,
				)
			}
		} catch {}
	}

	if (!matchedParticipant && !targetJid.endsWith("@lid")) {
		targetIdentities = await resolveUserIdentities(
			sock,
			targetIdentities,
			groupMeta,
			true,
		)
		matchedParticipant = findGroupParticipant(
			groupMeta?.participants,
			targetIdentities,
		)
	}

	if (matchedParticipant) {
		for (const pid of getParticipantIdentities(matchedParticipant)) {
			if (!targetIdentities.includes(pid)) {
				targetIdentities.push(pid)
			}
		}
	}

	const unmatchedFallback = preferPnForUnmatched
		? targetIdentities.find((id) => id.endsWith("@s.whatsapp.net")) || targetJid
		: targetIdentities.find((id) => id.endsWith("@lid")) || targetJid

	const preferredJid = matchedParticipant?.id
		? commandRepository.normalizeJid(matchedParticipant.id)
		: unmatchedFallback

	return {
		inputJid: targetJid,
		targetIdentities,
		matchedParticipant,
		preferredJid,
		groupMeta,
	}
}

/**
 * Executes groupParticipantsUpdate with automatic @lid / @s.whatsapp.net fallback retry.
 */
export async function updateParticipantWithFallback(
	sock: WASocket,
	groupJid: string,
	preferredJid: string,
	targetIdentities: string[],
	action: "add" | "remove" | "promote" | "demote",
): Promise<ParticipantActionResult> {
	const tryUpdate = async (
		jidToUse: string,
	): Promise<ParticipantActionResult> => {
		try {
			const response = await sock.groupParticipantsUpdate(
				groupJid,
				[jidToUse],
				action,
			)
			const first = response?.[0]
			const status = String(first?.status || "200")
			const resolvedJid = first?.jid
				? commandRepository.normalizeJid(first.jid)
				: jidToUse
			return {
				ok: status === "200",
				status,
				usedJid: resolvedJid,
			}
		} catch (error) {
			return {
				ok: false,
				status: "error",
				usedJid: jidToUse,
				error: error instanceof Error ? error.message : String(error),
			}
		}
	}

	const primaryResult = await tryUpdate(preferredJid)
	if (primaryResult.ok) {
		return primaryResult
	}

	const altJid = preferredJid.endsWith("@lid")
		? targetIdentities.find((id) => id.endsWith("@s.whatsapp.net"))
		: targetIdentities.find((id) => id.endsWith("@lid"))

	if (altJid && altJid !== preferredJid) {
		const fallbackResult = await tryUpdate(altJid)
		if (fallbackResult.ok) {
			return fallbackResult
		}
	}

	return primaryResult
}

/**
 * Shared handler for approving or rejecting pending group join requests.
 */
export async function executeJoinRequestDecision(
	ctx: CommandContext,
	args: string[],
	action: "approve" | "reject",
): Promise<void> {
	const verbPast = action === "approve" ? "approved" : "rejected"
	const verbEmoji = action === "approve" ? "✅" : "🚫"

	let pendingList: Record<string, string>[] = []
	try {
		pendingList = await ctx.sock.groupRequestParticipantsList(ctx.jid)
	} catch (error) {
		await ctx.reply(`❌ Failed to fetch pending join requests: ${error}`)
		return
	}

	if (!pendingList || pendingList.length === 0) {
		await ctx.reply(
			"📭 There are currently no pending join requests in this group.",
		)
		return
	}

	const firstArg = (args[0] || "").toLowerCase()
	let targetJids: string[] = []

	if (firstArg === "all") {
		targetJids = pendingList
			.map((item) => item.jid)
			.filter((j): j is string => Boolean(j))
	} else {
		const requestedInputs = await extractTargetJidsFromContext(ctx, args)
		if (requestedInputs.length === 0) {
			await ctx.reply(
				`❌ Specify user(s) or use *all*.\nExample:\n• *${ctx.prefix}${ctx.commandName} all*\n• *${ctx.prefix}${ctx.commandName} 6281234567890*`,
			)
			return
		}

		// Match requested digits against pending list (preserving exact @lid/@s.whatsapp.net from WhatsApp)
		for (const reqJid of requestedInputs) {
			const reqDigits = reqJid.split("@")[0] || ""
			const matchedPending = pendingList.find((p) => {
				const pj = p.jid || ""
				const pn = p.phone_number || ""
				return (
					pj === reqJid ||
					pn === reqJid ||
					(reqDigits.length >= 6 &&
						(pj.startsWith(`${reqDigits}@`) || pn.startsWith(`${reqDigits}@`)))
				)
			})
			targetJids.push(matchedPending?.jid || reqJid)
		}
	}

	const uniqueTargets = Array.from(new Set(targetJids)).filter(Boolean)
	if (uniqueTargets.length === 0) {
		await ctx.reply("❌ No matching pending join request JIDs found.")
		return
	}

	try {
		const results = await ctx.sock.groupRequestParticipantsUpdate(
			ctx.jid,
			uniqueTargets,
			action,
		)

		const succeeded: string[] = []
		const failed: string[] = []

		for (const item of results) {
			const normalized = item.jid
				? commandRepository.normalizeJid(item.jid)
				: "unknown"
			if (String(item.status || "200") === "200") {
				succeeded.push(normalized)
			} else {
				failed.push(`${normalized} (status ${item.status})`)
			}
		}

		const lines: string[] = []
		if (succeeded.length > 0) {
			lines.push(
				`${verbEmoji} Successfully *${verbPast}* ${succeeded.length} request(s): ${succeeded.map((j) => `@${j.split("@")[0]}`).join(", ")}`,
			)
		}
		if (failed.length > 0) {
			lines.push(`⚠️ Failed (${failed.length}): ${failed.join(", ")}`)
		}

		await ctx.reply({
			text: lines.join("\n") || "⚠️ No join requests were updated.",
			mentions: succeeded,
		})
	} catch (error) {
		await ctx.reply(`❌ Failed to ${action} join request(s): ${error}`)
	}
}
