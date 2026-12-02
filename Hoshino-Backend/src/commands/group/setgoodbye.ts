import type { CommandContext, ICommand } from "@customTypes/command"
import { renderGroupAnnouncementTemplate } from "@modules/baileys/handlers/group.handler"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["setgoodbye"],
	category: "group",
	description:
		"Customize or reset the group goodbye farewell template ({user}, {group}, {count})",
	usage: [
		"setgoodbye Sampai jumpa {user} dari {group}!",
		"setgoodbye reset",
		"setgoodbye",
	],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const rawInput = args.join(" ").trim()
		const lower = rawInput.toLowerCase()

		if (lower === "reset" || lower === "clear" || lower === "default") {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				goodbyeTemplate: null,
			})
			await ctx.reply(
				`🔄 Custom goodbye template cleared. Group will use the default farewell message.\n_(Toggle with *${ctx.prefix}goodbye on / off*)_`,
			)
			return
		}

		let templateText = rawInput
		if (!templateText) {
			const quoted = await ctx.getQuotedMessage()
			if (quoted?.text) {
				templateText = quoted.text.trim()
			}
		}

		const current = await commandRepository.getGroupSettings(
			ctx.agentId,
			ctx.jid,
		)

		if (!templateText) {
			const meta = await ctx.getGroupMetadata()
			const activePreview = renderGroupAnnouncementTemplate(
				current.goodbyeTemplate,
				{
					mentionTags: `@${ctx.senderJid.split("@")[0] || "member"}`,
					groupName: meta?.subject || "Your Group",
					memberCount: meta?.participants?.length ?? 1,
					defaultText: `👋 Selamat tinggal @${ctx.senderJid.split("@")[0] || "member"}!`,
				},
			)
			await ctx.reply(
				`👋 *Group Goodbye Template*\n` +
					`• *Goodbye Status:* ${current.goodbyeEnabled ? "ENABLED (ON)" : "DISABLED (OFF)"}\n` +
					`• *Template Mode:* ${current.goodbyeTemplate ? "Custom" : "Default"}\n\n` +
					`📌 *Preview:*\n${activePreview}\n\n` +
					`💡 *Variables:* \`{user}\`, \`{group}\`, \`{count}\`\n` +
					`• Set: *${ctx.prefix}setgoodbye Bye {user}, semoga sukses selalu!*\n` +
					`• Reset: *${ctx.prefix}setgoodbye reset*`,
			)
			return
		}

		const bounded = templateText.slice(0, 1500)
		await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
			goodbyeTemplate: bounded,
		})

		const statusNote = current.goodbyeEnabled
			? "✅ Goodbye farewells are already *ON*."
			: `⚠️ Note: Goodbye messages are currently *OFF* — run *${ctx.prefix}goodbye on* to activate!`

		await ctx.reply(
			`✅ *Custom Goodbye Template Saved!*\n\n📝 *Template:*\n${bounded}\n\n${statusNote}`,
		)
	},
}

export default command
