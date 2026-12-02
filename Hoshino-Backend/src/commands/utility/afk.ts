import type { CommandContext, ICommand } from "@customTypes/command"
import { commandRepository } from "@repositories/command.repository"
import { productivityRepository } from "@repositories/productivity.repository"
import {
	extractSenderIdentities,
	resolveUserIdentities,
} from "@services/contextBuilder"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["afk", "away"],
	category: "utility",
	description:
		"Set persistent AFK (Away From Keyboard) mode with optional reason",
	usage: ["afk", "afk sleeping", "afk lagi ngerjain tugas"],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const reason = args.join(" ").trim() || null
		try {
			const baseIds = extractSenderIdentities(
				ctx.sock,
				ctx.rawMsg,
			).senderIdentities
			const identities = await resolveUserIdentities(ctx.sock, [
				ctx.senderJid,
				...baseIds,
			])
			await productivityRepository.setAfk(ctx.agentId, identities, reason)

			const cleanSender = commandRepository.normalizeJid(ctx.senderJid)
			const tagDigits = cleanSender.split("@")[0] || "user"
			const reasonLine = reason ? `\n💬 *Reason:* ${reason}` : ""

			await ctx.reply({
				text: `💤 @${tagDigits} is now *AFK*.${reasonLine}\n\n_(Your AFK status will clear automatically when you send a message again.)_`,
				...(cleanSender ? { mentions: [cleanSender] } : {}),
			})
		} catch (err) {
			logger.error(
				"/commands/utility/afk.ts",
				`[${ctx.agentId}] Failed setting AFK status: ${err}`,
				err,
			)
			await ctx.reply("❌ Failed activating AFK mode.")
		}
	},
}

export default command
