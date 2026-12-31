import type { CommandContext, ICommand } from "@customTypes/command"
import {
	normalizeNoteKey,
	productivityRepository,
} from "@repositories/productivity.repository"

const command: ICommand = {
	name: ["delnote", "rmnote", "delfaq"],
	category: "group",
	description: "Delete one or more saved Group Note / FAQ entries (Group Admins only)",
	usage: ["delnote rules", "delnote rules faq jadwal", "delnote rules, faq"],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const keys = Array.from(
			new Set(
				args
					.flatMap((token) => token.split(","))
					.map((token) => normalizeNoteKey(token.trim()))
					.filter(Boolean),
			),
		)
		if (keys.length === 0) {
			await ctx.reply(`❌ Usage: *${ctx.prefix}delnote <note_name ...>*`)
			return
		}

		const deletedKeys: string[] = []
		const notFoundKeys: string[] = []

		for (const key of keys) {
			const deleted = await productivityRepository.deleteGroupNote(
				ctx.agentId,
				ctx.jid,
				key,
			)
			if (deleted) {
				deletedKeys.push(key)
			} else {
				notFoundKeys.push(key)
			}
		}

		const lines: string[] = []
		if (deletedKeys.length > 0) {
			lines.push(
				`🗑️ *Deleted group note(s):* ${deletedKeys.map((k) => `\`${k}\``).join(", ")}`,
			)
		}
		if (notFoundKeys.length > 0) {
			lines.push(
				`❌ Not found: ${notFoundKeys.map((k) => `\`${k}\``).join(", ")}`,
			)
		}

		await ctx.reply(lines.join("\n") || "⚠️ No group notes were deleted.")
	},
}

export default command
