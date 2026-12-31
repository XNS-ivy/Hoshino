import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveBotIdentities,
} from "@modules/baileys/utils/groupHelper"
import { syncWhatsAppBlockStatus } from "@modules/baileys/utils/socketAutomations"
import { commandRepository } from "@repositories/command.repository"
import { resolveUserIdentities } from "@services/contextBuilder"

function isTargetToken(token: string): boolean {
	const trimmed = token.trim().replace(/,+$/, "")
	if (!trimmed) return true
	if (trimmed.startsWith("@")) return true
	const cleanDigits = trimmed.replace(/[^0-9]/g, "")
	if (
		cleanDigits.length >= 6 &&
		cleanDigits.length <= 16 &&
		/^[+\d()\-.@\w]+$/.test(trimmed)
	) {
		return true
	}
	return false
}

const command: ICommand = {
	name: ["blacklist", "blockuser"],
	category: "owner",
	description:
		"Add user(s) to bot blacklist (prevents user from using bot commands)",
	usage: [
		"blacklist @user Spammer",
		"blacklist @user1 @user2 Spammer",
		"blockuser 6281234567890, 6289876543210 Flood",
	],
	access: "owner",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const targets = await extractTargetJidsFromContext(ctx, args)
		if (targets.length === 0) {
			await ctx.reply(
				`❌ Mention user(s) or reply to their message to blacklist!\nExample: *${ctx.prefix}blacklist @user1 @user2 Spammer*`,
			)
			return
		}

		const reasonTokens = args
			.flatMap((token) => token.split(","))
			.map((token) => token.trim())
			.filter((token) => token && !isTargetToken(token))
		const reason = reasonTokens.join(" ").trim() || "No reason specified"

		const groupMeta = ctx.isGroup ? await ctx.getGroupMetadata() : null
		const botIdentities = await resolveBotIdentities(ctx.sock, groupMeta)
		const seenIdentities = new Set<string>()
		const blacklisted: string[] = []
		const skipped: string[] = []
		let waBlockedCount = 0

		for (const targetJid of targets) {
			const targetIdentities = await resolveUserIdentities(
				ctx.sock,
				[targetJid],
				groupMeta,
				true,
			)
			const identities =
				targetIdentities.length > 0 ? targetIdentities : [targetJid]

			if (identities.some((id) => seenIdentities.has(id))) {
				continue
			}
			for (const id of identities) {
				seenIdentities.add(id)
			}

			const displayTag = `@${targetJid.split("@")[0]}`

			if (identities.some((id) => botIdentities.includes(id))) {
				skipped.push("Bot account (cannot blacklist self)")
				continue
			}

			const isTargetOwner = await commandRepository.isOwner(
				ctx.agentId,
				identities,
			)
			if (isTargetOwner) {
				skipped.push(`${displayTag} (Bot Owner)`)
				continue
			}

			await commandRepository.addBlacklist(ctx.agentId, identities, reason)
			const blockedJids = await syncWhatsAppBlockStatus(
				ctx.sock,
				identities,
				"block",
			)
			waBlockedCount += blockedJids.length
			blacklisted.push(targetJid)
		}

		const lines: string[] = []
		if (blacklisted.length > 0) {
			const waNote =
				waBlockedCount > 0 ? "\n🔒 _Also blocked on WhatsApp._" : ""
			lines.push(
				`🚫 *Added to Blacklist:* ${blacklisted.map((j) => `*@${j.split("@")[0]}*`).join(", ")}\nReason: _${reason}_${waNote}`,
			)
		}
		if (skipped.length > 0) {
			lines.push(`ℹ️ Skipped: ${skipped.join(", ")}`)
		}

		await ctx.reply({
			text: lines.join("\n\n") || "⚠️ No users were blacklisted.",
			mentions: blacklisted,
		})
	},
}

export default command
