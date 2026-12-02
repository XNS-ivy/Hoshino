import type { CommandContext, ICommand } from "@customTypes/command"
import {
	normalizeLookupPhone,
	resolveLookupTargetJid,
} from "@modules/baileys/utils/stickerMediaHelper"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["cekwa", "checkwa", "iswa", "onwa"],
	category: "utility",
	description:
		"Check whether phone number(s) are registered on WhatsApp and detect Business accounts",
	usage: [
		"cekwa 081234567890",
		"cekwa 6281234567890 6289876543210",
		"cekwa @user",
	],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const rawNumbers = args
			.filter((token) => !token.startsWith("@"))
			.map((token) => normalizeLookupPhone(token))
			.filter(Boolean)

		if (rawNumbers.length === 0) {
			const quoted = await ctx.getQuotedMessage()
			const mentions = await ctx.getMentions()
			if (mentions.length > 0 || quoted?.senderJid) {
				const resolved = await resolveLookupTargetJid(args, ctx)
				const fromTarget = normalizeLookupPhone(
					resolved.pnJid || resolved.displayNumber,
				)
				if (fromTarget) {
					rawNumbers.push(fromTarget)
				}
			}
		}

		const uniqueNumbers = Array.from(new Set(rawNumbers)).slice(0, 5)
		if (uniqueNumbers.length === 0) {
			await ctx.reply(
				`🔍 *WhatsApp Number Checker*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}${ctx.commandName} <phone_number ...>*\n` +
					`• Accepts \`08...\` (auto-mapped to \`62...\`), \`+62...\`, up to 5 numbers at once.`,
			)
			return
		}

		try {
			const results = (await ctx.sock.onWhatsApp(...uniqueNumbers)) || []
			const resultByDigits = new Map<string, { jid: string; exists: boolean }>()
			for (const entry of results) {
				const d = entry.jid.split("@")[0] || ""
				if (d) {
					resultByDigits.set(d, {
						jid: entry.jid,
						exists: Boolean(entry.exists),
					})
				}
			}

			const lines = [`🔍 *WhatsApp Registration Check*`, ``]
			for (const phone of uniqueNumbers) {
				const match = resultByDigits.get(phone)
				if (!match?.exists) {
					lines.push(`• \`+${phone}\` — ❌ Not registered on WhatsApp`)
					continue
				}

				const biz = (await ctx.getBusinessProfile(match.jid)) as {
					category?: string
				} | null
				const bizLabel = biz?.category
					? ` · 🏢 Business (${biz.category})`
					: biz
						? ` · 🏢 Business`
						: ""
				lines.push(
					`• \`+${phone}\` — ✅ Registered (\`${match.jid}\`)${bizLabel}`,
				)
			}

			await ctx.reply(lines.join("\n"))
		} catch (error) {
			logger.error("/commands/utility/cekwa.ts", `cekwa failed: ${error}`)
			await ctx.reply(`❌ Failed checking WhatsApp number(s): ${error}`)
		}
	},
}

export default command
