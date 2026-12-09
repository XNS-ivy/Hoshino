import type { CommandContext, ICommand } from "@customTypes/command"
import { messageStore } from "@modules/baileys/socket"
import {
	cacheAndPersistInteractiveMessage,
	parseEventDateTime,
	storeCachedMessage,
} from "@modules/baileys/utils/interactiveMessages"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["event", "acara", "jadwal"],
	category: "utility",
	description:
		"Create a native WhatsApp Event card with start/end time and optional call link",
	usage: [
		"event Raid Kurokage | 20:00",
		"event Guild Meeting | besok 19:30 | +2h | Weekly sync",
		"event Mabar Discord | 2026-12-05 20:00 | 2026-12-05 22:00 | Ranked push --call=video",
	],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		let raw = args.join(" ").trim()
		let callMode: "audio" | "video" | undefined

		const callMatch = raw.match(/(?:^|\s)--call=(audio|video)(?=\s|$)/i)
		if (callMatch?.[1]) {
			callMode = callMatch[1].toLowerCase() as "audio" | "video"
			raw = raw.replace(/(?:^|\s)--call=(audio|video)(?=\s|$)/gi, " ").trim()
		}

		const parts = raw
			.split("|")
			.map((s) => s.trim())
			.filter(Boolean)

		if (parts.length < 2) {
			await ctx.reply(
				`📅 *Native WhatsApp Event*\n\n` +
					`💡 *Format:*\n` +
					`• *${ctx.prefix}${ctx.commandName} <Event Name> | <Start Time> [| <End Time>] [| <Description>]*\n\n` +
					`🕒 *Supported Time Formats:*\n` +
					`• Relative: \`+30m\`, \`+2h\`, \`+1d\`\n` +
					`• Today/Tomorrow: \`20:00\`, \`besok 19:30\`, \`tomorrow 20:00\`\n` +
					`• Date+Time: \`2026-12-05 20:00\`, \`05/12/2026 20:00\`\n` +
					`• Optional flag: \`--call=audio\` or \`--call=video\`\n\n` +
					`_(Check RSVPs later via *${ctx.prefix}eventresult*)_`,
			)
			return
		}

		const name = parts[0] || "Event"
		const startRaw = parts[1] || ""
		const startDate = parseEventDateTime(startRaw)

		if (!startDate) {
			await ctx.reply(
				`❌ Invalid start date/time *"${startRaw}"*.\nTry \`20:00\`, \`besok 19:30\`, \`+2h\`, or \`2026-12-05 20:00\`.`,
			)
			return
		}

		let endDate: Date | undefined
		let description: string | undefined

		if (parts[2]) {
			const maybeEnd = parseEventDateTime(parts[2], startDate)
			if (maybeEnd && maybeEnd.getTime() > startDate.getTime()) {
				endDate = maybeEnd
				description = parts.slice(3).join(" | ").trim() || undefined
			} else {
				description = parts.slice(2).join(" | ").trim() || undefined
			}
		}

		try {
			const sent = await ctx.sock.sendMessage(
				ctx.jid,
				{
					event: {
						name,
						startDate,
						...(endDate ? { endDate } : {}),
						...(description ? { description } : {}),
						...(callMode ? { call: callMode, isScheduleCall: true } : {}),
					},
				},
				{ quoted: ctx.rawMsg },
			)

			if (sent?.key?.id) {
				storeCachedMessage(messageStore, ctx.jid, sent)
				await cacheAndPersistInteractiveMessage(ctx.agentId, ctx.sock, sent)
			}
		} catch (error) {
			logger.error(
				"/commands/utility/event.ts",
				`Failed sending event: ${error}`,
			)
			await ctx.reply(`❌ Failed creating event: ${error}`)
		}
	},
}

export default command
