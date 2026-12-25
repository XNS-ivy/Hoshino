import type { CommandContext, ICommand } from "@customTypes/command"
import { runGeminiTask } from "@utils/ai"
import { logger } from "@utils/logger"

const LANGUAGE_ALIASES: Record<string, string> = {
	id: "Indonesian",
	indo: "Indonesian",
	indonesian: "Indonesian",
	en: "English",
	eng: "English",
	english: "English",
	ja: "Japanese",
	jp: "Japanese",
	japanese: "Japanese",
	ko: "Korean",
	kr: "Korean",
	korean: "Korean",
	zh: "Chinese (Simplified)",
	cn: "Chinese (Simplified)",
	chinese: "Chinese (Simplified)",
	ar: "Arabic",
	arabic: "Arabic",
	es: "Spanish",
	spanish: "Spanish",
	fr: "French",
	french: "French",
	de: "German",
	german: "German",
	ru: "Russian",
	russian: "Russian",
	th: "Thai",
	thai: "Thai",
	vi: "Vietnamese",
	vietnamese: "Vietnamese",
	ms: "Malay",
	malay: "Malay",
	jv: "Javanese",
	javanese: "Javanese",
	su: "Sundanese",
	sundanese: "Sundanese",
}

/**
 * Resolves a target language alias and inline text payload for `.translate` / `.tr`.
 */
export function parseTranslateInput(
	args: string[],
	quotedText?: string,
): { targetLang: string; text: string } | null {
	const firstToken = (args[0] || "").trim().toLowerCase()
	const mappedLang = LANGUAGE_ALIASES[firstToken]

	if (mappedLang) {
		const inlineText = args.slice(1).join(" ").trim()
		const text = inlineText || (quotedText || "").trim()
		if (!text) return null
		return { targetLang: mappedLang, text }
	}

	const inlineText = args.join(" ").trim()
	const text = inlineText || (quotedText || "").trim()
	if (!text) return null
	return { targetLang: "Indonesian", text }
}

const command: ICommand = {
	name: ["tr", "translate", "tl"],
	category: "utility",
	description:
		"Translate text or a replied message into another language (defaults to Indonesian)",
	usage: [
		"tr (replying to message)",
		"tr en Selamat pagi semua",
		"tr ja (replying to message)",
	],
	textOnly: true,
	executionTimeout: 45_000,
	execute: async (args: string[], ctx: CommandContext) => {
		const quoted = await ctx.getQuotedMessage()
		const parsed = parseTranslateInput(args, quoted?.text ?? undefined)

		if (!parsed) {
			await ctx.reply(
				`🌐 *Quick Translator*\n\n` +
					`💡 *Usage:*\n` +
					`• Reply to a message with *${ctx.prefix}${ctx.commandName}* *(to Indonesian)*\n` +
					`• *${ctx.prefix}${ctx.commandName} <lang> <text>* *(e.g. en, id, ja, ko, zh, ar, jv)*\n` +
					`• Reply to a message with *${ctx.prefix}${ctx.commandName} en*`,
			)
			return
		}

		try {
			const systemInstruction = [
				`You are a natural, accurate translator.`,
				`Translate the user's text into ${parsed.targetLang}.`,
				`Preserve tone, formatting, line breaks, emojis, and code/mentions.`,
				`Return ONLY the translated text with no extra explanation.`,
			].join("\n")

			const translated = await runGeminiTask(systemInstruction, parsed.text)
			await ctx.reply(
				`🌐 *Translation → ${parsed.targetLang}*\n\n${translated.trim()}`,
			)
		} catch (error) {
			logger.error(
				"/commands/utility/translate.ts",
				`Translate failed: ${error}`,
			)
			await ctx.reply("⚠️ Failed to translate text.")
		}
	},
}

export default command
