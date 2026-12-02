import type { CommandContext, ICommand } from "@customTypes/command"
import {
	formatUserBioSummary,
	resolveLookupTargetJid,
} from "@modules/baileys/utils/stickerMediaHelper"
import { messageRepository } from "@repositories/message.repository"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["bio", "about", "whois", "fetchstatus"],
	category: "utility",
	description:
		"Inspect a user's WhatsApp About/Bio, last bio update time, Business Profile, and avatar",
	usage: [
		"bio",
		"bio @user",
		"bio 6281234567890",
		"whois (replying to message)",
	],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const resolved = await resolveLookupTargetJid(args, ctx)
		const lookupJid = resolved.pnJid || resolved.targetJid

		try {
			const [statusRes, bizRes, picRes, pushNameRes] = await Promise.allSettled(
				[
					ctx.sock.fetchStatus(lookupJid),
					ctx.getBusinessProfile(lookupJid),
					ctx.getProfilePicUrl(lookupJid),
					messageRepository.getPushName(ctx.agentId, lookupJid),
				],
			)

			const statusList =
				statusRes.status === "fulfilled" ? statusRes.value : undefined
			const firstStatusItem = statusList?.[0] as
				| {
						status?: { status?: string | null; setAt?: Date | null }
				  }
				| undefined
			const parsedStatus = firstStatusItem?.status
			const rawStatusText = parsedStatus?.status
			const privacyRestricted = rawStatusText === ""

			const businessProfile =
				bizRes.status === "fulfilled" ? bizRes.value : null
			const picUrl = picRes.status === "fulfilled" ? picRes.value : null
			const pushName =
				pushNameRes.status === "fulfilled" ? pushNameRes.value : null

			const summary = formatUserBioSummary({
				displayNumber: resolved.displayNumber,
				jid: lookupJid,
				pushName,
				statusText: rawStatusText || null,
				statusSetAt: parsedStatus?.setAt || null,
				privacyRestricted,
				businessProfile,
			})

			if (picUrl) {
				try {
					await ctx.sock.sendMessage(
						ctx.jid,
						{
							image: { url: picUrl },
							caption: summary,
							mentions: [lookupJid],
						},
						{ quoted: ctx.rawMsg },
					)
					return
				} catch {
					// Fallback to text card if CDN avatar fetch fails
				}
			}

			await ctx.reply({
				text: summary,
				mentions: [lookupJid],
			})
		} catch (error) {
			logger.error("/commands/utility/bio.ts", `bio lookup failed: ${error}`)
			await ctx.reply(`❌ Failed inspecting WhatsApp profile: ${error}`)
		}
	},
}

export default command
