import type { CommandContext, ICommand } from "@customTypes/command"
import {
	normalizeNoteKey,
	productivityRepository,
} from "@repositories/productivity.repository"

const command: ICommand = {
	name: ["note", "notes", "faq"],
	category: "group",
	description:
		"Retrieve a saved group note/FAQ entry or list all notes in this group",
	usage: ["note", "note rules", "notes"],
	inGroup: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const key = normalizeNoteKey(args[0] || "")

		if (!key) {
			const allNotes = await productivityRepository.listGroupNotes(
				ctx.agentId,
				ctx.jid,
			)
			if (allNotes.length === 0) {
				await ctx.reply(
					`📒 *Group Notes / FAQ*\nNo notes saved in this group yet.\n\nAdmins can add one with:\n• *${ctx.prefix}addnote rules | Be respectful and no spam*`,
				)
				return
			}

			const listLines = allNotes.map((n) => `• \`${n.noteKey}\``)
			await ctx.reply(
				`📒 *Group Notes (${allNotes.length})*\n\n${listLines.join("\n")}\n\n💡 Read a note: *${ctx.prefix}note <name>*`,
			)
			return
		}

		const note = await productivityRepository.getGroupNote(
			ctx.agentId,
			ctx.jid,
			key,
		)
		if (!note) {
			await ctx.reply(
				`❌ Note \`${key}\` does not exist.\nRun *${ctx.prefix}note* to view all saved notes in this group.`,
			)
			return
		}

		await ctx.reply(`📒 *Note: ${note.noteKey}*\n\n${note.content}`)
	},
}

export default command
