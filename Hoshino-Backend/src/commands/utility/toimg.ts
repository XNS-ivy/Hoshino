import type { CommandContext, ICommand } from "@customTypes/command"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { resolveQuotedSticker } from "@modules/baileys/utils/stickerMediaHelper"
import { processImage } from "@utils/imageProcessor"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["toimg", "topng", "stickertoimg"],
	category: "utility",
	description: "Convert a replied WhatsApp sticker into a PNG image file",
	usage: ["toimg (replying to sticker)", "topng (replying to sticker)"],
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		const sticker = await resolveQuotedSticker(ctx)
		if (!sticker) {
			await ctx.reply(
				`❌ Please reply to a WhatsApp sticker to convert it into an image!\n\nExample: Reply to a sticker and type *${ctx.prefix}toimg*`,
			)
			return
		}

		const progress = await createProgressReporter(
			ctx,
			"⏳ *Converting sticker to PNG image...*",
		)

		try {
			const pngBuffer = await processImage(sticker.buffer).png().toBuffer()

			await ctx.sock.sendMessage(
				ctx.jid,
				{
					image: pngBuffer,
					caption: "🖼️ *Sticker converted to PNG image.*",
					mimetype: "image/png",
				},
				{ quoted: ctx.rawMsg },
			)
			await progress.complete("✅ *Sticker converted to PNG image.*")
		} catch (error) {
			logger.error(
				"/commands/utility/toimg.ts",
				`Sticker image conversion error: ${error}`,
			)
			await progress.fail(
				"❌ Failed to convert sticker. The sticker format might be unsupported.",
			)
		}
	},
}

export default command
