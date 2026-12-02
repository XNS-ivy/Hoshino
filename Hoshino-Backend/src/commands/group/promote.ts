import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveGroupTarget,
	updateParticipantWithFallback,
} from "@modules/baileys/utils/groupHelper"

const command: ICommand = {
	name: ["promote", "makeadmin"],
	category: "group",
	description: "Promote target group member(s) to Group Admin",
	usage: ["promote @user", "promote (replying to message)"],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const targets = await extractTargetJidsFromContext(ctx, args)
		if (targets.length === 0) {
			await ctx.reply(
				`❌ Mention user(s) or reply to a message to promote to Group Admin!\nExample: *${ctx.prefix}promote @user*`,
			)
			return
		}

		let groupMeta = await ctx.getGroupMetadata()
		const promoted: string[] = []
		const skipped: string[] = []
		const failed: string[] = []

		for (const targetJid of targets) {
			const resolved = await resolveGroupTarget(
				ctx.sock,
				ctx.jid,
				targetJid,
				groupMeta,
			)
			groupMeta = resolved.groupMeta

			if (
				resolved.matchedParticipant?.admin === "admin" ||
				resolved.matchedParticipant?.admin === "superadmin"
			) {
				skipped.push(`@${resolved.preferredJid.split("@")[0]} (already admin)`)
				continue
			}

			const result = await updateParticipantWithFallback(
				ctx.sock,
				ctx.jid,
				resolved.preferredJid,
				resolved.targetIdentities,
				"promote",
			)

			if (result.ok) {
				promoted.push(result.usedJid)
			} else {
				failed.push(
					`@${resolved.preferredJid.split("@")[0]} (${result.error || `status ${result.status}`})`,
				)
			}
		}

		const lines: string[] = []
		if (promoted.length > 0) {
			lines.push(
				`👑 *Promoted to Group Admin:* ${promoted.map((j) => `@${j.split("@")[0]}`).join(", ")}`,
			)
		}
		if (skipped.length > 0) {
			lines.push(`ℹ️ Skipped: ${skipped.join(", ")}`)
		}
		if (failed.length > 0) {
			lines.push(`❌ Failed: ${failed.join(", ")}`)
		}

		await ctx.reply({
			text: lines.join("\n") || "⚠️ No participants were promoted.",
			mentions: promoted,
		})
	},
}

export default command
