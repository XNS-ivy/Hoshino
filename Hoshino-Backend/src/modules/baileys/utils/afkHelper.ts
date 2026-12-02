import { commandRepository } from "@repositories/command.repository"
import { productivityRepository } from "@repositories/productivity.repository"
import { logger } from "@utils/logger"
import {
	normalizeMessageContent,
	type proto,
	type WAMessage,
	type WASocket,
} from "baileys"
import NodeCache from "node-cache"

// Cooldown cache (60s per target per chat) to prevent spamming AFK notices in active groups
const afkNoticeCooldown = new NodeCache({ stdTTL: 60, checkperiod: 30 })

/**
 * Formats elapsed time between a past Date and now into concise human-readable duration.
 */
export function formatAfkDuration(
	since: Date | string,
	now = new Date(),
): string {
	const startMs =
		since instanceof Date ? since.getTime() : new Date(since).getTime()
	if (Number.isNaN(startMs)) return "a moment"

	const totalSec = Math.max(1, Math.floor((now.getTime() - startMs) / 1000))
	const days = Math.floor(totalSec / 86_400)
	const hours = Math.floor((totalSec % 86_400) / 3_600)
	const mins = Math.floor((totalSec % 3_600) / 60)
	const secs = totalSec % 60

	const parts: string[] = []
	if (days > 0) parts.push(`${days}d`)
	if (hours > 0) parts.push(`${hours}h`)
	if (mins > 0) parts.push(`${mins}m`)
	if (parts.length === 0) parts.push(`${secs}s`)
	return parts.slice(0, 2).join(" ")
}

function collectMentionAndReplyJids(rawMsg: WAMessage): string[] {
	const inner = normalizeMessageContent(rawMsg.message) || rawMsg.message
	if (!inner) return []

	const contextSources = [
		inner.extendedTextMessage?.contextInfo,
		inner.imageMessage?.contextInfo,
		inner.videoMessage?.contextInfo,
		inner.audioMessage?.contextInfo,
		inner.documentMessage?.contextInfo,
		inner.stickerMessage?.contextInfo,
		(inner as { contextInfo?: proto.IContextInfo }).contextInfo,
	]

	const candidates: string[] = []
	for (const ctxInfo of contextSources) {
		if (!ctxInfo) continue
		if (Array.isArray(ctxInfo.mentionedJid)) {
			for (const jid of ctxInfo.mentionedJid) {
				if (jid) candidates.push(jid)
			}
		}
		if (ctxInfo.participant) {
			candidates.push(ctxInfo.participant)
		}
	}

	return commandRepository.normalizeJidList(candidates)
}

/**
 * Automatically clears sender's AFK status on new activity and notifies when an AFK user is mentioned or replied to.
 */
export async function handlePassiveAfk(params: {
	agentId: string
	sock: WASocket
	rawMsg: WAMessage
	jid: string
	senderJid: string
	senderIdentities: string[]
	isAfkCommand: boolean
}): Promise<void> {
	const {
		agentId,
		sock,
		rawMsg,
		jid,
		senderJid,
		senderIdentities,
		isAfkCommand,
	} = params

	if (rawMsg.key.fromMe || !jid || jid === "status@broadcast") return

	try {
		// 1. Auto-clear AFK when the AFK user becomes active again (unless running .afk right now)
		if (!isAfkCommand) {
			const cleared = await productivityRepository.clearAfkForIdentities(
				agentId,
				senderIdentities,
			)
			if (cleared) {
				const cleanSender = commandRepository.normalizeJid(senderJid)
				const tagDigits = cleanSender.split("@")[0] || "user"
				const elapsed = formatAfkDuration(cleared.since)
				const reasonLine = cleared.reason
					? `\n📌 *Reason was:* ${cleared.reason}`
					: ""
				await sock.sendMessage(
					jid,
					{
						text: `👋 Welcome back @${tagDigits}! Your AFK status (${elapsed}) has been cleared.${reasonLine}`,
						...(cleanSender ? { mentions: [cleanSender] } : {}),
					},
					{ quoted: rawMsg },
				)
			}
		}

		// 2. Notify if any mentioned or replied participant is currently AFK
		const targetJids = collectMentionAndReplyJids(rawMsg)
		if (targetJids.length === 0) return

		const senderSet = new Set(
			commandRepository.expandUserJidVariants(senderIdentities),
		)
		const lidMapping = sock.signalRepository?.lidMapping

		for (const target of targetJids) {
			if (senderSet.has(target)) continue

			const identities = [target]
			if (lidMapping) {
				if (target.endsWith("@lid")) {
					const pn = await lidMapping.getPNForLID(target).catch(() => null)
					if (pn) identities.push(pn)
				} else if (target.endsWith("@s.whatsapp.net")) {
					const lid = await lidMapping.getLIDForPN(target).catch(() => null)
					if (lid) identities.push(lid)
				}
			}

			// Re-check self intersection after LID/PN expansion
			const expandedTarget = commandRepository.expandUserJidVariants(identities)
			if (expandedTarget.some((id) => senderSet.has(id))) continue

			const afk = await productivityRepository.getAfkForIdentities(
				agentId,
				expandedTarget,
			)
			if (!afk) continue

			const throttleKey = `${agentId}:${jid}:${afk.userJid}`
			if (afkNoticeCooldown.has(throttleKey)) continue
			afkNoticeCooldown.set(throttleKey, true)

			const tagDigits = target.split("@")[0] || "user"
			const elapsed = formatAfkDuration(afk.since)
			const reasonPart = afk.reason ? `\n💬 *Reason:* ${afk.reason}` : ""

			await sock.sendMessage(
				jid,
				{
					text: `💤 @${tagDigits} is currently *AFK* (${elapsed} ago).${reasonPart}`,
					mentions: [target],
				},
				{ quoted: rawMsg },
			)
			// Only emit at most 2 AFK notices per message
			break
		}
	} catch (err) {
		logger.warn(
			"/modules/baileys/utils/afkHelper.ts",
			`[${agentId}] Passive AFK check failed in ${jid}: ${err}`,
		)
	}
}
