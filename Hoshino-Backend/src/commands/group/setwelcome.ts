import type { CommandContext, ICommand } from "@customTypes/command"
import { renderGroupAnnouncementTemplate } from "@modules/baileys/handlers/group.handler"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["setwelcome"],
	category: "group",
	description:
		"Customize or reset the group welcome greeting template ({user}, {group}, {count})",
	usage: [
		"setwelcome Halo {user}! Selamat datang di {group} (total {count} member).",
		"setwelcome reset",
		"setwelcome",
	],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const rawInput = args.join(" ").trim()
		const lower = rawInput.toLowerCase()

		if (lower === "reset" || lower === "clear" || lower === "default") {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				welcomeTemplate: null,
			})
			await ctx.reply(
				`🔄 Custom welcome template cleared. Group will use the default welcome greeting.\n_(Toggle with *${ctx.prefix}welcome on / off*)_`,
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
				current.welcomeTemplate,
				{
					mentionTags: `@${ctx.senderJid.split("@")[0] || "member"}`,
					groupName: meta?.subject || "Your Group",
					memberCount: meta?.participants?.length ?? 1,
					defaultText: `👋 Selamat datang @${ctx.senderJid.split("@")[0] || "member"} di grup *${meta?.subject || "kami"}*!`,
				},
			)
			await ctx.reply(
				`👋 *Group Welcome Template*\n` +
					`• *Welcome Status:* ${current.welcomeEnabled ? "ENABLED (ON)" : "DISABLED (OFF)"}\n` +
					`• *Template Mode:* ${current.welcomeTemplate ? "Custom" : "Default"}\n\n` +
					`📌 *Preview:*\n${activePreview}\n\n` +
					`💡 *Variables:* \`{user}\`, \`{group}\`, \`{count}\`\n` +
					`• Set: *${ctx.prefix}setwelcome Halo {user}, welcome to {group}!*\n` +
					`• Reset: *${ctx.prefix}setwelcome reset*`,
			)
			return
		}

		const bounded = templateText.slice(0, 1500)
		await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
			welcomeTemplate: bounded,
		})

		const statusNote = current.welcomeEnabled
			? "✅ Welcome greetings are already *ON*."
			: `⚠️ Note: Welcome greetings are currently *OFF* — run *${ctx.prefix}welcome on* to activate!`

		await ctx.reply(
			`✅ *Custom Welcome Template Saved!*\n\n📝 *Template:*\n${bounded}\n\n${statusNote}`,
		)
	},
}

export default command
