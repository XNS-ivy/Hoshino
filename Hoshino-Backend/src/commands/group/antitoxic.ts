import type { CommandContext, ICommand } from "@customTypes/command"
import { parseToggleFlag } from "@modules/baileys/utils/groupHelper"
import { DEFAULT_TOXIC_WORDS } from "@modules/baileys/utils/groupModeration"
import { commandRepository } from "@repositories/command.repository"

function parseWordTokens(args: string[]): string[] {
	return args
		.join(" ")
		.split(/[\s,]+/)
		.map((w) => w.trim().toLowerCase())
		.filter((w) => w.length >= 2 && w.length <= 64)
}

const command: ICommand = {
	name: ["antitoxic", "wordfilter", "toxicfilter"],
	category: "group",
	description:
		"Enable/disable Anti-Toxic filter and customize blocked words for this group",
	usage: [
		"antitoxic on",
		"antitoxic off",
		"antitoxic add word1, word2",
		"antitoxic del word1",
		"antitoxic list",
		"antitoxic reset",
	],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const sub = (args[0] || "").toLowerCase()
		const current = await commandRepository.getGroupSettings(
			ctx.agentId,
			ctx.jid,
		)
		const existingWords = current.toxicWords ?? []

		if (sub === "add") {
			const wordsToAdd = parseWordTokens(args.slice(1))
			if (wordsToAdd.length === 0) {
				await ctx.reply(
					`❌ Usage: *${ctx.prefix}antitoxic add <word1> [word2...]*\n_(Each word must be 2–64 characters)_`,
				)
				return
			}
			const baseList =
				existingWords.length > 0 ? existingWords : [...DEFAULT_TOXIC_WORDS]
			const merged = Array.from(new Set([...baseList, ...wordsToAdd])).slice(
				0,
				100,
			)
			const updated = await commandRepository.updateGroupSettings(
				ctx.agentId,
				ctx.jid,
				{ toxicWords: merged },
			)
			await ctx.reply(
				`✅ Added *${wordsToAdd.length}* word(s) to this group's filter.\nTotal custom dictionary words: *${updated.toxicWords?.length ?? merged.length}*`,
			)
			return
		}

		if (sub === "del" || sub === "remove" || sub === "rm") {
			const wordsToRemove = new Set(parseWordTokens(args.slice(1)))
			if (wordsToRemove.size === 0) {
				await ctx.reply(`❌ Usage: *${ctx.prefix}antitoxic del <word>*`)
				return
			}
			const baseList =
				existingWords.length > 0 ? existingWords : [...DEFAULT_TOXIC_WORDS]
			const remaining = baseList.filter((w) => !wordsToRemove.has(w))
			const updated = await commandRepository.updateGroupSettings(
				ctx.agentId,
				ctx.jid,
				{ toxicWords: remaining },
			)
			await ctx.reply(
				`✅ Updated blocked word dictionary.\nTotal words now: *${updated.toxicWords?.length ?? remaining.length}*`,
			)
			return
		}

		if (sub === "reset") {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				toxicWords: [],
			})
			await ctx.reply(
				`🔄 Custom word list cleared. Anti-Toxic now uses the built-in default dictionary (*${DEFAULT_TOXIC_WORDS.length}* words).`,
			)
			return
		}

		if (sub === "list") {
			const activeList =
				existingWords.length > 0 ? existingWords : DEFAULT_TOXIC_WORDS
			const sourceLabel =
				existingWords.length > 0 ? "Custom Group List" : "Built-in Default"
			await ctx.reply(
				`🛡️ *Anti-Toxic Word Filter*\n` +
					`• *Status:* ${current.antiToxicEnabled ? "ENABLED (ON)" : "DISABLED (OFF)"}\n` +
					`• *Dictionary:* ${sourceLabel} (${activeList.length} words)\n\n` +
					`📝 *Words:*\n\`${activeList.join(", ")}\``,
			)
			return
		}

		const toggle = parseToggleFlag(ctx.commandName, args)
		if (toggle === true) {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				antiToxicEnabled: true,
			})
			const { isBotAdmin } = await ctx.getSenderAdminStatus()
			const adminNote = isBotAdmin
				? "✅ Non-admin/non-owner messages containing blocked words will now be deleted automatically. *(Group Admins, Bot Owners & Bot messages are exempt.)*"
				: "⚠️ Saved, but *Bot is not Group Admin yet* — promote Bot to Admin to enable deletion."
			const botOffNote = current.botEnabled
				? ""
				: `\n⚠️ Note: Group bot listener is currently OFF — run *${ctx.prefix}bot on* to activate moderation.`
			await ctx.reply(
				`🛡️ *Anti-Toxic: ENABLED (ON)*\n${adminNote}${botOffNote}`,
			)
			return
		}

		if (toggle === false) {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				antiToxicEnabled: false,
			})
			await ctx.reply("🔕 *Anti-Toxic: DISABLED (OFF)*")
			return
		}

		await ctx.reply(
			`🛡️ *Anti-Toxic Filter:* *${current.antiToxicEnabled ? "ENABLED (ON)" : "DISABLED (OFF)"}*\n` +
				`• Dictionary words: *${existingWords.length > 0 ? `${existingWords.length} (custom)` : `${DEFAULT_TOXIC_WORDS.length} (default)`}*\n\n` +
				`💡 *Usage:*\n` +
				`• *${ctx.prefix}antitoxic on / off*\n` +
				`• *${ctx.prefix}antitoxic add <word1, word2>*\n` +
				`• *${ctx.prefix}antitoxic del <word>*\n` +
				`• *${ctx.prefix}antitoxic list* / *reset*`,
		)
	},
}

export default command
