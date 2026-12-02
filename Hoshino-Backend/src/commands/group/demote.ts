import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveBotIdentities,
	resolveGroupTarget,
	updateParticipantWithFallback,
} from "@modules/baileys/utils/groupHelper"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["demote", "unadmin"],
	category: "group",
	description: "Demote target Group Admin(s) back to regular member",
	usage: ["demote @admin", "demote (replying to message)"],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const targets = await extractTargetJidsFromContext(ctx, args)
		if (targets.length === 0) {
			await ctx.reply(
				`❌ Mention admin(s) or reply to a message to demote!\nExample: *${ctx.prefix}demote @admin*`,
			)
			return
		}

		let groupMeta = await ctx.getGroupMetadata()
		const botIdentities = await resolveBotIdentities(ctx.sock, groupMeta)
		const demoted: string[] = []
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

			if (resolved.targetIdentities.some((id) => botIdentities.includes(id))) {
				skipped.push("Bot account (cannot demote self)")
				continue
			}

			if (
				await commandRepository.isOwner(ctx.agentId, resolved.targetIdentities)
			) {
				skipped.push(`@${resolved.preferredJid.split("@")[0]} (Bot Owner)`)
				continue
			}

			if (resolved.matchedParticipant?.admin === "superadmin") {
				skipped.push(`@${resolved.preferredJid.split("@")[0]} (Group Creator)`)
				continue
			}

			const result = await updateParticipantWithFallback(
				ctx.sock,
				ctx.jid,
				resolved.preferredJid,
				resolved.targetIdentities,
				"demote",
			)

			if (result.ok) {
				demoted.push(result.usedJid)
			} else {
				failed.push(
					`@${resolved.preferredJid.split("@")[0]} (${result.error || `status ${result.status}`})`,
				)
			}
		}

		const lines: string[] = []
		if (demoted.length > 0) {
			lines.push(
				`⬇️ *Demoted from Group Admin:* ${demoted.map((j) => `@${j.split("@")[0]}`).join(", ")}`,
			)
		}
		if (skipped.length > 0) {
			lines.push(`ℹ️ Skipped: ${skipped.join(", ")}`)
		}
		if (failed.length > 0) {
			lines.push(`❌ Failed: ${failed.join(", ")}`)
		}

		await ctx.reply({
			text: lines.join("\n") || "⚠️ No admins were demoted.",
			mentions: demoted,
		})
	},
}

export default command
