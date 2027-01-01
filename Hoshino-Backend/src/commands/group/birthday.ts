import type { CommandContext, ICommand } from "@customTypes/command"
import { commandRepository } from "@repositories/command.repository"
import { gachaRepository } from "@repositories/gacha.repository"
import { getTodayBirthdaySnapshot } from "@services/birthdayClaimService"
import {
	BIRTHDAY_ANNOUNCEMENT_HOURS,
	formatBirthdayDateLabel,
	formatStudentNameList,
	getUpcomingBirthdays,
} from "@utils/birthdayHelper"
import { getSchaleStudents } from "@utils/schaledb"

const command: ICommand = {
	name: ["birthday", "bday", "ultah", "birthdayannounce"],
	category: "group",
	description:
		"Toggle or check daily Student Birthday announcements (06:00, 12:00, 18:00) in this group",
	usage: ["birthday on", "birthday off", "birthday"],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const action = (args[0] || "").toLowerCase()

		if (
			action === "on" ||
			action === "enable" ||
			action === "1" ||
			action === "true"
		) {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				birthdayAnnounceEnabled: true,
			})
			const baSettings = await gachaRepository.getBlueArchiveSettings(
				ctx.agentId,
			)
			const reward = baSettings.birthdayRewardPyroxenes ?? 600
			await ctx.reply(
				`🎂 *Student Birthday Announcements: ENABLED (ON)*\n` +
					`✅ Hoshino will announce student birthdays at *${BIRTHDAY_ANNOUNCEMENT_HOURS.map((h) => `${String(h).padStart(2, "0")}:00`).join(", ")}*.\n` +
					`💎 Owned students grant *+${reward.toLocaleString("en-US")} Pyroxenes* per student (claimable *1×/day* via button, *${ctx.prefix}birthdayclaim*, or birthday wish message!).`,
			)
			return
		}

		if (
			action === "off" ||
			action === "disable" ||
			action === "0" ||
			action === "false"
		) {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				birthdayAnnounceEnabled: false,
			})
			await ctx.reply(
				"🔕 *Student Birthday Announcements: DISABLED (OFF)*\n🚫 Daily birthday announcements and passive wish rewards are now turned off for this group.",
			)
			return
		}

		const [current, snapshot, students, baSettings] = await Promise.all([
			commandRepository.getGroupSettings(ctx.agentId, ctx.jid),
			getTodayBirthdaySnapshot(ctx.agentId),
			getSchaleStudents(),
			gachaRepository.getBlueArchiveSettings(ctx.agentId),
		])

		const upcoming = getUpcomingBirthdays(
			students,
			snapshot.year,
			snapshot.month,
			snapshot.day,
			14,
			3,
		)

		const todayLine =
			snapshot.characters.length > 0
				? `🎉 *Today (${formatBirthdayDateLabel(snapshot.month, snapshot.day)}):* ${formatStudentNameList(snapshot.characters)}`
				: `📅 *Today (${formatBirthdayDateLabel(snapshot.month, snapshot.day)}):* No student birthdays`

		const nextLine = upcoming[0]
			? `🔜 *Next:* ${formatStudentNameList(upcoming[0].characters)} (${upcoming[0].dateLabel}${upcoming[0].daysUntil === 1 ? " · Tomorrow" : ` · in ${upcoming[0].daysUntil}d`})`
			: ""

		await ctx.reply(
			`📌 *Student Birthday Announcements:* *${current.birthdayAnnounceEnabled ? "ENABLED (ON)" : "DISABLED (OFF)"}*\n` +
				`⏰ *Slots:* ${BIRTHDAY_ANNOUNCEMENT_HOURS.map((h) => `${String(h).padStart(2, "0")}:00`).join(", ")} (${snapshot.timeZone})\n` +
				`💎 *Reward:* +${(baSettings.birthdayRewardPyroxenes ?? 600).toLocaleString("en-US")} Pyroxenes per owned student (1×/day)\n\n` +
				`${todayLine}` +
				(nextLine ? `\n${nextLine}` : "") +
				`\n\n💡 Usage: *${ctx.prefix}birthday on* | *${ctx.prefix}birthday off* | *${ctx.prefix}birthdays*`,
		)
	},
}

export default command
