import type { GroupSettings } from "@repositories/command.repository"
import { commandRepository } from "@repositories/command.repository"
import { buildCommandContext } from "@services/contextBuilder"
import { logger } from "@utils/logger"
import type { proto, WAMessage, WASocket } from "baileys"
import { revealViewOnceMedia } from "./viewOnceHelper"

const EXTERNAL_LINK_PATTERN =
	/(?:https?:\/\/[^\s]+|www\.[^\s]+|chat\.whatsapp\.com\/[A-Za-z0-9]+|whatsapp\.com\/channel\/[A-Za-z0-9]+|wa\.me\/[0-9+]+|t\.me\/[A-Za-z0-9_]+)/i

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
 * Enforces per-group Anti-Link and Anti-ViewOnce passive moderation rules.
 */
export async function handleGroupModeration(
	params: GroupModerationParams,
): Promise<{ deletedForAntiLink: boolean }> {
	const { agentId, sock, rawMsg, jid, senderJid, groupSettings } = params

	if (
		!jid.endsWith("@g.us") ||
		rawMsg.key.fromMe ||
		!groupSettings.botEnabled
	) {
		return { deletedForAntiLink: false }
	}

	const antiLinkEnabled = Boolean(groupSettings.antiLinkEnabled)
	const antiViewOnceEnabled = Boolean(groupSettings.antiViewOnceEnabled)
	if (!antiLinkEnabled && !antiViewOnceEnabled) {
		return { deletedForAntiLink: false }
	}

	const m = rawMsg.message
	if (!m) {
		return { deletedForAntiLink: false }
	}

	// 1. Anti-Link enforcement (Group Admins & Bot Owners are exempt)
	if (antiLinkEnabled) {
		const text = extractMessageText(m)
		if (containsExternalLink(text)) {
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
						return { deletedForAntiLink: true }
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
	}

	// 2. Anti-ViewOnce automatic reveal (strictly checks ViewOnce containers/flags)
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

	return { deletedForAntiLink: false }
}
