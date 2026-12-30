import type { CommandContext, ICommand } from "@customTypes/command"
import { agentRepository } from "@repositories/agent.repository"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["aiagent"],
	category: "owner",
	description:
		"Configure agent-level Full-Throttle Hoshino AI master switch, DM mode, reply length, bubble splitting, and reaction stickers",
	usage: [
		"aiagent on",
		"aiagent off",
		"aiagent dm on|off",
		"aiagent mode concise|normal",
		"aiagent split on|off",
		"aiagent sticker on|off",
		"aiagent status",
	],
	access: "owner",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const sub = (args[0] || "status").toLowerCase()
		const val = (args[1] || "").toLowerCase()

		if (sub === "on" || sub === "enable") {
			await agentRepository.updateAgent(ctx.agentId, {
				aiAutoReplyEnabled: true,
			})
			const synced = await commandRepository.syncAgentAiCommandOverrides(
				ctx.agentId,
				true,
			)
			await ctx.reply(
				`🌸 *Agent Full-Throttle AI: ENABLED (ON)*\n` +
					`• Aktif di setiap grup yang toggle \`.aichat on\` berada di dalam agent ini.\n` +
					`• ${synced} grup tersinkronisasi (snapshot `.concat(
						"`.ai`/`.hoshino` tersimpan).",
					),
			)
			return
		}

		if (sub === "off" || sub === "disable") {
			await agentRepository.updateAgent(ctx.agentId, {
				aiAutoReplyEnabled: false,
			})
			const restored = await commandRepository.syncAgentAiCommandOverrides(
				ctx.agentId,
				false,
			)
			await ctx.reply(
				`🔕 *Agent Full-Throttle AI: DISABLED (OFF)*\n` +
					`• Semua grup dikembalikan ke state manual (${restored} snapshot dipulihkan).`,
			)
			return
		}

		if (sub === "dm" && (val === "on" || val === "off")) {
			const enabled = val === "on"
			await agentRepository.updateAgent(ctx.agentId, {
				aiAutoReplyDmEnabled: enabled,
			})
			await ctx.reply(
				`💬 Auto-reply Full-Throttle di *DM*: *${enabled ? "ON" : "OFF"}*`,
			)
			return
		}

		if (sub === "mode" && (val === "concise" || val === "normal")) {
			await agentRepository.updateAgent(ctx.agentId, {
				aiReplyMode: val,
			})
			await ctx.reply(
				`✂️ Default output mode agent diatur ke: *${val.toUpperCase()}*`,
			)
			return
		}

		if (sub === "split" && (val === "on" || val === "off")) {
			const enabled = val === "on"
			await agentRepository.updateAgent(ctx.agentId, {
				aiSplitMessagesEnabled: enabled,
			})
			await ctx.reply(
				`💬 Smart Bubble Split & typing delay: *${enabled ? "ON" : "OFF"}*`,
			)
			return
		}

		if (sub === "sticker" && (val === "on" || val === "off")) {
			const enabled = val === "on"
			await agentRepository.updateAgent(ctx.agentId, {
				aiReactionStickerEnabled: enabled,
			})
			await ctx.reply(
				`🎨 Stiker reaksi ekspresi Hoshino (passive mode): *${enabled ? "ON" : "OFF"}*`,
			)
			return
		}

		const agent = await agentRepository.findAgentById(ctx.agentId)
		await ctx.reply(
			`⚙️ *Agent Full-Throttle AI Settings*\n` +
				`• Master Switch: *${agent?.aiAutoReplyEnabled ? "ON" : "OFF"}*\n` +
				`• DM Auto-Reply: *${agent?.aiAutoReplyDmEnabled ? "ON" : "OFF"}*\n` +
				`• Default Mode: *${(agent?.aiReplyMode || "concise").toUpperCase()}*\n` +
				`• Split Bubbles + Delay: *${(agent?.aiSplitMessagesEnabled ?? true) ? "ON" : "OFF"}*\n` +
				`• Reaction Sticker: *${agent?.aiReactionStickerEnabled ? "ON" : "OFF"}*\n` +
				`• Soft Cooldown: *${agent?.aiCooldownSeconds ?? 4}s*\n` +
				`• Timezone: *${agent?.aiTimezone || "Asia/Jakarta"}*\n\n` +
				`💡 Usage: *${ctx.prefix}aiagent <on|off|dm|mode|split|sticker|status>*`,
		)
	},
}

export default command
