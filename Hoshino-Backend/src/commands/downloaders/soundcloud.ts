import type { CommandContext, ICommand } from "@customTypes/command"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { logger } from "@utils/logger"
import {
	downloadSoundcloudTrack,
	isValidSoundcloudUrl,
} from "@utils/soundcloud"

const command: ICommand = {
	name: ["soundcloud", "sc", "scdl"],
	category: "downloaders",
	description: "Download music tracks from SoundCloud into MP3 audio",
	usage: [
		"soundcloud <soundcloud link>",
		"sc <soundcloud link>",
		"scdl <soundcloud link>",
	],
	textOnly: true,
	executionTimeout: 90_000,
	execute: async (args: string[], ctx: CommandContext) => {
		const targetUrl = (args[0] || "").trim()

		if (!targetUrl) {
			await ctx.reply(
				`🎧 *SoundCloud Music Downloader*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}${ctx.commandName} <soundcloud track link>* — Download track as MP3\n\n` +
					`📌 *Supported Links:*\n` +
					`• \`soundcloud.com/<artist>/<track>\`\n` +
					`• \`m.soundcloud.com/<artist>/<track>\`\n` +
					`• \`on.soundcloud.com/<code>\`\n\n` +
					`📌 *Example:*\n` +
					`*${ctx.prefix}sc https://soundcloud.com/clwdytunes/fowinw*`,
			)
			return
		}

		if (!isValidSoundcloudUrl(targetUrl)) {
			await ctx.reply(
				`❌ Please provide a valid SoundCloud track URL.\n\nExample: *${ctx.prefix}${ctx.commandName} https://soundcloud.com/artist/track*`,
			)
			return
		}

		const progress = await createProgressReporter(
			ctx,
			"⏳ *Processing SoundCloud track...*\n_Downloading high-quality audio, please wait a moment._",
		)

		try {
			const result = await downloadSoundcloudTrack(targetUrl)

			let caption = `🎧 *${result.meta.title}*\n\n`
			caption += `👤 *Artist:* ${result.meta.uploader}\n`
			if (result.meta.duration && result.meta.duration !== "0:00") {
				caption += `⏱️ *Duration:* ${result.meta.duration}\n`
			}
			if (result.meta.genre) {
				caption += `🏷️ *Genre:* ${result.meta.genre}\n`
			}
			caption += `🔗 *Source:* ${result.meta.url}`

			await ctx.sock.sendMessage(
				ctx.jid,
				{
					audio: result.buffer,
					mimetype: result.mimetype,
					ptt: false,
					fileName: result.fileName,
				},
				{ quoted: ctx.rawMsg },
			)

			await progress.complete(caption)
		} catch (error) {
			const errMsg = error instanceof Error ? error.message : String(error)
			logger.error(
				"/commands/downloaders/soundcloud.ts",
				`SoundCloud download failed for "${targetUrl}": ${errMsg}`,
			)

			if (errMsg.includes("duration too long")) {
				await progress.fail(`⚠️ ${errMsg}`)
			} else if (errMsg.includes("Track not found")) {
				await progress.fail(
					"❌ SoundCloud track not found, private, or unavailable.",
				)
			} else {
				await progress.fail(
					`❌ Failed to download SoundCloud track: ${errMsg.slice(0, 150)}`,
				)
			}
		}
	},
}

export default command
