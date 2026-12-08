import type { CommandContext, ICommand } from "@customTypes/command"
import {
	isExpectedUnavailableViewOnceError,
	revealViewOnceMedia,
} from "@modules/baileys/utils/viewOnceHelper"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["rvo", "readviewonce", "viewonce", "vo", "unblur"],
	category: "utility",
	description: "Unwrap and reveal ViewOnce photos, videos, or voice messages",
	usage: [
		"rvo (replying to viewonce message)",
		"viewonce (replying to viewonce message)",
	],
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		const quoted = await ctx.getQuotedMessage()

		if (!quoted) {
			await ctx.reply(
				`❌ Please reply to a ViewOnce (1x view) photo, video, or audio message!\n\nExample: Reply to the ViewOnce message and type *${ctx.prefix}rvo*`,
			)
			return
		}

		// Send processing notice
		await ctx.reply(
			"🔓 *Unwrapping ViewOnce message...*\n_Please wait a moment._",
		)

		try {
			const revealed = await revealViewOnceMedia({
				sock: ctx.sock,
				chatJid: ctx.jid,
				sourceKey: quoted.key,
				rawMessageObj: quoted.message,
				quotedMsg: ctx.rawMsg,
				quotedCaption: quoted.caption,
				strictViewOnceOnly: false,
			})

			if (!revealed) {
				await ctx.reply(
					"❌ The replied message does not contain a valid ViewOnce media file.",
				)
			}
		} catch (error) {
			if (isExpectedUnavailableViewOnceError(error)) {
				logger.warn(
					"/commands/utility/viewonce.ts",
					`ViewOnce media unavailable or expired: ${error}`,
				)
				await ctx.reply(
					"⚠️ Unable to reveal ViewOnce message — the media payload is missing or has already expired on WhatsApp servers.",
				)
				return
			}
			logger.error(
				"/commands/utility/viewonce.ts",
				`Failed to unwrap ViewOnce: ${error}`,
			)
			await ctx.reply(
				"❌ Failed to reveal ViewOnce message. The media stream might already be expired on WhatsApp servers.",
			)
		}
	},
}

export default command
