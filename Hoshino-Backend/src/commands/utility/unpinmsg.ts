import type { CommandContext, ICommand } from "@customTypes/command"
import { messageStore } from "@modules/baileys/socket"
import { executePinMessageAction } from "@modules/baileys/utils/interactiveMessages"

const command: ICommand = {
	name: ["unpinmsg", "unpinmessage", "lepaspin"],
	category: "utility",
	description: "Unpin a previously pinned replied message in chat",
	usage: ["unpinmsg (replying to pinned message)"],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		await executePinMessageAction(ctx, args, "unpin", messageStore)
	},
}

export default command
