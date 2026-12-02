import type { CommandContext, ICommand } from "@customTypes/command"
import { setCachedGroupMetadata } from "@services/contextBuilder"

const DURATION_MAP: Record<string, { seconds: number; label: string }> = {
	off: { seconds: 0, label: "Off (Disabled)" },
	disable: { seconds: 0, label: "Off (Disabled)" },
	"0": { seconds: 0, label: "Off (Disabled)" },
	"24h": { seconds: 86400, label: "24 Hours" },
	"1d": { seconds: 86400, label: "24 Hours" },
	"24": { seconds: 86400, label: "24 Hours" },
	"86400": { seconds: 86400, label: "24 Hours" },
	"7d": { seconds: 604800, label: "7 Days" },
	"7": { seconds: 604800, label: "7 Days" },
	"604800": { seconds: 604800, label: "7 Days" },
	"90d": { seconds: 7776000, label: "90 Days" },
	"90": { seconds: 7776000, label: "90 Days" },
	"7776000": { seconds: 7776000, label: "90 Days" },
}

function formatDurationLabel(seconds?: number): string {
	if (!seconds || seconds <= 0) return "Off (Disabled)"
	if (seconds === 86400) return "24 Hours"
	if (seconds === 604800) return "7 Days"
	if (seconds === 7776000) return "90 Days"
	return `${seconds} seconds`
}

const command: ICommand = {
	name: ["ephemeral", "disappearing"],
	category: "group",
	description: "Check or set WhatsApp disappearing messages timer in group",
	usage: [
		"ephemeral",
		"ephemeral off",
		"ephemeral 24h",
		"ephemeral 7d",
		"ephemeral 90d",
	],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const rawOption = (args[0] || "").toLowerCase()

		if (!rawOption || rawOption === "status" || rawOption === "info") {
			const meta = await ctx.sock.groupMetadata(ctx.jid).catch(() => null)
			if (meta) {
				setCachedGroupMetadata(ctx.jid, meta, ctx.sock)
			}
			const currentDuration = meta?.ephemeralDuration

			await ctx.reply(
				`⏳ *Disappearing Messages Timer*\n• *Current:* ${formatDurationLabel(currentDuration)}\n\n💡 *Usage:*\n• *${ctx.prefix}ephemeral off*\n• *${ctx.prefix}ephemeral 24h*\n• *${ctx.prefix}ephemeral 7d*\n• *${ctx.prefix}ephemeral 90d*`,
			)
			return
		}

		const target = DURATION_MAP[rawOption]
		if (!target) {
			await ctx.reply(
				`❌ Invalid duration *"${rawOption}"*.\nSupported options: \`off\`, \`24h\`, \`7d\`, \`90d\``,
			)
			return
		}

		try {
			await ctx.sock.groupToggleEphemeral(ctx.jid, target.seconds)
			await ctx.reply(
				`⏳ *Disappearing Messages Updated*\n✅ Timer set to: *${target.label}*`,
			)
		} catch (error) {
			await ctx.reply(
				`❌ Failed updating disappearing messages timer: ${error}`,
			)
		}
	},
}

export default command
