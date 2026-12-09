import type { CommandContext, ICommand } from "@customTypes/command"
import { findStoredMessage } from "@modules/baileys/socket"
import {
	isExpectedUnavailableViewOnceError,
	revealViewOnceMedia,
	selectBestViewOnceCandidate,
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

		const stored = quoted.key.id
			? findStoredMessage(quoted.key.id, ctx.jid)
			: undefined
		const candidate = selectBestViewOnceCandidate(
			{ key: quoted.key, message: quoted.message },
			stored,
		)

		// Send processing notice
		await ctx.reply(
			"🔓 *Unwrapping ViewOnce message...*\n_Please wait a moment._",
		)

		try {
			const revealed = await revealViewOnceMedia({
				sock: ctx.sock,
				chatJid: ctx.jid,
				sourceKey: candidate.key,
				rawMessageObj: candidate.message,
				quotedMsg: ctx.rawMsg,
				quotedCaption: quoted.caption,
				strictViewOnceOnly: false,
			})

			if (!revealed) {
				if (quoted.key.isViewOnce || stored?.key?.isViewOnce) {
					await ctx.reply(
						"⚠️ Unable to reveal ViewOnce message — WhatsApp withheld the ViewOnce media payload from linked companion devices (`view_once_unavailable_fanout`).",
					)
					return
				}
				await ctx.reply(
					"❌ The replied message does not contain a valid ViewOnce media file.",
				)
			}
		} catch (error) {
			if (isExpectedUnavailableViewOnceError(error)) {
				const errText = error instanceof Error ? error.message : String(error)
				const isCompanionBlocked =
					errText.includes("view_once_unavailable_fanout") ||
					errText.includes("empty media key") ||
					errText.includes("Media locator missing")
				logger.warn(
					"/commands/utility/viewonce.ts",
					`ViewOnce media unavailable or withheld: ${errText}`,
				)
				await ctx.reply(
					isCompanionBlocked
						? "⚠️ Unable to reveal ViewOnce message — WhatsApp withheld the encryption key/locator from linked devices (`view_once_unavailable_fanout`), or the media already expired."
						: "⚠️ Unable to reveal ViewOnce message — the media payload is missing or has already expired on WhatsApp servers.",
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
