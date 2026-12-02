import type { CommandContext, ICommand } from "@customTypes/command"
import {
	formatPollResultText,
	resolveInteractiveTarget,
} from "@modules/baileys/utils/interactiveMessages"

const command: ICommand = {
	name: ["pollresult", "pollresults", "hasilpoll"],
	category: "utility",
	description:
		"Aggregate decrypted votes for the replied or latest WhatsApp Poll in this chat",
	usage: ["pollresult (replying to poll)", "pollresult"],
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		const record = await resolveInteractiveTarget(ctx, "poll")
		if (!record) {
			await ctx.reply(
				`📭 No recorded poll found in this chat yet.\n💡 Create one with *${ctx.prefix}poll Question | Opt 1 | Opt 2* or reply directly to a poll.`,
			)
			return
		}

		const meId = ctx.sock.authState?.creds?.me?.id || ctx.sock.user?.id
		const { text, mentions } = formatPollResultText(record, meId)
		await ctx.reply({ text, mentions })
	},
}

export default command
