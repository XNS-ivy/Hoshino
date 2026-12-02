import type { CommandContext, ICommand } from "@customTypes/command"
import {
	getHoshinoReactionSticker,
	normalizeStudentMood,
	type StudentMood,
	VALID_STUDENT_MOODS,
} from "@utils/expressions"
import { logger } from "@utils/logger"

const NON_DEFAULT_MOODS: StudentMood[] = VALID_STUDENT_MOODS.filter(
	(m) => m !== "default",
)

const command: ICommand = {
	name: ["hoshinoemote", "hoshinoreact", "hemote", "emote"],
	category: "bluearchive",
	description:
		"Send curated Takanashi Hoshino facial expression reaction stickers",
	usage: [
		"hoshinoemote",
		"hoshinoemote sleepy",
		"hoshinoemote smug",
		"hoshinoemote shocked",
		"hoshinoemote list",
	],
	textOnly: true,
	executionTimeout: 30000,
	execute: async (args: string[], ctx: CommandContext) => {
		const rawArg = (args[0] || "").trim().toLowerCase()

		if (rawArg === "list" || rawArg === "help" || rawArg === "moods") {
			await ctx.reply(
				`🌸 *Takanashi Hoshino Reaction Stickers*\n\n` +
					`🎭 *Available Moods:*\n` +
					`\`${VALID_STUDENT_MOODS.join("`, `")}\`\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}${ctx.commandName} <mood>* — Send a matching Hoshino expression sticker (supports Indonesian aliases like \`ngantuk\`, \`senyum\`, \`malu\`, \`kaget\`, \`marah\`, \`sedih\`, \`serius\`)\n` +
					`• *${ctx.prefix}${ctx.commandName}* — Pick a random Hoshino expression\n\n` +
					`🎨 _Sprites sourced from Kivotos Expression Archive (artist credits embedded in sticker EXIF)._`,
			)
			return
		}

		const targetMood: StudentMood = rawArg
			? normalizeStudentMood(rawArg)
			: NON_DEFAULT_MOODS[
					Math.floor(Math.random() * NON_DEFAULT_MOODS.length)
				] || "chill"

		try {
			const res = await getHoshinoReactionSticker(targetMood)
			if (!res?.sticker) {
				await ctx.reply(
					`❌ Failed loading Hoshino expression sticker (\`${targetMood}\`) from archive CDN right now. Please try again shortly.`,
				)
				return
			}

			await ctx.sock.sendMessage(
				ctx.jid,
				{ sticker: res.sticker },
				{ quoted: ctx.rawMsg },
			)
		} catch (err) {
			logger.error(
				"/commands/bluearchive/hoshinoemote.ts",
				`[${ctx.agentId}] Failed dispatching Hoshino emote sticker (${targetMood}): ${err}`,
				err,
			)
			await ctx.reply("❌ Failed generating Hoshino expression sticker.")
		}
	},
}

export default command
