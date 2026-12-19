import { agentRepository } from "@repositories/agent.repository"
import { commandRepository } from "@repositories/command.repository"
import { messageRepository } from "@repositories/message.repository"
import { analytics } from "@services/analytics"
import { logger } from "@utils/logger"
import {
	type AnyMessageContent,
	isGroupStatusMessage,
	jidNormalizedUser,
	type WACallEvent,
	type WAMessage,
	type WAPrivacyCallValue,
	type WAPrivacyGroupAddValue,
	type WAPrivacyOnlineValue,
	type WAPrivacyValue,
	type WAReadReceiptsValue,
	type WASocket,
} from "baileys"
import NodeCache from "node-cache"

const rejectedCallDedupe = new NodeCache({ stdTTL: 60, checkperiod: 30 })
const callNoticeCooldown = new NodeCache({ stdTTL: 300, checkperiod: 60 })
const callerStrikeCounter = new NodeCache({ stdTTL: 600, checkperiod: 60 })

const RECORDING_COMMAND_NAMES = new Set([
	"soundsticker",
	"tovn",
	"ptt",
	"voicenote",
	"toaudio",
	"tomp3",
	"extractaudio",
	"spotify",
	"sp",
	"spdl",
	"soundcloud",
	"sc",
	"scdl",
])

/**
 * Resolves the appropriate WhatsApp presence state ("recording" vs "composing") for a command trigger.
 */
export function getPresenceModeForCommand(
	commandName: string,
): "composing" | "recording" {
	return RECORDING_COMMAND_NAMES.has(commandName.trim().toLowerCase())
		? "recording"
		: "composing"
}

/**
 * Wraps command execution with automatic WhatsApp typing/recording presence updates when enabled for the agent.
 * Refreshes presence every 8s to survive Baileys' ~10s presence timeout and clears with "paused" in finally.
 */
export async function withCommandPresence<T>(
	agentId: string,
	sock: WASocket,
	jid: string,
	commandName: string,
	task: () => Promise<T>,
): Promise<T> {
	const settings = await agentRepository
		.findAgentByIdCached(agentId)
		.catch(() => null)
	if (
		settings?.typingIndicator === false ||
		!jid ||
		jid === "status@broadcast"
	) {
		return await task()
	}

	const mode = getPresenceModeForCommand(commandName)
	await sock.sendPresenceUpdate(mode, jid).catch(() => {})

	const refreshTimer = setInterval(() => {
		void sock.sendPresenceUpdate(mode, jid).catch(() => {})
	}, 8000)
	if (typeof refreshTimer.unref === "function") {
		refreshTimer.unref()
	}

	try {
		return await task()
	} finally {
		clearInterval(refreshTimer)
		await sock.sendPresenceUpdate("paused", jid).catch(() => {})
	}
}

/**
 * Automatically sends blue-tick read receipts for incoming non-self messages when agent autoRead is enabled.
 */
export async function maybeAutoReadMessage(
	agentId: string,
	sock: WASocket,
	msg: WAMessage,
): Promise<void> {
	if (msg.key.fromMe || !msg.key.id || !msg.key.remoteJid) return
	if (msg.key.remoteJid === "status@broadcast") return

	const settings = await agentRepository
		.findAgentByIdCached(agentId)
		.catch(() => null)
	if (!settings?.autoRead) return

	await sock.readMessages([msg.key]).catch(() => {})
}

/**
 * Handles incoming WhatsApp Status (`status@broadcast`) and Group Status posts (`isGroupStatus` / `groupStatusMessageV2`).
 * Returns true if the message belonged to status updates so the message handler skips saving Stories to chat history or triggering commands.
 */
export async function handleIncomingStatusBroadcast(
	msg: WAMessage,
	ctx: { agentId: string; sock: WASocket },
): Promise<boolean> {
	const isPersonalOrChannelStatus = msg.key.remoteJid === "status@broadcast"
	const isGroupStatus = isGroupStatusMessage(msg)
	if (!isPersonalOrChannelStatus && !isGroupStatus) return false
	if (msg.key.fromMe || !msg.key.id || !msg.message) return true
	if (msg.message.protocolMessage) return true

	const { agentId, sock } = ctx
	const settings = await agentRepository
		.findAgentByIdCached(agentId)
		.catch(() => null)
	const shouldRead = Boolean(settings?.autoReadStatus)
	const reactEmoji = (settings?.autoReactStatusEmoji || "").trim()

	if (!shouldRead && !reactEmoji) return true

	const participant = msg.key.participant || undefined
	if (shouldRead) {
		await sock.readMessages([msg.key]).catch((err) => {
			logger.warn(
				"/modules/baileys/utils/socketAutomations.ts",
				`[${agentId}] Failed marking status read: ${err}`,
			)
		})
	}

	if (isGroupStatus) {
		analytics.track({
			eventName: "status_automation_triggered",
			category: "whatsapp",
			platform: "whatsapp",
			agentId,
			userId: participant || null,
			chatJid: msg.key.remoteJid || "group_status",
			params: {
				viewed: shouldRead,
				reacted: false,
				isGroupStatus: true,
			},
		})
		return true
	}

	if (reactEmoji && participant) {
		const statusJidList = [participant]
		if (participant.endsWith("@lid") && sock.signalRepository?.lidMapping) {
			const mappedPn = await sock.signalRepository.lidMapping
				.getPNForLID(participant)
				.catch(() => null)
			if (mappedPn) {
				statusJidList.push(commandRepository.normalizeJid(mappedPn))
			}
		}

		await sock
			.sendMessage(
				"status@broadcast",
				{
					react: {
						key: msg.key,
						text: reactEmoji,
					},
				},
				{ statusJidList },
			)
			.catch((err) => {
				logger.warn(
					"/modules/baileys/utils/socketAutomations.ts",
					`[${agentId}] Failed reacting to status: ${err}`,
				)
			})
	}

	analytics.track({
		eventName: "status_automation_triggered",
		category: "whatsapp",
		platform: "whatsapp",
		agentId,
		userId: participant || null,
		chatJid: "status@broadcast",
		params: {
			viewed: shouldRead,
			reacted: Boolean(reactEmoji && participant),
			emoji: reactEmoji || undefined,
		},
	})

	return true
}

/**
 * Handles Baileys 'call' events: rejects incoming call offers when Anti-Call is enabled,
 * sends a cooldown-gated warning, and optionally auto-blacklists & WA-blocks repeat callers.
 */
export async function handleIncomingCalls(
	calls: WACallEvent[],
	ctx: { agentId: string; sock: WASocket },
): Promise<void> {
	if (!calls?.length) return
	const { agentId, sock } = ctx
	const settings = await agentRepository
		.findAgentByIdCached(agentId)
		.catch(() => null)
	if (!settings?.antiCallEnabled) return

	for (const call of calls) {
		if (call.status !== "offer" || !call.id || !call.from) continue

		const dedupeKey = `${agentId}:${call.id}`
		if (rejectedCallDedupe.has(dedupeKey)) continue
		rejectedCallDedupe.set(dedupeKey, true)

		const candidates = commandRepository.normalizeJidList([
			call.from,
			call.callerPn,
		])
		if (call.from.endsWith("@lid") && sock.signalRepository?.lidMapping) {
			const pn = await sock.signalRepository.lidMapping
				.getPNForLID(call.from)
				.catch(() => null)
			if (pn) {
				const cleanPn = commandRepository.normalizeJid(pn)
				if (cleanPn && !candidates.includes(cleanPn)) {
					candidates.push(cleanPn)
				}
			}
		}

		const callerIsOwner =
			candidates.length > 0 &&
			(await commandRepository.isOwner(agentId, candidates))
		if (callerIsOwner) continue

		try {
			await sock.rejectCall(call.id, call.from)
			logger.info(
				"/modules/baileys/utils/socketAutomations.ts",
				`[${agentId}] Rejected incoming ${call.isVideo ? "video" : "voice"} call (${call.id}) from ${call.callerPn || call.from}`,
			)
		} catch (err) {
			logger.warn(
				"/modules/baileys/utils/socketAutomations.ts",
				`[${agentId}] rejectCall failed for ${call.id}: ${err}`,
			)
		}

		const replyJid =
			candidates.find((c) => c.endsWith("@s.whatsapp.net")) || call.from
		const noticeKey = `${agentId}:${replyJid}`
		if (!callNoticeCooldown.has(noticeKey)) {
			callNoticeCooldown.set(noticeKey, true)
			await sock
				.sendMessage(replyJid, {
					text: `📵 *Anti-Call Protection Active*\n\nSorry, this bot automatically rejects incoming voice/video calls.${settings.antiCallAutoBlacklist ? "\n⚠️ _Repeated calls will result in an automatic block._" : ""}`,
				})
				.catch(() => {})
		}

		let autoBlacklisted = false
		if (settings.antiCallAutoBlacklist) {
			const strikeKey = `${agentId}:${replyJid}`
			const prevStrikes = callerStrikeCounter.get<number>(strikeKey) || 0
			const nextStrikes = prevStrikes + 1
			callerStrikeCounter.set(strikeKey, nextStrikes)

			if (nextStrikes >= 2) {
				autoBlacklisted = true
				await commandRepository
					.addBlacklist(
						agentId,
						candidates.length > 0 ? candidates : replyJid,
						"Auto-blocked due to repeated voice/video calls",
					)
					.catch(() => {})
				await syncWhatsAppBlockStatus(
					sock,
					candidates.length > 0 ? candidates : [replyJid],
					"block",
				)
			}
		}

		analytics.track({
			eventName: "call_rejected",
			category: "whatsapp",
			platform: "whatsapp",
			agentId,
			userId: replyJid,
			chatJid: call.chatId || replyJid,
			params: {
				callId: call.id,
				isVideo: Boolean(call.isVideo),
				isGroup: Boolean(call.isGroup),
				autoBlacklisted,
			},
		})
	}
}

/**
 * Synchronizes block or unblock status against WhatsApp servers for canonical user JIDs.
 */
export async function syncWhatsAppBlockStatus(
	sock: WASocket,
	candidateJids: string[],
	action: "block" | "unblock",
): Promise<string[]> {
	const targets = new Set<string>()
	for (const raw of candidateJids) {
		const clean = commandRepository.normalizeJid(raw)
		if (!clean || clean.endsWith("@g.us")) continue

		if (clean.endsWith("@s.whatsapp.net")) {
			targets.add(jidNormalizedUser(clean))
		} else if (clean.endsWith("@lid") && sock.signalRepository?.lidMapping) {
			const pn = await sock.signalRepository.lidMapping
				.getPNForLID(clean)
				.catch(() => null)
			if (pn) {
				targets.add(jidNormalizedUser(commandRepository.normalizeJid(pn)))
			}
		}
	}

	const applied: string[] = []
	for (const target of targets) {
		try {
			await sock.updateBlockStatus(target, action)
			applied.push(target)
		} catch (err) {
			logger.warn(
				"/modules/baileys/utils/socketAutomations.ts",
				`updateBlockStatus(${action}) failed for ${target}: ${err}`,
			)
		}
	}
	return applied
}

const EPHEMERAL_VALUE_MAP: Record<string, number> = {
	off: 0,
	"0": 0,
	"24h": 86400,
	"1d": 86400,
	"7d": 604800,
	"90d": 7776000,
}

const PRIVACY_AUDIENCE_VALUES = new Set<WAPrivacyValue>([
	"all",
	"contacts",
	"contact_blacklist",
	"none",
])
const GROUP_ADD_VALUES = new Set<WAPrivacyGroupAddValue>([
	"all",
	"contacts",
	"contact_blacklist",
])

export type PrivacyActionResult =
	| { kind: "whatsapp"; message: string }
	| { kind: "automation"; patch: Record<string, unknown>; message: string }

/**
 * Parses and applies either a WhatsApp account privacy change or an agent socket automation toggle.
 */
export async function executePrivacyOrAutomationUpdate(
	sock: WASocket,
	settingRaw: string,
	valueRaw: string,
): Promise<PrivacyActionResult> {
	const setting = settingRaw.trim().toLowerCase()
	const value = valueRaw.trim().toLowerCase()

	const requireAudience = (): WAPrivacyValue => {
		if (!PRIVACY_AUDIENCE_VALUES.has(value as WAPrivacyValue)) {
			throw new Error(
				`Invalid value "${value}". Use: all | contacts | contact_blacklist | none`,
			)
		}
		return value as WAPrivacyValue
	}

	const parseBool = (): boolean => {
		if (["on", "true", "enable", "enabled", "1", "yes"].includes(value)) {
			return true
		}
		if (["off", "false", "disable", "disabled", "0", "no"].includes(value)) {
			return false
		}
		throw new Error(`Invalid toggle value "${value}". Use: on | off`)
	}

	switch (setting) {
		case "lastseen": {
			const v = requireAudience()
			await sock.updateLastSeenPrivacy(v)
			return {
				kind: "whatsapp",
				message: `🔒 Updated *Last Seen Privacy* to \`${v}\`.`,
			}
		}
		case "online": {
			if (value !== "all" && value !== "match_last_seen") {
				throw new Error(
					`Invalid online privacy "${value}". Use: all | match_last_seen`,
				)
			}
			await sock.updateOnlinePrivacy(value as WAPrivacyOnlineValue)
			return {
				kind: "whatsapp",
				message: `🔒 Updated *Online Privacy* to \`${value}\`.`,
			}
		}
		case "pp":
		case "profilepic": {
			const v = requireAudience()
			await sock.updateProfilePicturePrivacy(v)
			return {
				kind: "whatsapp",
				message: `🔒 Updated *Profile Picture Privacy* to \`${v}\`.`,
			}
		}
		case "status": {
			const v = requireAudience()
			await sock.updateStatusPrivacy(v)
			return {
				kind: "whatsapp",
				message: `🔒 Updated *Status Privacy* to \`${v}\`.`,
			}
		}
		case "readreceipts":
		case "read": {
			if (value !== "all" && value !== "none") {
				throw new Error(
					`Invalid read receipts privacy "${value}". Use: all | none`,
				)
			}
			await sock.updateReadReceiptsPrivacy(value as WAReadReceiptsValue)
			return {
				kind: "whatsapp",
				message: `🔒 Updated *Read Receipts* to \`${value}\`.`,
			}
		}
		case "groups":
		case "groupadd": {
			if (!GROUP_ADD_VALUES.has(value as WAPrivacyGroupAddValue)) {
				throw new Error(
					`Invalid groups add privacy "${value}". Use: all | contacts | contact_blacklist`,
				)
			}
			await sock.updateGroupsAddPrivacy(value as WAPrivacyGroupAddValue)
			return {
				kind: "whatsapp",
				message: `🔒 Updated *Groups Add Privacy* to \`${value}\`.`,
			}
		}
		case "call":
		case "calls": {
			if (value !== "all" && value !== "known") {
				throw new Error(`Invalid call privacy "${value}". Use: all | known`)
			}
			await sock.updateCallPrivacy(value as WAPrivacyCallValue)
			return {
				kind: "whatsapp",
				message: `🔒 Updated *Call Privacy* to \`${value}\`.`,
			}
		}
		case "disappearing":
		case "defaultephemeral": {
			const sec = EPHEMERAL_VALUE_MAP[value]
			if (sec === undefined) {
				throw new Error(
					`Invalid disappearing timer "${value}". Use: off | 24h | 7d | 90d`,
				)
			}
			await sock.updateDefaultDisappearingMode(sec)
			return {
				kind: "whatsapp",
				message: `⏳ Updated *Default Disappearing Mode* to \`${value}\`.`,
			}
		}
		case "anticall": {
			const enabled = parseBool()
			return {
				kind: "automation",
				patch: { antiCallEnabled: enabled },
				message: `📵 *Anti-Call Auto-Reject* set to *${enabled ? "ON" : "OFF"}*.`,
			}
		}
		case "anticallban":
		case "anticallblock": {
			const enabled = parseBool()
			return {
				kind: "automation",
				patch: {
					antiCallAutoBlacklist: enabled,
					...(enabled ? { antiCallEnabled: true } : {}),
				},
				message: `⛔ *Anti-Call Auto-Blacklist* set to *${enabled ? "ON" : "OFF"}*.`,
			}
		}
		case "autoread": {
			const enabled = parseBool()
			return {
				kind: "automation",
				patch: { autoRead: enabled },
				message: `☑️ *Auto-Read Messages* set to *${enabled ? "ON" : "OFF"}*.`,
			}
		}
		case "typing": {
			const enabled = parseBool()
			return {
				kind: "automation",
				patch: { typingIndicator: enabled },
				message: `⌨️ *Typing / Recording Presence* set to *${enabled ? "ON" : "OFF"}*.`,
			}
		}
		case "readstatus":
		case "autostatus": {
			const enabled = parseBool()
			return {
				kind: "automation",
				patch: { autoReadStatus: enabled },
				message: `👁️ *Auto-View WhatsApp Status* set to *${enabled ? "ON" : "OFF"}*.`,
			}
		}
		case "reactstatus": {
			const rawEmoji = valueRaw.trim()
			const emoji =
				!rawEmoji || ["off", "none", "clear", "disable"].includes(value)
					? null
					: rawEmoji.slice(0, 16)
			return {
				kind: "automation",
				patch: {
					autoReactStatusEmoji: emoji,
					...(emoji ? { autoReadStatus: true } : {}),
				},
				message: emoji
					? `✨ *Auto-React WhatsApp Status* set to ${emoji}.`
					: "✨ *Auto-React WhatsApp Status* disabled.",
			}
		}
		default:
			throw new Error(`Unknown privacy/automation setting "${setting}".`)
	}
}

/**
 * Formats WhatsApp server privacy settings, blocklist count, and agent socket automations cleanly.
 */
export function formatPrivacySummaryCard(params: {
	waPrivacy: Record<string, string>
	blockedCount: number
	agentSettings: {
		antiCallEnabled?: boolean
		antiCallAutoBlacklist?: boolean
		autoRead?: boolean
		typingIndicator?: boolean
		autoReadStatus?: boolean
		autoReactStatusEmoji?: string | null
	} | null
}): string {
	const p = params.waPrivacy
	const a = params.agentSettings
	return [
		`🛡️ *WhatsApp Privacy & Bot Automation*`,
		``,
		`📱 *WhatsApp Account Privacy:*`,
		`• *Last Seen:* \`${p.last || p.lastseen || "unknown"}\``,
		`• *Online:* \`${p.online || "unknown"}\``,
		`• *Profile Photo:* \`${p.profile || p.profilepic || "unknown"}\``,
		`• *Status:* \`${p.status || "unknown"}\``,
		`• *Read Receipts:* \`${p.readreceipts || "unknown"}\``,
		`• *Groups Add:* \`${p.groupadd || "unknown"}\``,
		`• *Calls Privacy:* \`${p.calladd || "unknown"}\``,
		`• *Blocked Contacts:* *${params.blockedCount}*`,
		``,
		`⚙️ *Agent Socket Automations:*`,
		`• *Anti-Call Reject:* ${a?.antiCallEnabled ? "✅ ON" : "❌ OFF"}`,
		`• *Anti-Call Auto-Block:* ${a?.antiCallAutoBlacklist ? "✅ ON" : "❌ OFF"}`,
		`• *Typing/Recording Presence:* ${a?.typingIndicator !== false ? "✅ ON" : "❌ OFF"}`,
		`• *Auto-Read Messages:* ${a?.autoRead ? "✅ ON" : "❌ OFF"}`,
		`• *Auto-View Status:* ${a?.autoReadStatus ? "✅ ON" : "❌ OFF"}`,
		`• *Auto-React Status:* ${a?.autoReactStatusEmoji || "_OFF_"}`,
	].join("\n")
}

/**
 * Collects unique known PN recipient JIDs (`@s.whatsapp.net`) for publishing a `status@broadcast` Story.
 */
export async function resolveStatusAudienceJids(
	agentId: string,
	sock: WASocket,
	explicitRecipients?: string[],
): Promise<string[]> {
	const set = new Set<string>()
	const addIfUserPn = (raw: string | null | undefined) => {
		if (!raw) return
		const clean = commandRepository.normalizeJid(raw)
		if (clean.endsWith("@s.whatsapp.net")) {
			set.add(jidNormalizedUser(clean))
		}
	}

	if (explicitRecipients?.length) {
		for (const item of explicitRecipients) {
			addIfUserPn(item)
		}
	}

	if (set.size === 0) {
		const [contacts, owners] = await Promise.all([
			messageRepository.findContactsByAgent(agentId).catch(() => []),
			commandRepository.getOwners(agentId).catch(() => []),
		])
		for (const c of contacts) {
			addIfUserPn(c.jid)
		}
		for (const o of owners) {
			addIfUserPn(o.userJid)
		}
	}

	addIfUserPn(sock.authState?.creds?.me?.id || sock.user?.id)
	return Array.from(set)
}

/**
 * Publishes a text, image, video, or audio WhatsApp Status (Story) to `status@broadcast`.
 */
export async function publishWhatsAppStory(
	agentId: string,
	sock: WASocket,
	content: AnyMessageContent,
	options?: {
		backgroundColor?: string
		font?: number
		statusJidList?: string[]
	},
): Promise<{ sentMsg: WAMessage | undefined; recipientCount: number }> {
	const statusJidList = await resolveStatusAudienceJids(
		agentId,
		sock,
		options?.statusJidList,
	)

	const sentMsg = await sock.sendMessage("status@broadcast", content, {
		broadcast: true,
		statusJidList,
		backgroundColor: options?.backgroundColor || "#0f1420",
		font: options?.font ?? 1,
	})

	analytics.track({
		eventName: "status_story_published",
		category: "whatsapp",
		platform: "whatsapp",
		agentId,
		chatJid: "status@broadcast",
		params: {
			recipientCount: statusJidList.length,
			hasMedia: "image" in content || "video" in content || "audio" in content,
		},
	})

	return {
		sentMsg,
		recipientCount: statusJidList.length,
	}
}
