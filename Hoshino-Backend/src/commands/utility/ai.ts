import type { CommandContext, ICommand } from "@customTypes/command"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { resolveAiMediaAttachments } from "@modules/baileys/utils/stickerMediaHelper"
import { messageRepository } from "@repositories/message.repository"
import { chatWithGeneralAI, resetGeneralAIMemory } from "@utils/ai"
import { logger } from "@utils/logger"

async function resolveChatContext(
	ctx: CommandContext,
	prompt: string,
): Promise<string> {
	const lines: string[] = []

	const senderName = ctx.pushName || ctx.senderJid.split("@")[0]
	lines.push(
		`- Nama Pengguna: "${senderName}" (Nomor: ${ctx.senderJid.split("@")[0]})`,
	)

	if (ctx.isGroup) {
		const meta = await ctx.getGroupMetadata()
		lines.push(
			`- Lokasi Chat: Grup WhatsApp "${meta?.subject || "Group Chat"}"`,
		)
	} else {
		lines.push(`- Lokasi Chat: Private Chat (Personal DM)`)
	}

	const quoted = await ctx.getQuotedMessage()
	if (quoted?.text) {
		lines.push(
			`- Pesan yang sedang di-reply oleh pengguna: "${quoted.text.slice(0, 600)}"`,
		)
	}

	const rawMentions = await ctx.getMentions()
	const promptMentions = (prompt.match(/@\d{7,16}/g) || []).map(
		(m) => `${m.replace("@", "")}@s.whatsapp.net`,
	)
	const allMentions = Array.from(new Set([...rawMentions, ...promptMentions]))

	if (allMentions.length > 0) {
		lines.push(`- Data Member yang Dimention / Disebut dalam pesan:`)
		for (const jid of allMentions) {
			const phone = jid.split("@")[0]
			let resolvedName = await messageRepository.getPushName(ctx.agentId, jid)

			if (!resolvedName && jid === ctx.senderJid) {
				resolvedName = ctx.pushName || null
			}

			if (resolvedName) {
				lines.push(
					`  • @${phone}: Nickname WhatsApp adalah "${resolvedName}" (Nomor: ${phone})`,
				)
			} else {
				lines.push(`  • @${phone}: User dengan nomor WhatsApp ${phone}`)
			}
		}
	}

	return lines.join("\n")
}

const command: ICommand = {
	name: ["ai", "ask", "gemini", "gpt"],
	category: "utility",
	description:
		"Ask questions or analyze images, voice notes, stickers, videos & PDF/text docs via Google Gemini",
	usage: [
		"ai <question>",
		"ai jelaskan error di screenshot ini (reply photo)",
		"ai transkrip voice note ini (reply audio/VN)",
		"ai buatkan contoh REST API dengan Bun dan Elysia",
		"ai reset",
	],
	allowedMediaTypes: ["text", "image", "audio", "sticker", "document", "video"],
	executionTimeout: 75000,
	execute: async (args: string[], ctx: CommandContext) => {
		const rawPrompt = args.join(" ").trim()

		// 1. Handle Memory Reset immediately
		if (
			rawPrompt.toLowerCase() === "reset" ||
			rawPrompt.toLowerCase() === "clear"
		) {
			resetGeneralAIMemory(ctx.senderJid, ctx.agentId)
			await ctx.reply("🔄 General AI conversation memory has been cleared.")
			return
		}

		// 2. Inspect any attached or quoted image/audio/document/video/sticker
		const media = await resolveAiMediaAttachments(ctx)
		if (media.warning) {
			await ctx.reply(`⚠️ ${media.warning}`)
			if (!rawPrompt) return
		}

		const prompt = rawPrompt || media.defaultPrompt || ""

		// 3. Show Help if neither prompt nor supported media is provided
		if (!prompt) {
			await ctx.reply(
				`🤖 *General AI Assistant (Google Gemini Multimodal)*\n\n` +
					`💡 *Cara Pakai:*\n` +
					`• *${ctx.prefix}${ctx.commandName} <pertanyaan>* — Tanya koding, sains, tugas, atau pengetahuan umum\n` +
					`• Reply/kirim *Gambar, Stiker, Voice Note, PDF, Dokumen Teks, atau Video pendek* dengan *${ctx.prefix}${ctx.commandName} [instruksi]*\n` +
					`• *${ctx.prefix}${ctx.commandName} reset* — Reset memori percakapan AI umum\n\n` +
					`📌 *Contoh:* *${ctx.prefix}ai jelaskan cara kerja algoritma Dijkstra beserta contoh kodenya*`,
			)
			return
		}

		const progress = await createProgressReporter(
			ctx,
			media.attachments.length > 0 || media.documentTextNote
				? "⏳ *Analyzing media & thinking...*\n_Please wait a moment._"
				: "⏳ *Thinking...*\n_Please wait a moment._",
		)

		try {
			// 4. Resolve context, document text, and mentions
			const baseContext = await resolveChatContext(ctx, prompt)
			const contextInfo = [baseContext, media.documentTextNote]
				.filter(Boolean)
				.join("\n\n")

			// 5. Call General AI (neutral, objective assistant)
			const reply = await chatWithGeneralAI(ctx.senderJid, prompt, {
				agentId: ctx.agentId,
				prefix: ctx.prefix,
				contextInfo,
				attachments: media.attachments,
			})
			await progress.complete(reply)
		} catch (error) {
			const errMsg = error instanceof Error ? error.message : String(error)
			logger.error("/commands/utility/ai.ts", `AI Error: ${errMsg}`)

			if (errMsg.includes("GEMINI_API_KEY")) {
				await progress.fail(
					"⚠️ *GEMINI_API_KEY* is not configured in .env backend file.",
				)
			} else {
				await progress.fail(
					"❌ AI service is currently unavailable. Please try again later.",
				)
			}
		}
	},
}

export default command
