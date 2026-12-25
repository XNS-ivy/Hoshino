import type { CommandContext, ICommand } from "@customTypes/command"
import { resolveInteractiveTarget } from "@modules/baileys/utils/interactiveMessages"
import { logger } from "@utils/logger"

const MAX_POLL_OPTION_LENGTH = 100

/**
 * Validates and normalizes the new option text for `.polladd`.
 */
export function parsePollAddOptionInput(rawText: string): string | null {
	const cleaned = rawText.trim().replace(/\s+/g, " ")
	if (!cleaned) return null
	return cleaned.slice(0, MAX_POLL_OPTION_LENGTH)
}

const command: ICommand = {
	name: ["polladd", "addoption"],
	category: "utility",
	description:
		"Add a new option to an existing WhatsApp Poll (reply to the poll or targets the latest poll in chat)",
	usage: ["polladd <New Option> (replying to poll)"],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const optionName = parsePollAddOptionInput(args.join(" "))
		if (!optionName) {
			await ctx.reply(
				`📊 *Add Option to Existing Poll*\n\n` +
					`💡 *Usage:* Reply to a poll and send:\n` +
					`• *${ctx.prefix}${ctx.commandName} <New Option>*\n\n` +
					`📌 *Example:* *${ctx.prefix}polladd Minggu malam*`,
			)
			return
		}

		const target = await resolveInteractiveTarget(ctx, "poll")
		const quoted = await ctx.getQuotedMessage()
		const meId = ctx.sock.authState?.creds?.me?.id || ctx.sock.user?.id || ""
		const meBare = meId.split(":")[0]?.split("@")[0] || ""
		const creatorBare = target?.creatorJid
			? target.creatorJid.split(":")[0]?.split("@")[0] || ""
			: ""

		const pollKey = quoted?.key?.id
			? quoted.key
			: target?.messageId
				? {
						remoteJid: ctx.jid,
						id: target.messageId,
						fromMe: Boolean(meBare && creatorBare && meBare === creatorBare),
						participant: ctx.isGroup ? target.creatorJid : undefined,
					}
				: null

		if (!pollKey?.id) {
			await ctx.reply(
				`📭 No target poll found.\nReply directly to a WhatsApp Poll message or create one first with *${ctx.prefix}poll Question | Opt 1 | Opt 2*.`,
			)
			return
		}

		const messageSecret =
			target?.messageJson?.messageContextInfo?.messageSecret || undefined

		try {
			await ctx.sock.sendMessage(
				ctx.jid,
				{
					addPollOption: {
						key: pollKey,
						optionName,
						messageSecret,
					},
				},
				{ quoted: ctx.rawMsg },
			)
			await ctx.reply(`✅ Added option *"${optionName}"* to the poll.`)
		} catch (error) {
			logger.warn(
				"/commands/utility/polladd.ts",
				`Failed adding poll option in ${ctx.jid}: ${error}`,
			)
			await ctx.reply(
				`⚠️ Failed to add option to the poll. Make sure the poll supports adding options and its encryption key is stored.`,
			)
		}
	},
}

export default command
