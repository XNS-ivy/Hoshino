import type { CommandContext, ICommand } from "@customTypes/command"
import { executeJoinRequestDecision } from "@modules/baileys/utils/groupHelper"

const command: ICommand = {
	name: ["reject", "rejectjoin"],
	category: "group",
	description: "Reject one or all pending group join requests",
	usage: ["reject all", "reject 6281234567890"],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		await executeJoinRequestDecision(ctx, args, "reject")
	},
}

export default command
