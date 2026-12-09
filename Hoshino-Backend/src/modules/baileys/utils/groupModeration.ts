import type { GroupSettings } from "@repositories/command.repository"
import { commandRepository } from "@repositories/command.repository"
import { buildCommandContext } from "@services/contextBuilder"
import { logger } from "@utils/logger"
import {
	normalizeMessageContent,
	type proto,
	type WAMessage,
	type WASocket,
} from "baileys"
import {
	isExpectedUnavailableViewOnceError,
	revealViewOnceMedia,
} from "./viewOnceHelper"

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

function normalizeTextForWordFilter(raw: string): {
	clean: string
	collapsed: string
} {
	const clean = raw.replace(/[\u200B-\u200D\uFEFF\u00AD]/g, "").toLowerCase()
	// Collapse 3+ repeated characters ("gobloook" -> "goblok") while preserving natural doubles ("cook", "class").
	const collapsed = clean.replace(/(.)\1{2,}/gu, "$1")
	return { clean, collapsed }
}

function buildToxicWordPattern(word: string): RegExp {
	if (word.length >= 4 && /^[a-z0-9]+$/i.test(word)) {
		const stem = escapeRegexLiteral(word.slice(0, -1))
		const lastChar = word.slice(-1)
		const lastPattern = /[a-z]/i.test(lastChar)
			? `${escapeRegexLiteral(lastChar)}+`
			: escapeRegexLiteral(lastChar)
		return new RegExp(
			`(?:^|[^a-z0-9])${stem}${lastPattern}(?:nya|mu|ku|lah)?(?=$|[^a-z0-9])`,
			"i",
		)
	}
	const escaped = escapeRegexLiteral(word)
	return new RegExp(`(?:^|[^a-z0-9])${escaped}(?=$|[^a-z0-9])`, "i")
}

/**
 * Checks whether bounded message text contains any blocked toxic word using safe alphanumeric boundaries,
 * collapsing zero-width characters and character elongation without substring false positives.
 * Returns the first matched word or null when clean.
 */
export function containsToxicWord(
	text: string,
	customWords: string[] = [],
): string | null {
	if (!text) return null
	const bounded = text.length > 4000 ? text.slice(0, 4000) : text
	const { clean, collapsed } = normalizeTextForWordFilter(bounded)

	const dictionary =
		customWords.length > 0
			? customWords
					.map((w) => w.trim().toLowerCase())
					.filter((w) => w.length >= 2 && w.length <= 64)
			: DEFAULT_TOXIC_WORDS

	for (const word of dictionary) {
		const pattern = buildToxicWordPattern(word)
		if (pattern.test(clean) || pattern.test(collapsed)) {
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
 * Unwraps nested ephemeral/viewonce/edited/associated/document containers and extracts visible text or caption.
 */
export function extractMessageText(m: proto.IMessage): string {
	const rawTop =
		m.editedMessage?.message ||
		m.protocolMessage?.editedMessage ||
		normalizeMessageContent(m) ||
		m
	const rawContent = normalizeMessageContent(rawTop) || rawTop

	const docWithCaption = (
		rawContent as {
			documentWithCaptionMessage?: {
				message?: { documentMessage?: { caption?: string } }
			}
		}
	).documentWithCaptionMessage?.message?.documentMessage

	const extContent = rawContent as proto.IMessage & {
		buttonsMessage?: { contentText?: string | null } | null
		interactiveMessage?: { body?: { text?: string | null } | null } | null
	}

	return (
		rawContent.conversation ||
		rawContent.extendedTextMessage?.text ||
		rawContent.imageMessage?.caption ||
		rawContent.videoMessage?.caption ||
		rawContent.ptvMessage?.caption ||
		rawContent.documentMessage?.caption ||
		docWithCaption?.caption ||
		extContent.buttonsMessage?.contentText ||
		extContent.interactiveMessage?.body?.text ||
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
 * Group Admins, Bot Owners, and the bot's own outgoing messages (`fromMe`) are exempt.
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

	let privilegeCache:
		| {
				ownerRole: "master" | "owner" | null
				isAdmin: boolean
				isBotAdmin: boolean
		  }
		| undefined

	const getPrivileges = async () => {
		if (privilegeCache !== undefined) return privilegeCache
		const lazyCtx = buildCommandContext(agentId, sock, rawMsg, "", "", [])
		const ownerRole = await lazyCtx.getOwnerRole()
		const { isAdmin, isBotAdmin } = await lazyCtx.getSenderAdminStatus()
		privilegeCache = { ownerRole, isAdmin, isBotAdmin }
		return privilegeCache
	}

	// 1. Anti-Link enforcement (Group Admins & Bot Owners are exempt)
	if (antiLinkEnabled && containsExternalLink(text)) {
		const { ownerRole, isAdmin, isBotAdmin } = await getPrivileges()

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
				logger.warn(
					"/modules/baileys/utils/groupModeration.ts",
					`[${agentId}] Anti-Link detected link in ${jid}, skipped deletion because bot is not group admin.`,
				)
			}
		} else {
			logger.debug(
				"/modules/baileys/utils/groupModeration.ts",
				`[${agentId}] Anti-Link skipped for exempt sender ${senderJid} (owner=${Boolean(ownerRole)}, admin=${isAdmin}) in ${jid}.`,
			)
		}
	}

	// 2. Anti-Toxic Word Filter enforcement (Group Admins & Bot Owners are exempt)
	if (antiToxicEnabled && text) {
		const matchedWord = containsToxicWord(text, groupSettings.toxicWords || [])
		if (matchedWord) {
			const { ownerRole, isAdmin, isBotAdmin } = await getPrivileges()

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
					logger.warn(
						"/modules/baileys/utils/groupModeration.ts",
						`[${agentId}] Anti-Toxic detected word "${matchedWord}" in ${jid}, skipped deletion because bot is not group admin.`,
					)
				}
			} else {
				logger.debug(
					"/modules/baileys/utils/groupModeration.ts",
					`[${agentId}] Anti-Toxic skipped word "${matchedWord}" for exempt sender ${senderJid} (owner=${Boolean(ownerRole)}, admin=${isAdmin}) in ${jid}.`,
				)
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
			if (isExpectedUnavailableViewOnceError(err)) {
				logger.debug(
					"/modules/baileys/utils/groupModeration.ts",
					`[${agentId}] Anti-ViewOnce skipped unavailable ViewOnce payload in ${jid}: ${err}`,
				)
			} else {
				logger.warn(
					"/modules/baileys/utils/groupModeration.ts",
					`[${agentId}] Failed auto-revealing ViewOnce in ${jid}: ${err}`,
				)
			}
		}
	}

	return { deletedForAntiLink: false, deletedForAntiToxic: false }
}
