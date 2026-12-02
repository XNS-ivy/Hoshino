import type { CommandContext, ICommand } from "@customTypes/command"
import {
	normalizeNoteKey,
	productivityRepository,
} from "@repositories/productivity.repository"

const command: ICommand = {
	name: ["delnote", "rmnote", "delfaq"],
	category: "group",
	description: "Delete a saved Group Note / FAQ entry (Group Admins only)",
	usage: ["delnote rules"],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const key = normalizeNoteKey(args[0] || "")
		if (!key) {
			await ctx.reply(`❌ Usage: *${ctx.prefix}delnote <note_name>*`)
			return
		}

		const deleted = await productivityRepository.deleteGroupNote(
			ctx.agentId,
			ctx.jid,
			key,
		)
		await ctx.reply(
			deleted
				? `🗑️ Group note \`${key}\` has been deleted.`
				: `❌ Group note \`${key}\` was not found.`,
		)
	},
}

export default command
