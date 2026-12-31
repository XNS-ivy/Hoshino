import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveBotIdentities,
	resolveGroupTarget,
	updateParticipantWithFallback,
} from "@modules/baileys/utils/groupHelper"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["kick"],
	category: "group",
	description: "Kick target user(s) from group chat",
	usage: [
		"kick @user",
		"kick @user1 @user2",
		"kick 6281234567890, 6289876543210",
		"kick (replying to message)",
	],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const targets = await extractTargetJidsFromContext(ctx, args)
		if (targets.length === 0) {
			await ctx.reply(
				`❌ Mention user(s) or reply to their message to kick!\nExample: *${ctx.prefix}kick @user1 @user2*`,
			)
			return
		}

		let groupMeta = await ctx.getGroupMetadata()
		const botIdentities = await resolveBotIdentities(ctx.sock, groupMeta)
		const seenIdentities = new Set<string>()
		const kicked: string[] = []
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

			if (resolved.targetIdentities.some((id) => seenIdentities.has(id))) {
				continue
			}
			for (const id of resolved.targetIdentities) {
				seenIdentities.add(id)
			}

			const displayTag = `@${resolved.preferredJid.split("@")[0]}`

			if (resolved.targetIdentities.some((id) => botIdentities.includes(id))) {
				skipped.push("Bot account (cannot kick self)")
				continue
			}

			const isTargetOwner = await commandRepository.isOwner(
				ctx.agentId,
				resolved.targetIdentities,
			)
			if (isTargetOwner) {
				skipped.push(`${displayTag} (Bot Owner)`)
				continue
			}

			const result = await updateParticipantWithFallback(
				ctx.sock,
				ctx.jid,
				resolved.preferredJid,
				resolved.targetIdentities,
				"remove",
			)

			if (result.ok) {
				kicked.push(result.usedJid)
			} else {
				failed.push(
					`${displayTag} (${result.error || `status ${result.status}`})`,
				)
			}
		}

		const lines: string[] = []
		if (kicked.length > 0) {
			lines.push(
				`✅ *Kicked from Group:* ${kicked.map((j) => `@${j.split("@")[0]}`).join(", ")}`,
			)
		}
		if (skipped.length > 0) {
			lines.push(`ℹ️ Skipped: ${skipped.join(", ")}`)
		}
		if (failed.length > 0) {
			lines.push(`❌ Failed: ${failed.join(", ")}`)
		}

		await ctx.reply({
			text: lines.join("\n") || "⚠️ No participants were kicked.",
			mentions: kicked,
		})
	},
}

export default command
