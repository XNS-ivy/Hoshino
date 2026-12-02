import type { CommandContext, ICommand } from "@customTypes/command"
import {
	formatEventResultText,
	resolveInteractiveTarget,
} from "@modules/baileys/utils/interactiveMessages"

const command: ICommand = {
	name: ["eventresult", "eventrsvp", "hasilevent"],
	category: "utility",
	description:
		"Show Going/Maybe/Declined RSVP counts for the replied or latest WhatsApp Event in chat",
	usage: ["eventresult (replying to event)", "eventresult"],
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		const record = await resolveInteractiveTarget(ctx, "event")
		if (!record) {
			await ctx.reply(
				`📭 No recorded WhatsApp Event found in this chat yet.\n💡 Schedule one with *${ctx.prefix}event Raid Night | 20:00* or reply to an existing event.`,
			)
			return
		}

		const meId = ctx.sock.authState?.creds?.me?.id || ctx.sock.user?.id
		const { text, mentions } = formatEventResultText(record, meId)
		await ctx.reply({ text, mentions })
	},
}

export default command
