import type { GroupSettings } from "@repositories/command.repository"
import { commandRepository } from "@repositories/command.repository"
import { buildCommandContext } from "@services/contextBuilder"
import { logger } from "@utils/logger"
import type { proto, WAMessage, WASocket } from "baileys"
import { revealViewOnceMedia } from "./viewOnceHelper"

const EXTERNAL_LINK_PATTERN =
	/(?:https?:\/\/[^\s]+|www\.[^\s]+|chat\.whatsapp\.com\/[A-Za-z0-9]+|whatsapp\.com\/channel\/[A-Za-z0-9]+|wa\.me\/[0-9+]+|t\.me\/[A-Za-z0-9_]+)/i

export const DEFAULT_TOXIC_WORDS = [
	"anjing",
	"anjg",
	"ajg",
	"babi",
	"bangsat",
	"bgst",
	"bajingan",
	"kontol",
	"memek",
	"ngentot",
	"entot",
	"jembut",
	"pepek",
	"perek",
	"lonte",
	"pelacur",
	"tolol",
	"goblok",
	"idiot",
	"pantek",
	"pukimak",
	"kimak",
	"jancok",
	"jancuk",
	"cok",
	"tai",
	"taek",
	"keparat",
	"fuck",
	"fucking",
	"shit",
	"bitch",
	"asshole",
	"motherfucker",
]

function escapeRegexLiteral(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

/**
 * Checks whether bounded message text contains any blocked toxic word using safe alphanumeric boundaries.
 * Returns the first matched word or null when clean.
 */
export function containsToxicWord(
	text: string,
	customWords: string[] = [],
): string | null {
	if (!text) return null
	const bounded = (
		text.length > 4000 ? text.slice(0, 4000) : text
	).toLowerCase()

	const dictionary =
		customWords.length > 0
			? customWords
					.map((w) => w.trim().toLowerCase())
					.filter((w) => w.length >= 2 && w.length <= 64)
			: DEFAULT_TOXIC_WORDS

	for (const word of dictionary) {
		const escaped = escapeRegexLiteral(word)
		const pattern = new RegExp(`(?:^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "i")
		if (pattern.test(bounded)) {
			return word
		}
	}

	return null
}

export interface GroupModerationParams {
	agentId: string
	sock: WASocket
	rawMsg: WAMessage
	jid: string
	senderJid: string
	groupSettings: GroupSettings
}

/**
 * Unwraps nested ephemeral/viewonce/document containers and extracts visible message text or caption.
 */
export function extractMessageText(m: proto.IMessage): string {
	const rawContent =
		m.ephemeralMessage?.message ||
		m.viewOnceMessage?.message ||
		m.viewOnceMessageV2?.message ||
		m.viewOnceMessageV2Extension?.message ||
		m

	const docWithCaption = (
		rawContent as {
			documentWithCaptionMessage?: {
				message?: { documentMessage?: { caption?: string } }
			}
		}
	).documentWithCaptionMessage?.message?.documentMessage

	return (
		rawContent.conversation ||
		rawContent.extendedTextMessage?.text ||
		rawContent.imageMessage?.caption ||
		rawContent.videoMessage?.caption ||
		rawContent.documentMessage?.caption ||
		docWithCaption?.caption ||
		""
	).trim()
}

/**
 * Checks whether bounded message text contains an external or WhatsApp invite URL.
 */
export function containsExternalLink(text: string): boolean {
	if (!text) return false
	const bounded = text.length > 4000 ? text.slice(0, 4000) : text
	return EXTERNAL_LINK_PATTERN.test(bounded)
}

/**
 * Enforces per-group Anti-Link, Anti-Toxic word filter, and Anti-ViewOnce passive moderation rules.
 */
export async function handleGroupModeration(
	params: GroupModerationParams,
): Promise<{ deletedForAntiLink: boolean; deletedForAntiToxic: boolean }> {
	const { agentId, sock, rawMsg, jid, senderJid, groupSettings } = params

	if (
		!jid.endsWith("@g.us") ||
		rawMsg.key.fromMe ||
		!groupSettings.botEnabled
	) {
		return { deletedForAntiLink: false, deletedForAntiToxic: false }
	}

	const antiLinkEnabled = Boolean(groupSettings.antiLinkEnabled)
	const antiToxicEnabled = Boolean(groupSettings.antiToxicEnabled)
	const antiViewOnceEnabled = Boolean(groupSettings.antiViewOnceEnabled)
	if (!antiLinkEnabled && !antiToxicEnabled && !antiViewOnceEnabled) {
		return { deletedForAntiLink: false, deletedForAntiToxic: false }
	}

	const m = rawMsg.message
	if (!m) {
		return { deletedForAntiLink: false, deletedForAntiToxic: false }
	}

	const text = antiLinkEnabled || antiToxicEnabled ? extractMessageText(m) : ""

	// 1. Anti-Link enforcement (Group Admins & Bot Owners are exempt)
	if (antiLinkEnabled && containsExternalLink(text)) {
		const lazyCtx = buildCommandContext(agentId, sock, rawMsg, "", "", [])
		const ownerRole = await lazyCtx.getOwnerRole()
		const { isAdmin, isBotAdmin } = await lazyCtx.getSenderAdminStatus()

		if (!ownerRole && !isAdmin) {
			if (isBotAdmin) {
				try {
					await sock.sendMessage(jid, { delete: rawMsg.key })
					const cleanSender = commandRepository.normalizeJid(senderJid)
					const tagNum = cleanSender.split("@")[0] || "member"
					await sock.sendMessage(jid, {
						text: `🚫 *Anti-Link Active*\n@${tagNum}, sending external or invite links is not allowed in this group.`,
						mentions: cleanSender ? [cleanSender] : [],
					})
					logger.info(
						"/modules/baileys/utils/groupModeration.ts",
						`[${agentId}] Deleted external link from ${senderJid} in ${jid}`,
					)
					return { deletedForAntiLink: true, deletedForAntiToxic: false }
				} catch (err) {
					logger.warn(
						"/modules/baileys/utils/groupModeration.ts",
						`[${agentId}] Failed deleting Anti-Link message in ${jid}: ${err}`,
					)
				}
			} else {
				logger.debug(
					"/modules/baileys/utils/groupModeration.ts",
					`[${agentId}] Anti-Link detected link in ${jid}, skipped deletion because bot is not admin.`,
				)
			}
		}
	}

	// 2. Anti-Toxic Word Filter enforcement (Group Admins & Bot Owners are exempt)
	if (antiToxicEnabled && text) {
		const matchedWord = containsToxicWord(text, groupSettings.toxicWords || [])
		if (matchedWord) {
			const lazyCtx = buildCommandContext(agentId, sock, rawMsg, "", "", [])
			const ownerRole = await lazyCtx.getOwnerRole()
			const { isAdmin, isBotAdmin } = await lazyCtx.getSenderAdminStatus()

			if (!ownerRole && !isAdmin) {
				if (isBotAdmin) {
					try {
						await sock.sendMessage(jid, { delete: rawMsg.key })
						const cleanSender = commandRepository.normalizeJid(senderJid)
						const tagNum = cleanSender.split("@")[0] || "member"
						await sock.sendMessage(jid, {
							text: `⚠️ *Anti-Toxic Filter*\n@${tagNum}, please keep the chat respectful (blocked word detected).`,
							mentions: cleanSender ? [cleanSender] : [],
						})
						logger.info(
							"/modules/baileys/utils/groupModeration.ts",
							`[${agentId}] Deleted toxic message (${matchedWord}) from ${senderJid} in ${jid}`,
						)
						return { deletedForAntiLink: false, deletedForAntiToxic: true }
					} catch (err) {
						logger.warn(
							"/modules/baileys/utils/groupModeration.ts",
							`[${agentId}] Failed deleting Anti-Toxic message in ${jid}: ${err}`,
						)
					}
				} else {
					logger.debug(
						"/modules/baileys/utils/groupModeration.ts",
						`[${agentId}] Anti-Toxic detected word "${matchedWord}" in ${jid}, skipped deletion because bot is not admin.`,
					)
				}
			}
		}
	}

	// 3. Anti-ViewOnce automatic reveal (strictly checks ViewOnce containers/flags)
	if (antiViewOnceEnabled) {
		const cleanSender = commandRepository.normalizeJid(senderJid)
		const tagNum = cleanSender.split("@")[0] || "member"
		try {
			await revealViewOnceMedia({
				sock,
				chatJid: jid,
				sourceKey: rawMsg.key,
				rawMessageObj: m,
				quotedMsg: rawMsg,
				strictViewOnceOnly: true,
				headerPrefix: `🔓 *Anti-ViewOnce* — From @${tagNum}`,
				mentions: cleanSender ? [cleanSender] : undefined,
			})
		} catch (err) {
			logger.warn(
				"/modules/baileys/utils/groupModeration.ts",
				`[${agentId}] Failed auto-revealing ViewOnce in ${jid}: ${err}`,
			)
		}
	}

	return { deletedForAntiLink: false, deletedForAntiToxic: false }
}
