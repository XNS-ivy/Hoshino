import type { CommandContext, ICommand } from "@customTypes/command"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["reportadmin", "reportmsg"],
	category: "group",
	description:
		"Report a replied group message to the group admins using WhatsApp native admin reports",
	usage: ["reportadmin (replying to message)"],
	inGroup: true,
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		const quoted = await ctx.getQuotedMessage()
		const targetId = quoted?.key?.id?.trim()

		if (!targetId) {
			await ctx.reply(
				`🚩 *Report Message to Group Admins*\n\n` +
					`Reply to the message you want to report and send:\n` +
					`• *${ctx.prefix}${ctx.commandName}*\n\n` +
					`_(Admins can review reports with *${ctx.prefix}adminreports*.)_`,
			)
			return
		}

		try {
			await ctx.sock.groupReportMessageToAdmins(ctx.jid, targetId)
			await ctx.reply(
				`✅ Message has been reported to this group's admins.\n` +
					`🆔 *Message ID:* \`${targetId}\``,
			)
		} catch (error) {
			logger.warn(
				"/commands/group/reportadmin.ts",
				`Failed to report message ${targetId} in ${ctx.jid}: ${error}`,
			)
			await ctx.reply(
				`⚠️ Could not submit the admin report. Make sure member reporting is enabled (*${ctx.prefix}adminreports on*) and WhatsApp accepts reports in this group.`,
			)
		}
	},
}

export default command
