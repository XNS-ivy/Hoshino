import type { CommandContext, ICommand } from "@customTypes/command"
import { logger } from "@utils/logger"
import { renderBratSticker } from "@utils/quoteSticker"

const command: ICommand = {
	name: ["brat", "bratsticker"],
	category: "utility",
	description:
		"Create a minimalist Brat-style typography WebP sticker from text or replied message",
	usage: [
		"brat hoshino best girl",
		"brat --dark sleep all day",
		"(reply to text) brat",
	],
	textOnly: true,
	executionTimeout: 25000,
	execute: async (args: string[], ctx: CommandContext) => {
		let inverted = false
		const filteredArgs: string[] = []

		for (const arg of args) {
			const lower = arg.toLowerCase()
			if (lower === "--dark" || lower === "--invert" || lower === "-dark") {
				inverted = true
			} else {
				filteredArgs.push(arg)
			}
		}

		let text = filteredArgs.join(" ").trim()
		if (!text) {
			const quoted = await ctx.getQuotedMessage()
			if (quoted?.text) {
				text = quoted.text.trim()
			}
		}

		if (!text) {
			await ctx.reply(
				`🟩 *Brat Typography Sticker (.brat)*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}brat <text>* — Generate a minimalist white Brat sticker\n` +
					`• *${ctx.prefix}brat --dark <text>* — Dark inverted variant\n` +
					`• Or reply to any text message with *${ctx.prefix}brat*`,
			)
			return
		}

		try {
			const stickerBuffer = await renderBratSticker({
				text: text.slice(0, 200),
				inverted,
				packname: "Hoshino Brat",
				publisher: ctx.pushName || "Hoshino",
			})

			await ctx.sock.sendMessage(
				ctx.jid,
				{ sticker: stickerBuffer },
				{ quoted: ctx.rawMsg },
			)
		} catch (error) {
			logger.error(
				"/commands/utility/brat.ts",
				`[${ctx.agentId}] Failed generating brat sticker: ${error}`,
				error,
			)
			await ctx.reply("❌ Failed generating Brat sticker.")
		}
	},
}

export default command
