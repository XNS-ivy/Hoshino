import type { CommandContext, ICommand } from "@customTypes/command"
import { sendCommandMenu } from "@modules/baileys/utils/commandMenuPanel"
import { commandRepository } from "@repositories/command.repository"
import { gachaRepository } from "@repositories/gacha.repository"
import { getTodayBirthdaySnapshot } from "@services/birthdayClaimService"
import { generateBirthdayBanner } from "@utils/birthdayBanner"
import {
	formatBirthdayDateLabel,
	formatStudentNameList,
	getUpcomingBirthdays,
} from "@utils/birthdayHelper"
import { logger } from "@utils/logger"
import { getSchaleStudents } from "@utils/schaledb"

const command: ICommand = {
	name: ["birthdays", "upcomingbday", "cekultah", "bdaylist"],
	category: "bluearchive",
	description:
		"Show today's celebrating Blue Archive student(s) and upcoming student birthdays",
	usage: ["birthdays", "birthdays 14", "birthdays 30"],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		try {
			const requestedDays = Number.parseInt(args[0] || "", 10)
			const daysAhead =
				Number.isFinite(requestedDays) && requestedDays > 0
					? Math.min(365, requestedDays)
					: 7

			const [snapshot, students, baSettings, groupSettings] = await Promise.all(
				[
					getTodayBirthdaySnapshot(ctx.agentId),
					getSchaleStudents(),
					gachaRepository.getBlueArchiveSettings(ctx.agentId),
					ctx.isGroup
						? commandRepository.getGroupSettings(ctx.agentId, ctx.jid)
						: Promise.resolve(null),
				],
			)

			const reward = baSettings.birthdayRewardPyroxenes ?? 600
			const upcoming = getUpcomingBirthdays(
				students,
				snapshot.year,
				snapshot.month,
				snapshot.day,
				daysAhead,
				12,
			)

			const lines: string[] = [
				`🎂 *BLUE ARCHIVE STUDENT BIRTHDAYS*`,
				`📅 Today: *${formatBirthdayDateLabel(snapshot.month, snapshot.day)}* (${snapshot.timeZone})`,
				"",
			]

			if (snapshot.characters.length > 0) {
				const names = formatStudentNameList(snapshot.characters)
				lines.push(`🎉 *Celebrating Today:* *${names}*`)
				for (const c of snapshot.characters) {
					lines.push(`  • *${c.fullName}* — ${c.school}`)
				}
				lines.push(
					`💎 *Gift:* +${reward.toLocaleString("en-US")} Pyroxenes per owned student (1×/day)`,
				)
				if (groupSettings?.birthdayAnnounceEnabled) {
					lines.push(
						`👉 Claim via *${ctx.prefix}birthdayclaim ${snapshot.characters.length > 1 ? "all" : snapshot.characters[0]?.displayName.toLowerCase()}* or wish them happy birthday!`,
					)
				}
			} else {
				lines.push(`📅 *Celebrating Today:* None`)
			}

			lines.push("", `🔜 *Upcoming Birthdays (Next ${daysAhead} Days):*`)
			if (upcoming.length === 0) {
				lines.push(`  • No student birthdays in the next ${daysAhead} days.`)
			} else {
				for (const entry of upcoming) {
					const when =
						entry.daysUntil === 1 ? "Tomorrow" : `in ${entry.daysUntil}d`
					const names = formatStudentNameList(entry.characters)
					const multiBadge =
						entry.characters.length > 1
							? ` _(${entry.characters.length} students!)_`
							: ""
					lines.push(
						`  • *${entry.dateLabel}* (${when}): *${names}*${multiBadge}`,
					)
				}
			}

			const body = lines.join("\n")

			// Generate a live Sharp banner if someone has a birthday today
			const bannerBuffer =
				snapshot.characters.length > 0
					? await generateBirthdayBanner({
							characters: snapshot.characters,
							rewardPyroxenes: reward,
						})
					: null

			const canShowClaimBtn =
				Boolean(groupSettings?.birthdayAnnounceEnabled) &&
				snapshot.characters.length > 0

			if (canShowClaimBtn) {
				const claimId =
					snapshot.characters.length > 1
						? `${ctx.prefix}birthdayclaim all`
						: `${ctx.prefix}birthdayclaim ${snapshot.characters[0]!.characterKey}`
				const claimLabel =
					snapshot.characters.length > 1
						? `🎂 Wish All (${snapshot.characters.length})!`
						: `🎂 Wish ${snapshot.characters[0]!.displayName}`

				await sendCommandMenu(ctx, {
					flowKey: "birthdays",
					trackPanel: false,
					legacyContent: bannerBuffer
						? { image: bannerBuffer, caption: body }
						: body,
					interactivePayload: {
						interactive: {
							header: {
								title: `🎂 Today: ${formatStudentNameList(snapshot.characters)}`,
								subtitle: `${formatBirthdayDateLabel(snapshot.month, snapshot.day)} · Upcoming Birthdays`,
								...(bannerBuffer ? { image: bannerBuffer } : {}),
							},
							body,
							footer: `Try ${ctx.prefix}birthdays 30 for a full month`,
							nativeFlow: {
								buttons: [
									{
										type: "quick_reply",
										id: claimId,
										text: claimLabel,
									},
									{
										type: "quick_reply",
										id: `${ctx.prefix}birthdays 30`,
										text: "📆 Next 30 Days",
									},
								],
							},
						},
					},
				})
				return
			}

			if (bannerBuffer) {
				await ctx.reply({ image: bannerBuffer, caption: body })
			} else {
				await ctx.reply(body)
			}
		} catch (error) {
			logger.error(
				"/commands/bluearchive/birthdays.ts",
				`Birthdays lookup failed: ${error}`,
			)
			await ctx.reply("⚠️ Failed to load student birthday schedule.")
		}
	},
}

export default command
