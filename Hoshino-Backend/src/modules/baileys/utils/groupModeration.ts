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
import { markBotInitiatedDelete } from "./antiDelete"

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

const INVISIBLE_CHARS_REGEX =
	/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u00AD]/g
const COMBINING_MARKS_REGEX = /[\u0300-\u036f]/g
const SINGLE_CHAR_RUN_REGEX =
	/(^|[^a-z0-9])([a-z0-9](?:[\s._*\-•]+[a-z0-9]){2,})(?=$|[^a-z0-9])/gi

const LEET_CHAR_MAP: Record<string, string> = {
	"4": "a",
	"@": "a",
	"0": "o",
	"1": "i",
	"!": "i",
	"3": "e",
	"5": "s",
	$: "s",
	"7": "t",
	"8": "b",
	"6": "g",
}

function stripInvisibleAndCompatibility(raw: string): string {
	// NFKD + explicit combining mark range (non-ICU safe for Android nodejs-mobile v18.20.4)
	return raw
		.normalize("NFKD")
		.replace(COMBINING_MARKS_REGEX, "")
		.replace(INVISIBLE_CHARS_REGEX, "")
}

function foldLeetspeak(text: string): string {
	return text.replace(/[4@01!35$786]/g, (ch) => LEET_CHAR_MAP[ch] ?? ch)
}

function collapseSingleCharRuns(text: string): string {
	return text.replace(SINGLE_CHAR_RUN_REGEX, (_match, lead: string, run: string) => {
		return `${lead}${run.replace(/[\s._*\-•]+/g, "")}`
	})
}

function normalizeTextForWordFilter(raw: string): string[] {
	const clean = stripInvisibleAndCompatibility(raw).toLowerCase()
	// Collapse 3+ repeated characters ("gobloook" -> "goblok") while preserving natural doubles ("cook", "class").
	const collapsed = clean.replace(/(.)\1{2,}/gu, "$1")
	const leetFolded = foldLeetspeak(clean)
	const leetCollapsed = leetFolded.replace(/(.)\1{2,}/gu, "$1")
	const deSpaced = collapseSingleCharRuns(leetFolded)
	const deSpacedCollapsed = deSpaced.replace(/(.)\1{2,}/gu, "$1")
	return Array.from(
		new Set([
			clean,
			collapsed,
			leetFolded,
			leetCollapsed,
			deSpaced,
			deSpacedCollapsed,
		]),
	)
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
	const variants = normalizeTextForWordFilter(bounded)

	const dictionary =
		customWords.length > 0
			? customWords
					.map((w) => stripInvisibleAndCompatibility(w).trim().toLowerCase())
					.filter((w) => w.length >= 2 && w.length <= 64)
			: DEFAULT_TOXIC_WORDS

	for (const word of dictionary) {
		const pattern = buildToxicWordPattern(word)
		if (variants.some((variant) => pattern.test(variant))) {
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
	const clean = stripInvisibleAndCompatibility(bounded)
	return EXTERNAL_LINK_PATTERN.test(clean)
}

/**
 * Enforces per-group Anti-Link and Anti-Toxic passive moderation rules.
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
	if (!antiLinkEnabled && !antiToxicEnabled) {
		return { deletedForAntiLink: false, deletedForAntiToxic: false }
	}

	const m = rawMsg.message
	if (!m) {
		return { deletedForAntiLink: false, deletedForAntiToxic: false }
	}

	const text = extractMessageText(m)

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
					markBotInitiatedDelete(agentId, rawMsg.key.id)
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
						markBotInitiatedDelete(agentId, rawMsg.key.id)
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

	return { deletedForAntiLink: false, deletedForAntiToxic: false }
}
