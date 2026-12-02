import type { CommandContext, ICommand } from "@customTypes/command"
import { executeJoinRequestDecision } from "@modules/baileys/utils/groupHelper"

const command: ICommand = {
	name: ["approve", "approvejoin"],
	category: "group",
	description: "Approve one or all pending group join requests",
	usage: ["approve all", "approve 6281234567890"],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		await executeJoinRequestDecision(ctx, args, "approve")
	},
}

export default command
