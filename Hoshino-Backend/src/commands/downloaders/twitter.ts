import type { CommandContext, ICommand } from "@customTypes/command"
import { sendMediaAlbumFromUrls } from "@modules/baileys/utils/albumHelper"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { logger } from "@utils/logger"
import { downloadTwitterMedia, isValidTwitterUrl } from "@utils/twitter"

const command: ICommand = {
	name: ["twitter", "tw", "twdl", "x", "xdl"],
	category: "downloaders",
	description: "Download videos, photos, and GIFs from X (Twitter)",
	usage: ["tw <twitter/x link>", "x <twitter/x link>", "twdl <twitter/x link>"],
	textOnly: true,
	executionTimeout: 90_000,
	execute: async (args: string[], ctx: CommandContext) => {
		const targetUrl = (args[0] || "").trim()

		// 1. Show Help & Usage if no link provided
		if (!targetUrl) {
			await ctx.reply(
				`📥 *Twitter / X Media Downloader*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}${ctx.commandName} <link>* — Download Video, Photo, or GIF\n\n` +
					`📌 *Example:* *${ctx.prefix}tw https://x.com/username/status/1234567890*`,
			)
			return
		}

		if (!isValidTwitterUrl(targetUrl)) {
			await ctx.reply(
				`❌ Invalid Twitter / X URL format.\n\nExample: *${ctx.prefix}${ctx.commandName} https://x.com/user/status/1234567890*`,
			)
			return
		}

		// 2. Send Editable Processing Notice
		const progress = await createProgressReporter(
			ctx,
			"⏳ *Processing Twitter / X media...*\n_Please wait a moment._",
		)

		try {
			// 3. Download media (auto routed)
			const result = await downloadTwitterMedia(targetUrl)

			let caption = `🐦 *Twitter / X Post*\n\n`
			if (result.uploader) caption += `👤 *Author:* ${result.uploader}\n`
			if (result.title) {
				caption += `💬 *Content:* ${result.title.slice(0, 150)}\n`
			}
			if (result.duration) caption += `⏱️ *Duration:* ${result.duration}\n`
			caption += `🔗 *Source:* ${result.url}`

			// 4. Send based on type
			if (result.type === "image" && result.buffer) {
				await ctx.sock.sendMessage(
					ctx.jid,
					{
						image: result.buffer,
						caption,
						mimetype: result.mimetype || "image/jpeg",
					},
					{ quoted: ctx.rawMsg },
				)
				await progress.complete("✅ *Twitter / X photo sent.*")
			} else if (
				(result.type === "album" && result.items?.length) ||
				(result.type === "images" && result.images?.length)
			) {
				const albumSources = result.items?.length
					? result.items.map((item) => ({
							kind:
								item.kind === "image"
									? ("image" as const)
									: ("video" as const),
							url: item.url,
						}))
					: (result.images || []).map((url) => ({
							kind: "image" as const,
							url,
						}))

				await progress.update(
					`📸 *Downloading ${albumSources.length} Twitter / X media item(s) as album...*`,
				)

				const sentCount = await sendMediaAlbumFromUrls(
					ctx.sock,
					ctx.jid,
					albumSources,
					{ quoted: ctx.rawMsg, headerCaption: caption, maxItems: 10 },
				)
				if (sentCount === 0) {
					await progress.fail(
						"⚠️ Unable to download Twitter / X album media items.",
					)
					return
				}
				await progress.complete(
					`✅ *Sent ${sentCount} Twitter / X media item(s) as album.*`,
				)
			} else if (result.type === "gif" && result.buffer) {
				await ctx.sock.sendMessage(
					ctx.jid,
					{
						video: result.buffer,
						caption,
						gifPlayback: true,
						mimetype: "video/mp4",
					},
					{ quoted: ctx.rawMsg },
				)
				await progress.complete("✅ *Twitter / X GIF sent.*")
			} else if (result.type === "video" && result.buffer) {
				const isLarge = (result.sizeBytes || 0) > 60 * 1024 * 1024

				if (isLarge) {
					await ctx.sock.sendMessage(
						ctx.jid,
						{
							document: result.buffer,
							caption: `${caption}\n\n📁 _Sent as document due to large file size._`,
							mimetype: "video/mp4",
							fileName: result.fileName,
						},
						{ quoted: ctx.rawMsg },
					)
				} else {
					await ctx.sock.sendMessage(
						ctx.jid,
						{
							video: result.buffer,
							caption,
							mimetype: "video/mp4",
							fileName: result.fileName,
						},
						{ quoted: ctx.rawMsg },
					)
				}
				await progress.complete("✅ *Twitter / X video sent.*")
			}
		} catch (error) {
			const errMsg = error instanceof Error ? error.message : String(error)
			logger.error(
				"/commands/downloaders/twitter.ts",
				`Twitter download failed for "${targetUrl}": ${errMsg}`,
			)

			if (errMsg.includes("Private") || errMsg.includes("protected")) {
				await progress.fail(
					"❌ This post is from a private/restricted account.",
				)
			} else {
				await progress.fail(
					`❌ Failed to download Twitter / X media: ${errMsg.slice(0, 150)}`,
				)
			}
		}
	},
}

export default command
