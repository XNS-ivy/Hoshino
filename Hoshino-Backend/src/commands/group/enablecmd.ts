import type { CommandContext, ICommand } from "@customTypes/command"
import { commandRepository } from "@repositories/command.repository"
import { commandLoader } from "@services/commandLoader"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["enablecmd", "gencmd"],
	category: "group",
	description: "Enable one or more command features in this group",
	usage: [
		"enablecmd nsfw",
		"enablecmd nsfw sticker brat",
		"gencmd nsfw, sticker",
	],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		logger.info(
			"/commands/group/enablecmd.ts",
			`[CMD-EXEC] Executing enablecmd command for ${ctx.senderJid} in ${ctx.jid}`,
		)
		const targetTokens = Array.from(
			new Set(
				args
					.flatMap((token) => token.split(","))
					.map((token) => token.trim().toLowerCase())
					.filter(Boolean),
			),
		)
		if (targetTokens.length === 0) {
			await ctx.reply(
				`❌ Usage format: *${ctx.prefix}${ctx.commandName} <command_name ...>*\nExample: *${ctx.prefix}enablecmd nsfw sticker*`,
			)
			return
		}

		const allCommands = commandLoader.getAllCommands()
		const seenPrimary = new Set<string>()
		const enabled: string[] = []
		const notFound: string[] = []

		for (const targetCmd of targetTokens) {
			const found = allCommands.find((c) => {
				const names = Array.isArray(c.name) ? c.name : [c.name]
				return names.map((n: string) => n.toLowerCase()).includes(targetCmd)
			})

			if (!found) {
				notFound.push(targetCmd)
				continue
			}

			const primaryName = (
				(Array.isArray(found.name) ? found.name[0] : found.name) || targetCmd
			).toLowerCase()

			if (seenPrimary.has(primaryName)) {
				continue
			}
			seenPrimary.add(primaryName)

			const allAliases = (
				Array.isArray(found.name) ? found.name : [found.name]
			).map((n: string) => n.toLowerCase())

			// Clean up any stale alias overrides
			await commandRepository.resetGroupCommandStatus(
				ctx.agentId,
				ctx.jid,
				allAliases,
			)

			await commandRepository.setGroupCommandStatus(
				ctx.agentId,
				ctx.jid,
				primaryName,
				"enabled",
			)

			enabled.push(primaryName)
		}

		const lines: string[] = []
		if (enabled.length > 0) {
			lines.push(
				`✅ *Enabled in this group:* ${enabled.map((name) => `*"${name}"*`).join(", ")}`,
			)
		}
		if (notFound.length > 0) {
			lines.push(`❌ Not found: ${notFound.map((name) => `"${name}"`).join(", ")}`)
		}

		await ctx.reply(lines.join("\n") || "⚠️ No commands were enabled.")
	},
}

export default command
