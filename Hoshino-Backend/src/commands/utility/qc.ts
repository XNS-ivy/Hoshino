import type { CommandContext, ICommand } from "@customTypes/command"
import { commandRepository } from "@repositories/command.repository"
import { messageRepository } from "@repositories/message.repository"
import {
	getHoshinoExpressionAvatarBuffer,
	inferMoodFromReplyText,
	type StudentMood,
} from "@utils/expressions"
import { logger } from "@utils/logger"
import { fetchBoundedBuffer } from "@utils/networkGuard"
import { renderQuoteBubbleSticker } from "@utils/quoteSticker"

async function tryDownloadProfilePicture(
	ctx: CommandContext,
	targetJid: string,
): Promise<Buffer | null> {
	try {
		const ppUrl = await ctx.sock
			.profilePictureUrl(targetJid, "image")
			.catch(() => null)
		if (!ppUrl) return null
		const { buffer } = await fetchBoundedBuffer(ppUrl, {
			timeoutMs: 6_000,
			maxBytes: 5 * 1024 * 1024,
			validateExternalHost: false,
		})
		return buffer
	} catch {
		return null
	}
}

const command: ICommand = {
	name: ["qc", "quote", "quotesticker"],
	category: "utility",
	description:
		"Create a WhatsApp Quote Chat Bubble sticker from text or a replied message",
	usage: [
		"qc hello world!",
		"qc --light halo guys",
		"qc --hoshino Uhe~ Atsui yo Sensei...",
		"qc --mood=shocked Eeeh?! Seriusan Sensei?!",
		"(reply to a message) qc",
	],
	textOnly: true,
	executionTimeout: 30000,
	execute: async (args: string[], ctx: CommandContext) => {
		let theme: "dark" | "light" = "dark"
		let hoshinoMode = false
		let requestedMood: StudentMood | string | undefined
		const filteredArgs: string[] = []

		for (const arg of args) {
			const lower = arg.toLowerCase()
			if (lower === "--light" || lower === "-light") {
				theme = "light"
			} else if (lower === "--dark" || lower === "-dark") {
				theme = "dark"
			} else if (lower === "--hoshino" || lower === "-hoshino") {
				hoshinoMode = true
			} else if (lower.startsWith("--mood=")) {
				hoshinoMode = true
				requestedMood = lower.slice("--mood=".length).trim()
			} else {
				filteredArgs.push(arg)
			}
		}

		let quoteText = filteredArgs.join(" ").trim()
		let targetJid = ctx.senderJid
		let displayName =
			ctx.pushName?.trim() || ctx.senderJid.split("@")[0] || "User"

		const quoted = await ctx.getQuotedMessage()
		if (quoted) {
			if (!quoteText && quoted.text) {
				quoteText = quoted.text.trim()
			}
			if (!hoshinoMode && quoted.senderJid) {
				targetJid = commandRepository.normalizeJid(quoted.senderJid)
				const storedName = await messageRepository
					.getPushName(ctx.agentId, targetJid)
					.catch(() => null)
				displayName =
					storedName?.trim() || targetJid.split("@")[0] || displayName
			}
		}

		if (!quoteText) {
			await ctx.reply(
				`💬 *Quote Bubble Sticker (.qc)*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}qc <text>* — Create a quote bubble sticker with your profile\n` +
					`• Reply to someone's message with *${ctx.prefix}qc* — Turn their message + profile photo into a sticker\n` +
					`• *${ctx.prefix}qc --hoshino <text>* or \`--mood=sleepy|happy|smug|shocked|blush\` — Quote sticker using Hoshino's expression avatar\n` +
					`• Add \`--light\` or \`--dark\` (default) to switch bubble theme`,
			)
			return
		}

		try {
			let avatarBuffer: Buffer | null = null
			let packname = "Hoshino Quote"
			let publisher = displayName

			if (hoshinoMode) {
				displayName = "Takanashi Hoshino"
				const resolvedMood = requestedMood || inferMoodFromReplyText(quoteText)
				const expr = await getHoshinoExpressionAvatarBuffer(resolvedMood)
				if (expr) {
					avatarBuffer = expr.buffer
					packname = "Hoshino Quote Expressions"
					publisher = expr.artist
				}
			} else {
				avatarBuffer = await tryDownloadProfilePicture(ctx, targetJid)
			}

			const stickerBuffer = await renderQuoteBubbleSticker({
				name: displayName,
				text: quoteText.slice(0, 260),
				theme,
				avatarBuffer,
				packname,
				publisher,
			})

			await ctx.sock.sendMessage(
				ctx.jid,
				{ sticker: stickerBuffer },
				{ quoted: ctx.rawMsg },
			)
		} catch (error) {
			logger.error(
				"/commands/utility/qc.ts",
				`[${ctx.agentId}] Failed generating quote sticker: ${error}`,
				error,
			)
			await ctx.reply(
				"❌ Failed creating quote bubble sticker. Please try shorter text.",
			)
		}
	},
}

export default command
