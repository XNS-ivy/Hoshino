import type { CommandContext, ICommand } from "@customTypes/command"
import { agentRepository } from "@repositories/agent.repository"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["aichat", "fullthrottle"],
	category: "group",
	description:
		"Toggle Full-Throttle Hoshino AI auto-reply (mention/reply) and output length mode for this group",
	usage: [
		"aichat on",
		"aichat off",
		"aichat concise",
		"aichat normal",
		"aichat default",
		"aichat status",
	],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const sub = (args[0] || "status").toLowerCase()
		const agent = await agentRepository.findAgentById(ctx.agentId)
		const masterOn = Boolean(agent?.aiAutoReplyEnabled)

		if (sub === "on" || sub === "enable") {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				aiAutoReplyEnabled: true,
			})
			await commandRepository.syncGroupAiCommandOverrides(
				ctx.agentId,
				ctx.jid,
				masterOn,
			)
			const masterNotice = masterOn
				? "• Command `.ai` & `.hoshino` di grup ini otomatis dinonaktifkan sementara (state lama tersimpan)."
				: "⚠️ *Catatan:* Master switch Full-Throttle AI di level agent masih *OFF*. Pengaturan grup sudah tersimpan ON dan akan langsung aktif begitu agent dinyalakan."
			await ctx.reply(
				`🌸 *Full-Throttle Hoshino AI (Grup): ENABLED (ON)*\n` +
					`• Tag atau reply pesan bot untuk ngobrol bebas dengan Hoshino.\n` +
					`${masterNotice}`,
			)
			return
		}

		if (sub === "off" || sub === "disable") {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				aiAutoReplyEnabled: false,
			})
			const restored = await commandRepository.syncGroupAiCommandOverrides(
				ctx.agentId,
				ctx.jid,
				masterOn,
			)
			await ctx.reply(
				`🔕 *Full-Throttle Hoshino AI (Grup): DISABLED (OFF)*\n` +
					`${restored ? "• State command `.ai` & `.hoshino` sebelumnya sudah dikembalikan otomatis." : "• Mode manual aktif kembali."}`,
			)
			return
		}

		if (sub === "concise" || sub === "ringkas") {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				aiReplyMode: "concise",
			})
			await ctx.reply(
				"✂️ Mode output AI di grup ini diatur ke *CONCISE (Ringkas)*.",
			)
			return
		}

		if (sub === "normal" || sub === "detail" || sub === "detailed") {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				aiReplyMode: "normal",
			})
			await ctx.reply(
				"📝 Mode output AI di grup ini diatur ke *NORMAL (Lengkap)*.",
			)
			return
		}

		if (sub === "default" || sub === "inherit" || sub === "reset") {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				aiReplyMode: null,
			})
			await ctx.reply(
				`🔄 Mode output AI grup direset mengikuti default agent (*${agent?.aiReplyMode || "concise"}*).`,
			)
			return
		}

		const current = await commandRepository.getGroupSettings(
			ctx.agentId,
			ctx.jid,
		)
		const effectiveMode = current.aiReplyMode ?? agent?.aiReplyMode ?? "concise"
		const effectiveActive = Boolean(
			masterOn && current.botEnabled && current.aiAutoReplyEnabled,
		)
		await ctx.reply(
			`🌸 *Status Full-Throttle Hoshino AI*\n` +
				`• Master Agent: *${masterOn ? "ON" : "OFF"}*\n` +
				`• Grup Toggle: *${current.aiAutoReplyEnabled ? "ON" : "OFF"}*\n` +
				`• Efektif Aktif: *${effectiveActive ? "YA" : "TIDAK"}*\n` +
				`• Output Mode: *${effectiveMode.toUpperCase()}* (${current.aiReplyMode ? "override grup" : "ikut agent"})\n\n` +
				`💡 Usage: *${ctx.prefix}aichat <on|off|concise|normal|default>*`,
		)
	},
}

export default command
