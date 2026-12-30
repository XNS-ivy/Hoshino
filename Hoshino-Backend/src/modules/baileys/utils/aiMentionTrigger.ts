import type { CommandContext } from "@customTypes/command"
import { agentRepository } from "@repositories/agent.repository"
import {
	commandRepository,
	type GroupSettings,
} from "@repositories/command.repository"
import { gachaRepository } from "@repositories/gacha.repository"
import {
	type MessageRecord,
	messageRepository,
} from "@repositories/message.repository"
import { commandLoader } from "@services/commandLoader"
import {
	buildCommandContext,
	detectMessageType,
} from "@services/contextBuilder"
import { chatWithHoshinoPassive } from "@utils/ai"
import { getHoshinoReactionSticker } from "@utils/expressions"
import { logger } from "@utils/logger"
import { normalizeMessageContent, type WAMessage, type WASocket } from "baileys"
import {
	sendSplitAiReplies,
	splitAiReplyIntoBubbles,
} from "./aiMessageSplitter"
import { resolveAiMediaAttachments } from "./stickerMediaHelper"

export type PassiveAiTriggerReason =
	"mention_bot" | "reply_to_bot" | "direct_dm"

const passiveCooldownMap = new Map<string, number>()
const activeChatLocks = new Set<string>()

const STICKER_OUTPUT_COMMANDS = new Set([
	"sticker",
	"s",
	"stiker",
	"soundsticker",
	"ssticker",
	"ss",
	"qc",
	"quote",
	"brat",
	"hoshinoemote",
	"hoshinoreact",
	"hemote",
	"emote",
])

/**
 * Strips @bot mention tokens (PN or LID digits) from message text before RAG and LLM calls.
 */
export function stripBotMentions(
	text: string,
	botIdentities: readonly string[],
): string {
	let result = text
	for (const id of botIdentities) {
		const digits = (id.split("@")[0] || "").replace(/[^0-9]/g, "")
		if (digits.length >= 6) {
			const regex = new RegExp(`@${digits}\\b`, "g")
			result = result.replace(regex, " ")
		}
	}
	return result.replace(/\s+/g, " ").trim()
}

/**
 * Extracts concise plain text from a stored PostgreSQL `MessageRecord`.
 */
export function extractStoredMessageText(record: MessageRecord): string {
	const c = record.content || {}
	if (typeof c.text === "string" && c.text.trim()) return c.text.trim()
	if (typeof c.caption === "string" && c.caption.trim()) return c.caption.trim()
	return ""
}

function formatRelativeTime(date: Date, nowMs = Date.now()): string {
	const diffSec = Math.max(0, Math.floor((nowMs - date.getTime()) / 1000))
	if (diffSec < 45) return "barusan"
	const mins = Math.floor(diffSec / 60)
	if (mins < 60) return `${mins} mnt lalu`
	const hours = Math.floor(mins / 60)
	if (hours < 24) return `${hours} jam lalu`
	const days = Math.floor(hours / 24)
	return `${days} hr lalu`
}

/**
 * Checks whether a message looks like a short numeric reply to an interactive
 * MomoTalk / quiz prompt so passive AI does not hijack active mini-games.
 */
export function isLikelyInteractiveNumericReply(
	text: string,
	quotedText?: string | null,
): boolean {
	if (!/^[1-4]$/.test(text.trim())) return false
	if (!quotedText) return false
	return /momotalk|quiz|kuis|pilih\s+jawaban|\[1\]|1️⃣/i.test(quotedText)
}

/**
 * Determines if an incoming non-command message should trigger Full-Throttle Hoshino AI.
 */
export async function detectPassiveAiTrigger(params: {
	agentId: string
	isGroup: boolean
	rawMsg: WAMessage
	botIdentities: string[]
	allowDirectDm: boolean
}): Promise<{
	triggered: boolean
	reason: PassiveAiTriggerReason | null
	quotedStanzaId?: string
}> {
	const { agentId, isGroup, rawMsg, botIdentities, allowDirectDm } = params
	const m = rawMsg.message
	if (!m) return { triggered: false, reason: null }

	const inner = normalizeMessageContent(m) || m
	const contextInfo =
		inner.extendedTextMessage?.contextInfo ||
		inner.imageMessage?.contextInfo ||
		inner.videoMessage?.contextInfo ||
		inner.ptvMessage?.contextInfo ||
		inner.audioMessage?.contextInfo ||
		inner.documentMessage?.contextInfo ||
		inner.stickerMessage?.contextInfo

	const botSet = new Set(commandRepository.expandUserJidVariants(botIdentities))

	// 1. Check reply to bot message (participant PN/LID match OR DB fromMe fallback)
	const quotedStanzaId = contextInfo?.stanzaId || undefined
	const quotedParticipant = contextInfo?.participant || undefined
	if (quotedStanzaId) {
		if (quotedParticipant) {
			const quotedVariants =
				commandRepository.expandUserJidVariants(quotedParticipant)
			if (quotedVariants.some((id) => botSet.has(id))) {
				return {
					triggered: true,
					reason: "reply_to_bot",
					quotedStanzaId,
				}
			}
		}

		// Fallback lookup in PostgreSQL for LID/PN mismatches or missing participant metadata
		const storedQuoted = await messageRepository
			.getMessageById(agentId, quotedStanzaId)
			.catch(() => null)
		if (storedQuoted?.fromMe) {
			return {
				triggered: true,
				reason: "reply_to_bot",
				quotedStanzaId,
			}
		}
	}

	// 2. Check explicit @mention of bot (PN/LID)
	const mentionedJids = contextInfo?.mentionedJid || []
	if (mentionedJids.length > 0) {
		const expandedMentions =
			commandRepository.expandUserJidVariants(mentionedJids)
		if (expandedMentions.some((id) => botSet.has(id))) {
			return {
				triggered: true,
				reason: "mention_bot",
				quotedStanzaId,
			}
		}
	}

	// 3. Direct private DM mode (when enabled on agent)
	if (!isGroup && allowDirectDm) {
		return {
			triggered: true,
			reason: "direct_dm",
			quotedStanzaId,
		}
	}

	return { triggered: false, reason: null, quotedStanzaId }
}

async function buildFullThrottleTelemetry(
	ctx: CommandContext,
	prompt: string,
	triggerReason: PassiveAiTriggerReason,
	groupSettings: GroupSettings | null,
	recentMessages: MessageRecord[],
): Promise<string> {
	const lines: string[] = []
	const senderName = ctx.pushName || ctx.senderJid.split("@")[0]
	const ownerRole = await ctx.getOwnerRole()
	let isSenderAdmin = false
	let isBotAdmin = false

	if (ctx.isGroup) {
		const status = await ctx.getSenderAdminStatus()
		isSenderAdmin = status.isAdmin
		isBotAdmin = status.isBotAdmin
	}

	const canExecuteAdmin = Boolean(isSenderAdmin || ownerRole)
	lines.push(
		`- Jenis Trigger: ${triggerReason} | Tipe Media: ${ctx.messageType}`,
	)
	lines.push(
		`- Pengirim: "${senderName}" (@${ctx.senderJid.split("@")[0]}) | Owner: ${ownerRole ? ownerRole.toUpperCase() : "TIDAK"}`,
	)

	if (ctx.isGroup) {
		const meta = await ctx.getGroupMetadata()
		const memberCount = meta?.participants?.length ?? 0
		const groupMode = meta?.announce
			? "Hanya Admin (announce)"
			: "Terbuka untuk semua member"
		const shortDesc = meta?.desc
			? meta.desc.replace(/\s+/g, " ").trim().slice(0, 160)
			: ""
		const activeMods = [
			groupSettings?.antiLinkEnabled ? "antilink" : null,
			groupSettings?.antiToxicEnabled ? "antitoxic" : null,
			groupSettings?.antiDeleteEnabled ? "antidelete" : null,
		].filter(Boolean)
		lines.push(
			`- Grup: "${meta?.subject || "Group Chat"}" | Member: ${memberCount} | Mode: ${groupMode} | Prefix: "${ctx.prefix}"${activeMods.length ? ` | Proteksi aktif: ${activeMods.join(", ")}` : ""}`,
		)
		if (shortDesc) {
			lines.push(`- Deskripsi Grup: "${shortDesc}"`)
		}
		lines.push(
			`- canExecuteAdminCommands: ${canExecuteAdmin ? "YA" : "TIDAK"} | isBotAdmin: ${isBotAdmin ? "YA" : "TIDAK"}`,
		)
	} else {
		lines.push(`- Lokasi: Private Chat / DM | canExecuteAdminCommands: TIDAK`)
	}

	try {
		const [profile, collection] = await Promise.all([
			gachaRepository.getOrCreateProfile(ctx.agentId, ctx.senderJid),
			gachaRepository.getCollection(ctx.agentId, ctx.senderJid),
		])
		const top = collection
			.filter((s) => s.starGrade >= 3)
			.slice(0, 5)
			.map((s) => `${s.studentName}(Lv.${s.level})`)
		lines.push(
			`- Akun SCHALE Pengirim: ${profile.pyroxenes.toLocaleString("en-US")} Pyroxene, ${profile.credits.toLocaleString("en-US")} Credits, ${collection.length} murid${top.length ? ` (${top.join(", ")})` : ""}`,
		)
	} catch {}

	const rawMentions = (await ctx.getMentions()).filter(Boolean)
	const promptMentions = (prompt.match(/@\d{6,16}/g) || []).map(
		(m) => `${m.replace(/[^0-9]/g, "")}@s.whatsapp.net`,
	)
	const allMentions = Array.from(new Set([...rawMentions, ...promptMentions]))
	if (allMentions.length > 0) {
		const mentionNotes: string[] = []
		for (const jid of allMentions.slice(0, 5)) {
			const phone = jid.split("@")[0]
			const resolved = await messageRepository.getPushName(ctx.agentId, jid)
			mentionNotes.push(resolved ? `@${phone} ("${resolved}")` : `@${phone}`)
		}
		lines.push(`- Mention dalam pesan: ${mentionNotes.join(", ")}`)
	}

	// Recent room messages for live conversation grounding
	if (recentMessages.length > 0) {
		const recentLines = recentMessages
			.map((msg) => {
				const text = extractStoredMessageText(msg)
				if (!text) return null
				const speaker = msg.fromMe
					? "Hoshino (kamu)"
					: msg.pushName || msg.sender?.split("@")[0] || "User"
				const rel = formatRelativeTime(new Date(msg.timestamp))
				return `  • [${rel}] ${speaker}: ${text.replace(/\s+/g, " ").slice(0, 140)}`
			})
			.filter((line): line is string => Boolean(line))
			.slice(-8)
		if (recentLines.length > 0) {
			lines.push(`- Obrolan Terbaru di Chat Ini:\n${recentLines.join("\n")}`)
		}
	}

	return lines.join("\n")
}

function buildQuotedChainBlock(
	replyChain: MessageRecord[],
	directQuotedText: string | null,
	directQuotedSender: string | null,
	directQuotedType: string,
): string {
	const lines: string[] = []
	if (replyChain.length > 0) {
		lines.push("<quoted_message>")
		for (const msg of replyChain) {
			const speaker = msg.fromMe
				? "Hoshino (pesanmu sebelumnya)"
				: msg.pushName || msg.sender?.split("@")[0] || "User"
			const body =
				extractStoredMessageText(msg) || `[media: ${msg.messageType}]`
			lines.push(`[${speaker}]: ${body.slice(0, 350)}`)
		}
		lines.push("</quoted_message>")
		return lines.join("\n")
	}

	if (directQuotedText || directQuotedType !== "other") {
		const who = directQuotedSender
			? `@${directQuotedSender.split("@")[0]}`
			: "User"
		lines.push(
			`<quoted_message sender="${who}" type="${directQuotedType}">${(directQuotedText || `[media: ${directQuotedType}]`).slice(0, 400)}</quoted_message>`,
		)
	}
	return lines.join("\n")
}

/**
 * Handles non-command Full-Throttle Hoshino AI mentions & replies when enabled
 * at both the agent level and (for groups) the group settings level.
 */
export async function maybeHandlePassiveAiMention(params: {
	agentId: string
	sock: WASocket
	rawMsg: WAMessage
	jid: string
	isGroup: boolean
	isFromBot: boolean
	senderJid: string
	botIdentities: string[]
	groupSettings: GroupSettings | null
	activePrefix: string
	body: string
}): Promise<boolean> {
	const {
		agentId,
		sock,
		rawMsg,
		jid,
		isGroup,
		isFromBot,
		senderJid,
		botIdentities,
		groupSettings,
		activePrefix,
		body,
	} = params

	// Guard against self-replies and system channels
	if (isFromBot || !jid || jid === "status@broadcast") return false

	// Skip interactive button/list response taps
	const rawM = rawMsg.message
	if (
		!rawM ||
		rawM.buttonsResponseMessage ||
		rawM.listResponseMessage ||
		rawM.templateButtonReplyMessage ||
		rawM.interactiveResponseMessage
	) {
		return false
	}

	// Evaluate two-level toggle precedence (agent master switch + group/DM toggle)
	const agent = await agentRepository.findAgentByIdCached(agentId)
	if (!agent?.aiAutoReplyEnabled) return false

	if (isGroup) {
		if (!groupSettings?.botEnabled || !groupSettings?.aiAutoReplyEnabled) {
			return false
		}
	} else if (!agent.aiAutoReplyDmEnabled) {
		return false
	}

	const trigger = await detectPassiveAiTrigger({
		agentId,
		isGroup,
		rawMsg,
		botIdentities,
		allowDirectDm: !isGroup && Boolean(agent.aiAutoReplyDmEnabled),
	})
	if (!trigger.triggered || !trigger.reason) return false

	// Build lazy command context to inspect quoted message, mentions, media & RBAC
	const ctx = buildCommandContext(
		agentId,
		sock,
		rawMsg,
		activePrefix,
		"hoshino",
		[],
	)

	const quoted = await ctx.getQuotedMessage()
	const cleanedPrompt = stripBotMentions(body, botIdentities)

	// Avoid hijacking MomoTalk / quiz numeric answers
	if (isLikelyInteractiveNumericReply(cleanedPrompt, quoted?.text)) {
		return false
	}

	// Soft cooldown (separate from command spam/blacklist limiter)
	const cooldownSec = Math.max(0, agent.aiCooldownSeconds ?? 4)
	const cooldownKey = `${agentId}:${jid}:${senderJid}`
	const now = Date.now()
	if (cooldownSec > 0) {
		const nextAllowed = passiveCooldownMap.get(cooldownKey) ?? 0
		if (now < nextAllowed) return false
	}

	// In-flight chat lock so burst tags never interleave bubbles
	const lockKey = `${agentId}:${jid}`
	if (activeChatLocks.has(lockKey)) return false
	activeChatLocks.add(lockKey)

	try {
		const media = await resolveAiMediaAttachments(ctx)
		const prompt = cleanedPrompt || media.defaultPrompt || ""
		if (!prompt) return false

		if (cooldownSec > 0) {
			passiveCooldownMap.set(cooldownKey, now + cooldownSec * 1000)
		}

		if (agent.typingIndicator ?? true) {
			await sock.sendPresenceUpdate("composing", jid).catch(() => {})
		}

		const [replyChain, recentRaw] = await Promise.all([
			trigger.quotedStanzaId
				? messageRepository
						.getReplyChain(agentId, trigger.quotedStanzaId, 5)
						.catch(() => [] as MessageRecord[])
				: Promise.resolve([] as MessageRecord[]),
			messageRepository
				.getRecentMessagesForChat(agentId, jid, 9)
				.catch(() => [] as MessageRecord[]),
		])

		const recentFiltered = recentRaw.filter((m) => m.id !== rawMsg.key.id)
		const directQuotedType = quoted?.rawQuoted
			? detectMessageType(quoted.rawQuoted)
			: "other"
		const quotedContext = buildQuotedChainBlock(
			replyChain,
			quoted?.text ?? null,
			quoted?.senderJid ?? null,
			directQuotedType,
		)
		const quotedTextForRag = [
			quoted?.text || "",
			...replyChain.map((m) => extractStoredMessageText(m)),
		]
			.filter(Boolean)
			.join("\n")

		const baseTelemetry = await buildFullThrottleTelemetry(
			ctx,
			prompt,
			trigger.reason,
			groupSettings,
			recentFiltered,
		)
		const contextInfo = [baseTelemetry, media.documentTextNote]
			.filter(Boolean)
			.join("\n\n")

		const effectiveMode =
			groupSettings?.aiReplyMode === "concise" ||
			groupSettings?.aiReplyMode === "normal"
				? groupSettings.aiReplyMode
				: agent.aiReplyMode === "normal"
					? "normal"
					: "concise"

		const splitEnabled = Boolean(agent.aiSplitMessagesEnabled ?? true)
		const maxBubbles = isGroup ? 3 : 4

		// Use room-scoped key in groups to keep anti-repetition & context tidy
		const chatScopeKey = isGroup
			? `${agentId}:group:${jid}`
			: `${agentId}:dm:${senderJid}`

		const agentRes = await chatWithHoshinoPassive(senderJid, prompt, {
			agentId,
			prefix: activePrefix,
			contextInfo,
			quotedContext: quotedContext || undefined,
			quotedTextForRag: quotedTextForRag || undefined,
			attachments: media.attachments,
			responseMode: effectiveMode,
			allowBubbleSplit: splitEnabled && effectiveMode === "concise",
			maxBubbles,
			timezone: agent.aiTimezone || "Asia/Jakarta",
			chatScopeKey,
			commandSummaries: commandLoader.getAllCommands(),
			// Group threads already receive live DB recent window + reply chain
			skipMemory: isGroup,
		})

		const replyText = agentRes.reply.trim()
		if (replyText) {
			const bubbles = splitAiReplyIntoBubbles(replyText, {
				enabled: splitEnabled,
				maxBubbles,
			})
			await sendSplitAiReplies({
				sock,
				jid,
				quotedMsg: rawMsg,
				bubbles,
				typingIndicator: agent.typingIndicator ?? true,
				onBubbleSent: async (sent, bubbleText, index) => {
					if (!sent.key?.id) return
					const content: Record<string, unknown> = { text: bubbleText }
					if (index === 0 && rawMsg.key.id) {
						content.quoted = {
							stanzaId: rawMsg.key.id,
							participant: senderJid,
							text: cleanedPrompt.slice(0, 200),
						}
					}
					await messageRepository.saveMessage({
						id: sent.key.id,
						agentId,
						jid,
						fromMe: true,
						sender: sock.user?.id || botIdentities[0] || jid,
						pushName: "Hoshino",
						messageType: "text",
						content,
						status: "sent",
						timestamp: new Date(),
					})
				},
			})
			logger.info(
				"/modules/baileys/utils/aiMentionTrigger.ts",
				`[${agentId}] Full-Throttle AI replied (${trigger.reason}, ${effectiveMode}, ${bubbles.length} bubble(s)) to ${senderJid} in ${jid}`,
			)
		}

		// Execute delegated command ONLY when LLM explicitly emits [[EXECUTE_CMD]] (no regex fallback!)
		if (agentRes.action?.command) {
			await commandLoader.executeDelegatedCommand(
				ctx,
				agentRes.action.command,
				agentRes.action.args,
			)
		}

		// Optional expression reaction sticker (OFF by default to keep group chats clean)
		const delegatedCmd = agentRes.action?.command?.toLowerCase() || ""
		if (
			agent.aiReactionStickerEnabled &&
			replyText &&
			!STICKER_OUTPUT_COMMANDS.has(delegatedCmd)
		) {
			const reaction = await getHoshinoReactionSticker(agentRes.mood).catch(
				() => null,
			)
			if (reaction?.sticker) {
				await sock
					.sendMessage(jid, { sticker: reaction.sticker })
					.catch(() => {})
			}
		}

		return true
	} catch (error) {
		const errMsg = error instanceof Error ? error.message : String(error)
		logger.warn(
			"/modules/baileys/utils/aiMentionTrigger.ts",
			`[${agentId}] Passive Full-Throttle AI failed in ${jid}: ${errMsg}`,
		)
		return false
	} finally {
		activeChatLocks.delete(lockKey)
	}
}
