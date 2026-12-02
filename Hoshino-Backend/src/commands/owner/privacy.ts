import type { CommandContext, ICommand } from "@customTypes/command"
import {
	executePrivacyOrAutomationUpdate,
	formatPrivacySummaryCard,
} from "@modules/baileys/utils/socketAutomations"
import { agentRepository } from "@repositories/agent.repository"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["privacy", "privasi", "waprivacy"],
	category: "owner",
	description:
		"Inspect or configure WhatsApp account privacy settings and bot socket automations (Anti-Call, Auto-Read, Auto-Status)",
	usage: [
		"privacy",
		"privacy lastseen contacts",
		"privacy online match_last_seen",
		"privacy pp contacts",
		"privacy status contacts",
		"privacy readreceipts none",
		"privacy groups contacts",
		"privacy call known",
		"privacy disappearing 24h",
		"privacy anticall on",
		"privacy anticallban on",
		"privacy autoread on",
		"privacy typing on",
		"privacy readstatus on",
		"privacy reactstatus ❤️",
	],
	access: "owner",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		if (args.length === 0) {
			try {
				const [waPrivacy, blocklist, agentSettings] = await Promise.all([
					ctx.sock.fetchPrivacySettings(true).catch(() => ({})),
					ctx.sock.fetchBlocklist().catch(() => []),
					agentRepository.findAgentByIdCached(ctx.agentId).catch(() => null),
				])

				const card = formatPrivacySummaryCard({
					waPrivacy: waPrivacy as Record<string, string>,
					blockedCount: blocklist.filter(Boolean).length,
					agentSettings,
				})

				await ctx.reply(
					`${card}\n\n💡 *Examples:*\n• *${ctx.prefix}privacy anticall on*\n• *${ctx.prefix}privacy reactstatus ❤️*\n• *${ctx.prefix}privacy lastseen contacts*`,
				)
			} catch (error) {
				logger.error(
					"/commands/owner/privacy.ts",
					`Failed fetching privacy summary: ${error}`,
				)
				await ctx.reply(`❌ Failed fetching privacy settings: ${error}`)
			}
			return
		}

		const setting = args[0] || ""
		const value = args.slice(1).join(" ").trim()
		if (!value) {
			await ctx.reply(
				`❌ Provide a value for *${setting}*.\nExample: *${ctx.prefix}privacy anticall on* or *${ctx.prefix}privacy lastseen contacts*`,
			)
			return
		}

		try {
			const res = await executePrivacyOrAutomationUpdate(
				ctx.sock,
				setting,
				value,
			)
			if (res.kind === "automation") {
				await agentRepository.updateAgent(
					ctx.agentId,
					res.patch as Parameters<typeof agentRepository.updateAgent>[1],
				)
			}
			await ctx.reply(res.message)
		} catch (error) {
			const msg = error instanceof Error ? error.message : String(error)
			await ctx.reply(`❌ ${msg}`)
		}
	},
}

export default command
