import type { CommandContext, ICommand } from "@customTypes/command"
import {
	type AlbumSourceUrl,
	sendMediaAlbumFromUrls,
} from "@modules/baileys/utils/albumHelper"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { logger } from "@utils/logger"

const URL_TOKEN_REGEX = /^https?:\/\/[^\s]+$/i
const VIDEO_EXT_REGEX = /\.(mp4|mov|webm|mkv)(?:$|[?#])/i

const command: ICommand = {
	name: ["album", "carousel"],
	category: "utility",
	description:
		"Bundle 2-10 direct image or video URLs into a single native WhatsApp media album carousel",
	usage: [
		"album https://.../1.jpg https://.../2.jpg",
		"album https://.../1.jpg https://.../2.mp4 | My album caption",
	],
	textOnly: true,
	executionTimeout: 60_000,
	execute: async (args: string[], ctx: CommandContext) => {
		const fullInput = args.join(" ").trim()
		if (!fullInput) {
			await ctx.reply(
				`🖼️ *Native WhatsApp Album*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}${ctx.commandName} <url1> <url2> ... [| caption]*\n` +
					`_(Supports 2 to 10 direct image/video URLs)_`,
			)
			return
		}

		const [urlsSegment, ...captionParts] = fullInput.split("|")
		const headerCaption = captionParts.join("|").trim() || undefined

		const urlTokens = (urlsSegment || "")
			.split(/\s+/)
			.map((t) => t.trim())
			.filter((t) => URL_TOKEN_REGEX.test(t))

		if (urlTokens.length < 2) {
			await ctx.reply(
				`❌ Provide at least *2* valid \`http(s)://\` image or video URLs to create an album.`,
			)
			return
		}

		const sources: AlbumSourceUrl[] = urlTokens.slice(0, 10).map((url) => ({
			kind: VIDEO_EXT_REGEX.test(url) ? "video" : "image",
			url,
		}))

		const progress = await createProgressReporter(
			ctx,
			`⏳ *Building native album (${sources.length} media item(s))...*`,
		)

		try {
			const sentCount = await sendMediaAlbumFromUrls(
				ctx.sock,
				ctx.jid,
				sources,
				{
					quoted: ctx.rawMsg,
					headerCaption,
					maxItems: 10,
				},
			)

			if (sentCount === 0) {
				logger.warn(
					"/commands/utility/album.ts",
					`Album URL fetch returned 0 valid items for ${urlTokens.slice(0, 10).join(", ")}`,
				)
				await progress.fail(
					"❌ Failed to download any valid media from the provided URLs (links may be unreachable or blocked).",
				)
				return
			}

			await progress.complete(
				`✅ *Album sent (${sentCount}/${sources.length} media items).*`,
			)
		} catch (error) {
			logger.error(
				"/commands/utility/album.ts",
				`Failed sending album to ${ctx.jid}`,
				error,
			)
			await progress.fail(
				`❌ Failed to build album: ${error instanceof Error ? error.message : String(error)}`,
			)
		}
	},
}

export default command
