import type { CommandContext, ICommand } from "@customTypes/command"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["tagall", "everyone", "mentionall"],
	category: "group",
	description: "Tag and list every member in the group with visible mentions",
	usage: ["tagall", "tagall Emergency guild meeting!"],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const groupMeta = await ctx.getGroupMetadata()
		const participants = groupMeta?.participants || []

		const mentions = Array.from(
			new Set(
				participants
					.map((p) => commandRepository.normalizeJid(p.id))
					.filter((j) => Boolean(j) && !j.endsWith("@g.us")),
			),
		)

		if (mentions.length === 0) {
			await ctx.reply("❌ Unable to load group participant list for tagall.")
			return
		}

		const headerText = args.join(" ").trim() || "Group Roll Call"
		const subject = groupMeta?.subject || "WhatsApp Group"
		const memberLines = mentions.map(
			(jid, idx) => `${idx + 1}. @${jid.split("@")[0]}`,
		)

		await ctx.sock.sendMessage(
			ctx.jid,
			{
				text:
					`📢 *${headerText}*\n` +
					`👥 *${subject}* (${mentions.length} members)\n` +
					`───────────────────────────\n` +
					`${memberLines.join("\n")}`,
				mentions,
			},
			{ quoted: ctx.rawMsg },
		)
	},
}

export default command
