import type { CommandContext, ICommand } from "@customTypes/command"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["hidetag", "ht"],
	category: "group",
	description:
		"Send an announcement or media silently tagging all group members",
	usage: [
		"hidetag Meeting starts in 10 minutes!",
		"hidetag (replying to message or media)",
	],
	inGroup: true,
	inGroupAccess: "admin",
	execute: async (args: string[], ctx: CommandContext) => {
		const groupMeta = await ctx.getGroupMetadata()
		const participants = groupMeta?.participants || []

		const mentions = Array.from(
			new Set(
				participants
					.map((p) => commandRepository.normalizeJid(p.id))
					.filter((j) => Boolean(j) && !j.endsWith("@g.us")),
			),
		)

		if (mentions.length === 0) {
			await ctx.reply("❌ Unable to load group participant list for hidetag.")
			return
		}

		const quoted = await ctx.getQuotedMessage()
		const argText = args.join(" ").trim()
		const textToSend =
			argText || quoted?.text || quoted?.caption || "📢 *Admin Announcement*"

		// 1. Direct attached image/video with .hidetag caption
		if (ctx.messageType === "image" || ctx.messageType === "video") {
			const buffer = await ctx.getMediaBuffer()
			if (buffer && buffer.length > 0) {
				if (ctx.messageType === "image") {
					await ctx.sock.sendMessage(ctx.jid, {
						image: buffer,
						caption: textToSend,
						mentions,
					})
				} else {
					await ctx.sock.sendMessage(ctx.jid, {
						video: buffer,
						caption: textToSend,
						mentions,
					})
				}
				return
			}
		}

		// 2. Quoted image/video media re-broadcast with mentions
		const quotedMsg = quoted?.message as Record<string, unknown> | undefined
		if (
			quoted?.getMediaBuffer &&
			(quotedMsg?.imageMessage || quotedMsg?.videoMessage)
		) {
			const quotedBuffer = await quoted.getMediaBuffer()
			if (quotedBuffer && quotedBuffer.length > 0) {
				if (quotedMsg.imageMessage) {
					await ctx.sock.sendMessage(ctx.jid, {
						image: quotedBuffer,
						caption: textToSend,
						mentions,
					})
				} else {
					await ctx.sock.sendMessage(ctx.jid, {
						video: quotedBuffer,
						caption: textToSend,
						mentions,
					})
				}
				return
			}
		}

		// 3. Text announcement mentioning everyone silently
		await ctx.sock.sendMessage(ctx.jid, {
			text: textToSend,
			mentions,
		})
	},
}

export default command
