import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveGroupTarget,
	updateParticipantWithFallback,
} from "@modules/baileys/utils/groupHelper"

function formatAddFailureStatus(status: string, error?: string): string {
	if (error) return error
	switch (status) {
		case "403":
		case "408":
			return "privacy restricts direct add (send invite link instead)"
		case "409":
			return "already in group"
		case "404":
			return "number not found on WhatsApp"
		case "401":
			return "bot blocked or unauthorized"
		default:
			return `status ${status}`
	}
}

const command: ICommand = {
	name: ["add", "addmember"],
	category: "group",
	description: "Add user(s) into the current group by phone number or reply",
	usage: [
		"add 6281234567890",
		"add 6281234567890 6289876543210",
		"add (replying to message)",
	],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const expandedArgs = args
			.flatMap((token) => token.split(","))
			.map((t) => t.trim())
			.filter(Boolean)

		const targets = await extractTargetJidsFromContext(ctx, expandedArgs)
		if (targets.length === 0) {
			await ctx.reply(
				`❌ Provide phone number(s) in international format (e.g. \`628...\`) or reply to a message.\nExample: *${ctx.prefix}add 6281234567890*`,
			)
			return
		}

		let groupMeta = await ctx.getGroupMetadata()
		const added: string[] = []
		const failed: string[] = []

		for (const targetJid of targets) {
			const resolved = await resolveGroupTarget(
				ctx.sock,
				ctx.jid,
				targetJid,
				groupMeta,
				true,
			)
			groupMeta = resolved.groupMeta

			const result = await updateParticipantWithFallback(
				ctx.sock,
				ctx.jid,
				resolved.preferredJid,
				resolved.targetIdentities,
				"add",
			)

			if (result.ok) {
				added.push(result.usedJid)
			} else {
				const label = `@${resolved.preferredJid.split("@")[0]}`
				failed.push(
					`${label} — ${formatAddFailureStatus(result.status, result.error)}`,
				)
			}
		}

		const lines: string[] = []
		if (added.length > 0) {
			lines.push(
				`✅ *Added to Group:* ${added.map((j) => `@${j.split("@")[0]}`).join(", ")}`,
			)
		}
		if (failed.length > 0) {
			lines.push(`⚠️ *Could not add:*\n• ${failed.join("\n• ")}`)
		}

		await ctx.reply({
			text: lines.join("\n\n") || "⚠️ No participants were added.",
			mentions: added,
		})
	},
}

export default command
