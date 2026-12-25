import type { CommandContext, ICommand } from "@customTypes/command"
import { sendCommandMenu } from "@modules/baileys/utils/commandMenuPanel"
import { gachaRepository } from "@repositories/gacha.repository"
import { logger } from "@utils/logger"
import { resolveCanonicalSensei } from "./upgrade"

const command: ICommand = {
	name: ["daily"],
	category: "bluearchive",
	description:
		"Claim Arona's daily Sensei work bonus (+1,200 Pyroxenes, +250,000 Credits, Activity Reports, and Raid/Bounty ticket refresh)",
	usage: ["daily"],
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		try {
			const { canonicalJid: senseiJid } = await resolveCanonicalSensei(ctx)
			const res = await gachaRepository.claimDaily(ctx.agentId, senseiJid)
			const p = ctx.prefix

			if (res.success) {
				const body =
					`💎 *ARONA DAILY WORK BONUS CLAIMED!*\n\n` +
					`🎁 *Reward:* +1,200 Pyroxenes (Free 10-Pull!), +250,000 Credits & Activity Reports\n` +
					`💼 *Current Balance:* ${res.pyroxenes.toLocaleString("en-US")} Pyroxenes 💎 | ${(res.credits ?? 0).toLocaleString("en-US")} Credits 🪙\n\n` +
					`💡 *Tip:* Use *${p}gacha 10* to recruit students or *${p}mystudent* to check your collection!`

				await sendCommandMenu(ctx, {
					flowKey: "daily",
					legacyContent: body,
					interactivePayload: {
						interactive: {
							header: {
								title: "💎 Daily Bonus Claimed",
								subtitle: "Arona's Sensei Work Reward",
							},
							body,
							footer: `Balance: ${res.pyroxenes.toLocaleString("en-US")} Pyroxenes`,
							nativeFlow: {
								buttons: [
									{
										type: "quick_reply",
										id: `${p}gacha 10`,
										text: "🎲 Pull 10x",
									},
									{
										type: "quick_reply",
										id: `${p}mystudent`,
										text: "📚 My Students",
									},
									{
										type: "quick_reply",
										id: `${p}raid`,
										text: "⚔️ Raid",
									},
								],
							},
						},
					},
				})
			} else {
				const body =
					`⏳ *Daily Pyroxenes Already Claimed!*\n\n` +
					`Sensei, Arona is still preparing tomorrow's work reward.\n` +
					`⏱️ *Reset In:* ${res.remainingHours} hour(s) ${res.remainingMinutes} minute(s) _(Daily reset at 06:00 WIB)_\n` +
					`💎 *Current Balance:* ${res.pyroxenes.toLocaleString("en-US")} Pyroxenes`

				await sendCommandMenu(ctx, {
					flowKey: "daily",
					legacyContent: body,
					interactivePayload: {
						interactive: {
							header: {
								title: "⏳ Already Claimed Today",
								subtitle: `Reset in ${res.remainingHours}h ${res.remainingMinutes}m`,
							},
							body,
							footer: "Daily reset at 06:00 WIB",
							nativeFlow: {
								buttons: [
									{
										type: "quick_reply",
										id: `${p}mystudent`,
										text: "📚 My Students",
									},
									{
										type: "quick_reply",
										id: `${p}raid`,
										text: "⚔️ Raid",
									},
									{
										type: "quick_reply",
										id: `${p}squad`,
										text: "🛡️ My Squad",
									},
								],
							},
						},
					},
				})
			}
		} catch (error) {
			logger.error("/commands/bluearchive/daily.ts", `Daily error: ${error}`)
			await ctx.reply("⚠️ An error occurred while claiming daily rewards.")
		}
	},
}

export default command
