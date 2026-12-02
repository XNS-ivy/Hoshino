import type { CommandContext, ICommand } from "@customTypes/command"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import {
	deliverInstagramOrThreadsMedia,
	extractInstagramOrThreadsMedia,
	isValidInstagramOrThreadsUrl,
} from "@utils/instagram"
import { logger } from "@utils/logger"

const URL_EXTRACT_REGEX =
	/(https?:\/\/[^\s]+|(?:www\.|m\.)?(?:instagram\.com|instagr\.am|threads\.(?:net|com))\/[^\s]+)/i

const command: ICommand = {
	name: ["instagram", "ig", "igdl", "reels", "threads"],
	category: "downloaders",
	description:
		"Download Instagram Posts, Reels, Carousels, or Threads photos & videos",
	usage: [
		"ig https://www.instagram.com/reel/...",
		"ig https://www.instagram.com/p/...",
		"threads https://www.threads.net/@user/post/...",
	],
	textOnly: true,
	executionTimeout: 90000,
	execute: async (args: string[], ctx: CommandContext) => {
		let candidate = args[0]?.trim() || ""

		if (!candidate) {
			const quoted = await ctx.getQuotedMessage()
			const quotedText = quoted?.text || ""
			const matched = quotedText.match(URL_EXTRACT_REGEX)
			if (matched?.[1]) {
				candidate = matched[1]
			}
		}

		if (!candidate) {
			await ctx.reply(
				`📸 *Instagram & Threads Downloader*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}ig <url>* — Download Reels, Carousel, or Photo Post\n` +
					`• *${ctx.prefix}threads <url>* — Download Threads photos/videos\n` +
					`• Or reply to a message containing an IG/Threads link with *${ctx.prefix}ig*\n\n` +
					`📌 *Example:*\n` +
					`• *${ctx.prefix}ig https://www.instagram.com/reel/C0abc123/*`,
			)
			return
		}

		if (!isValidInstagramOrThreadsUrl(candidate)) {
			await ctx.reply(
				"❌ Invalid Instagram or Threads URL. Please provide a valid `instagram.com`, `instagr.am`, `threads.net`, or `threads.com` post/reel link.",
			)
			return
		}

		const progress = await createProgressReporter(
			ctx,
			"⏳ *Fetching Instagram / Threads media...*\n_Please wait a moment._",
		)

		try {
			const result = await extractInstagramOrThreadsMedia(candidate)
			await progress.update(
				`⬇️ *Downloading ${result.items.length} media item(s) from ${result.source === "threads" ? "Threads" : "Instagram"}...*`,
			)

			const delivered = await deliverInstagramOrThreadsMedia({
				sock: ctx.sock,
				jid: ctx.jid,
				quoted: ctx.rawMsg,
				result,
			})

			await progress.complete(
				`✅ *Sent ${delivered.mediaSummary} from ${result.source === "threads" ? "Threads" : "Instagram"}!*`,
			)
		} catch (error) {
			logger.error(
				"/commands/downloaders/instagram.ts",
				`[${ctx.agentId}] Instagram/Threads download failed: ${error}`,
				error,
			)
			const msg = error instanceof Error ? error.message : String(error)
			await progress.fail(`❌ *Download Failed*\n_${msg}_`)
		}
	},
}

export default command
