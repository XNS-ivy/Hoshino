import type { CommandContext, ICommand } from "@customTypes/command"
import { commandRepository } from "@repositories/command.repository"
import {
	claimBirthdayCharacters,
	formatBirthdayClaimReply,
	getTodayBirthdaySnapshot,
} from "@services/birthdayClaimService"
import {
	formatStudentNameList,
	resolveBirthdayClaimTargets,
} from "@utils/birthdayHelper"
import { logger } from "@utils/logger"
import { resolveCanonicalSensei } from "./upgrade"

const command: ICommand = {
	name: ["birthdayclaim", "bdayclaim", "hbclaim"],
	category: "bluearchive",
	description:
		"Claim today's Student Birthday Pyroxene gift (1× per owned birthday student per day; accepts student name or 'all')",
	usage: ["birthdayclaim", "birthdayclaim all", "birthdayclaim hoshino"],
	inGroup: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		try {
			const groupSettings = await commandRepository.getGroupSettings(
				ctx.agentId,
				ctx.jid,
			)
			if (!groupSettings.birthdayAnnounceEnabled) {
				await ctx.reply(
					`🔕 *Student Birthday Announcements* are not enabled in this group.\nAsk a group admin to run *${ctx.prefix}birthday on* first!`,
				)
				return
			}

			const snapshot = await getTodayBirthdaySnapshot(ctx.agentId)
			if (snapshot.characters.length === 0) {
				await ctx.reply(
					`📅 No Blue Archive student has a birthday today.\nCheck upcoming dates with *${ctx.prefix}birthdays*!`,
				)
				return
			}

			const rawQuery = args.join(" ").trim()
			const targets = resolveBirthdayClaimTargets(rawQuery, snapshot.characters)

			if (targets.length === 0) {
				const names = formatStudentNameList(snapshot.characters)
				await ctx.reply(
					`❓ Today's birthday student(s): *${names}*.\nUse *${ctx.prefix}birthdayclaim all* or *${ctx.prefix}birthdayclaim ${snapshot.characters[0]?.displayName.toLowerCase()}*!`,
				)
				return
			}

			const { canonicalJid: senseiJid } = await resolveCanonicalSensei(ctx)
			const claimSource = ctx.interactiveResponse ? "button" : "command"
			const result = await claimBirthdayCharacters({
				agentId: ctx.agentId,
				senseiJid,
				groupJid: ctx.jid,
				dayKey: snapshot.dayKey,
				characters: targets,
				claimSource,
			})

			const replyText = formatBirthdayClaimReply(result, ctx.prefix)
			await ctx.reply(replyText || "🎂 Birthday claim processed.")
		} catch (error) {
			logger.error(
				"/commands/bluearchive/birthdayclaim.ts",
				`Birthday claim failed: ${error}`,
			)
			await ctx.reply(
				"⚠️ An error occurred while claiming the birthday Pyroxene gift.",
			)
		}
	},
}

export default command
