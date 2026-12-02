import type { CommandContext, ICommand } from "@customTypes/command"
import {
	normalizeNoteKey,
	productivityRepository,
} from "@repositories/productivity.repository"

const command: ICommand = {
	name: ["addnote", "setnote", "addfaq"],
	category: "group",
	description:
		"Create or update a persistent Group Note / FAQ entry (Group Admins only)",
	usage: [
		"addnote rules | Respect everyone and avoid spam",
		"addnote linkgdrive https://drive.google.com/...",
		"(reply to text) addnote schedule",
	],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const raw = args.join(" ").trim()
		let rawKey = ""
		let content = ""

		if (raw.includes("|")) {
			const [first, ...rest] = raw.split("|")
			rawKey = (first || "").trim()
			content = rest.join("|").trim()
		} else if (args.length >= 2) {
			rawKey = args[0] || ""
			content = args.slice(1).join(" ").trim()
		} else if (args.length === 1) {
			rawKey = args[0] || ""
			const quoted = await ctx.getQuotedMessage()
			if (quoted?.text) {
				content = quoted.text.trim()
			}
		}

		const noteKey = normalizeNoteKey(rawKey)
		if (!noteKey || !content) {
			await ctx.reply(
				`📝 *Add / Update Group Note*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}addnote <name> | <content>*\n` +
					`• Or reply to a message with *${ctx.prefix}addnote <name>*`,
			)
			return
		}

		const saved = await productivityRepository.upsertGroupNote({
			agentId: ctx.agentId,
			jid: ctx.jid,
			noteKey,
			content,
			updatedBy: ctx.senderJid,
		})

		await ctx.reply(
			`✅ Group note *${saved.noteKey}* saved!\nMembers can view it anytime with *${ctx.prefix}note ${saved.noteKey}*.`,
		)
	},
}

export default command
