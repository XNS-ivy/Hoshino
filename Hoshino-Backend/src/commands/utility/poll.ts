import type { CommandContext, ICommand } from "@customTypes/command"
import { messageStore } from "@modules/baileys/socket"
import {
	cacheAndPersistInteractiveMessage,
	parsePollInput,
	storeCachedMessage,
} from "@modules/baileys/utils/interactiveMessages"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["poll", "polling", "vote"],
	category: "utility",
	description:
		"Create a native interactive WhatsApp Poll (single or multi-choice)",
	usage: [
		"poll Makan siang apa? | Ramen | Bakso | Nasi Goreng",
		"poll --multi Pilih game | Blue Archive | Valorant | Minecraft",
	],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const rawInput = args.join(" ").trim()
		const parsed = parsePollInput(rawInput)

		if (!parsed) {
			await ctx.reply(
				`📊 *Native WhatsApp Poll*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}${ctx.commandName} <Question> | <Option 1> | <Option 2> ...*\n` +
					`• Add *--multi* to allow selecting multiple options.\n\n` +
					`📌 *Examples:*\n` +
					`• *${ctx.prefix}poll Raid berikutnya pakai siapa? | Hoshino | Mika | Shiroko*\n` +
					`• *${ctx.prefix}poll --multi Jadwal mabar | Jumat | Sabtu | Minggu*\n` +
					`_(Min 2 options, max 12 options; check live votes with *${ctx.prefix}pollresult*)_`,
			)
			return
		}

		try {
			const groupMeta = ctx.isGroup ? await ctx.getGroupMetadata() : null
			const sent = await ctx.sock.sendMessage(
				ctx.jid,
				{
					poll: {
						name: parsed.name,
						values: parsed.values,
						selectableCount: parsed.selectableCount,
						toAnnouncementGroup: Boolean(groupMeta?.isCommunityAnnounce),
					},
				},
				{ quoted: ctx.rawMsg },
			)

			if (sent?.key?.id) {
				storeCachedMessage(messageStore, ctx.jid, sent)
				await cacheAndPersistInteractiveMessage(ctx.agentId, ctx.sock, sent)
			}
		} catch (error) {
			logger.error("/commands/utility/poll.ts", `Failed sending poll: ${error}`)
			await ctx.reply(`❌ Failed creating poll: ${error}`)
		}
	},
}

export default command
