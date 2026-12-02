import type { CommandContext, ICommand } from "@customTypes/command"
import { messageStore } from "@modules/baileys/socket"
import { executePinMessageAction } from "@modules/baileys/utils/interactiveMessages"

const command: ICommand = {
	name: ["pinmsg", "pinmessage", "sematkan"],
	category: "utility",
	description:
		"Pin a replied chat message (24h, 7d default, or 30d) using native WhatsApp PinInChat",
	usage: [
		"pinmsg (replying to message)",
		"pinmsg 24h",
		"pinmsg 7d",
		"pinmsg 30d",
	],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		await executePinMessageAction(ctx, args, "pin", messageStore)
	},
}

export default command
