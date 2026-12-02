import type { CommandContext, ICommand } from "@customTypes/command"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { resolveSourceMedia } from "@modules/baileys/utils/stickerMediaHelper"
import { commandRepository } from "@repositories/command.repository"
import { messageRepository } from "@repositories/message.repository"
import { logger } from "@utils/logger"
import type { AnyMessageContent } from "baileys"

export type BroadcastScope = "gc" | "pc" | "all"

export interface ParsedBroadcastOptions {
	scope: BroadcastScope
	delayMs: number
	previewOnly: boolean
	text: string
}

/**
 * Parses broadcast target flags (`--gc`, `--pc`, `--all`, `--delay=N`, `--preview`) safely.
 */
export function parseBroadcastOptions(
	commandName: string,
	args: string[],
): ParsedBroadcastOptions {
	const lowerCmd = commandName.toLowerCase()
	let scope: BroadcastScope = lowerCmd === "bcall" ? "all" : "gc"
	let delayMs = 3500
	let previewOnly = false
	const messageParts: string[] = []

	for (const arg of args) {
		const lower = arg.toLowerCase()
		if (lower === "--gc" || lower === "--groups") {
			scope = "gc"
		} else if (lower === "--pc" || lower === "--private") {
			scope = "pc"
		} else if (lower === "--all") {
			scope = "all"
		} else if (lower === "--preview" || lower === "--dry") {
			previewOnly = true
		} else if (lower.startsWith("--delay=")) {
			const parsed = Number.parseFloat(lower.slice("--delay=".length))
			if (Number.isFinite(parsed)) {
				const clampedSec = Math.max(2, Math.min(30, parsed))
				delayMs = Math.round(clampedSec * 1000)
			}
		} else {
			messageParts.push(arg)
		}
	}

	return {
		scope,
		delayMs,
		previewOnly,
		text: messageParts.join(" ").trim(),
	}
}

async function resolveBroadcastTargets(
	ctx: CommandContext,
	scope: BroadcastScope,
): Promise<Array<{ jid: string; name: string }>> {
	const map = new Map<string, string>()

	if (scope === "gc" || scope === "all") {
		try {
			const groups = await ctx.sock.groupFetchAllParticipating()
			for (const [jid, meta] of Object.entries(groups)) {
				if (jid.endsWith("@g.us")) {
					map.set(jid, meta.subject || jid)
				}
			}
		} catch (err) {
			logger.warn(
				"/commands/owner/broadcast.ts",
				`[${ctx.agentId}] groupFetchAllParticipating failed, using DB chats fallback: ${err}`,
			)
		}
	}

	const dbChats = await messageRepository.getChatsByAgent(ctx.agentId)
	const selfJid = commandRepository.normalizeJid(ctx.sock.user?.id || "")

	for (const chat of dbChats) {
		const jid = chat.jid
		if (!jid || jid === "status@broadcast" || jid.endsWith("@newsletter")) {
			continue
		}
		if (jid.endsWith("@g.us")) {
			if ((scope === "gc" || scope === "all") && !map.has(jid)) {
				map.set(jid, chat.name || jid)
			}
		} else if (jid.endsWith("@s.whatsapp.net")) {
			if (jid === selfJid) continue
			if ((scope === "pc" || scope === "all") && !map.has(jid)) {
				map.set(jid, chat.name || jid.split("@")[0] || jid)
			}
		}
	}

	return Array.from(map.entries()).map(([jid, name]) => ({ jid, name }))
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const command: ICommand = {
	name: ["broadcast", "bc", "bcgc", "bcall"],
	category: "owner",
	description:
		"Rate-limited owner announcement broadcast to groups or private chats with randomized jitter",
	usage: [
		"bcgc Maintenance tonight at 23:00 WIB",
		"bc --pc Halo semua pengguna bot",
		"bc --all --delay=4 Important announcement",
		"bc --preview test scope",
	],
	access: "owner",
	allowedMediaTypes: ["text", "image", "video", "document"],
	executionTimeout: 300000,
	execute: async (args: string[], ctx: CommandContext) => {
		const opts = parseBroadcastOptions(ctx.commandName, args)
		const media = await resolveSourceMedia(ctx, ["image", "video", "document"])

		let broadcastText = opts.text
		if (!broadcastText && !media) {
			const quoted = await ctx.getQuotedMessage()
			if (quoted?.text) {
				broadcastText = quoted.text.trim()
			}
		}

		if (!broadcastText && !media && !opts.previewOnly) {
			await ctx.reply(
				`📢 *Rate-Limited Owner Broadcast*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}bcgc <message>* — Broadcast to all groups (default)\n` +
					`• *${ctx.prefix}bc --pc <message>* — Broadcast to known private chats\n` +
					`• *${ctx.prefix}bc --all <message>* — Groups + private chats\n` +
					`• *${ctx.prefix}bc --preview* — Dry-run count without sending\n` +
					`• Flags: \`--delay=4\` (2–30s + jitter), or reply to image/video/document`,
			)
			return
		}

		const targets = await resolveBroadcastTargets(ctx, opts.scope)
		if (targets.length === 0) {
			await ctx.reply(`⚠️ No eligible chats found for scope \`${opts.scope}\`.`)
			return
		}

		if (opts.previewOnly) {
			const sample = targets
				.slice(0, 12)
				.map((t, i) => `${i + 1}. ${t.name}`)
				.join("\n")
			await ctx.reply(
				`🔍 *Broadcast Preview (Dry Run)*\n` +
					`• *Scope:* \`${opts.scope}\`\n` +
					`• *Delay:* ~${(opts.delayMs / 1000).toFixed(1)}s + jitter\n` +
					`• *Matched Chats:* ${targets.length}\n\n` +
					`*Sample Targets:*\n${sample}${targets.length > 12 ? `\n_...and ${targets.length - 12} more_` : ""}`,
			)
			return
		}

		const headerText = broadcastText
			? `📢 *BROADCAST ANNOUNCEMENT*\n\n${broadcastText}`
			: "📢 *BROADCAST ANNOUNCEMENT*"

		let payload: AnyMessageContent
		if (media?.kind === "image") {
			payload = {
				image: media.buffer,
				mimetype: media.mimetype,
				caption: headerText,
			}
		} else if (media?.kind === "video") {
			payload = {
				video: media.buffer,
				mimetype: media.mimetype,
				caption: headerText,
			}
		} else if (media?.kind === "document") {
			payload = {
				document: media.buffer,
				mimetype: media.mimetype,
				fileName: "announcement",
				caption: headerText,
			}
		} else {
			payload = { text: headerText }
		}

		const progress = await createProgressReporter(
			ctx,
			`📡 *Starting Broadcast*\n• Target scope: \`${opts.scope}\`\n• Total chats: *${targets.length}*\n• Safe delay: ~${(opts.delayMs / 1000).toFixed(1)}s + jitter`,
		)

		let delivered = 0
		let failed = 0

		for (let i = 0; i < targets.length; i++) {
			const target = targets[i]
			if (!target) continue

			try {
				await ctx.sock.sendMessage(target.jid, payload)
				delivered++
			} catch (err) {
				failed++
				logger.warn(
					"/commands/owner/broadcast.ts",
					`[${ctx.agentId}] Broadcast failed for ${target.jid}: ${err}`,
				)
			}

			if ((i + 1) % 5 === 0 && i + 1 < targets.length) {
				await progress.update(
					`📡 *Broadcasting (${i + 1}/${targets.length})...*\n✅ Delivered: ${delivered} · ❌ Failed: ${failed}`,
				)
			}

			if (i + 1 < targets.length) {
				const jitterMs = Math.floor(Math.random() * 1200)
				await sleep(opts.delayMs + jitterMs)
			}
		}

		await progress.complete(
			`✅ *Broadcast Complete*\n` +
				`• *Scope:* \`${opts.scope}\`\n` +
				`• *Delivered:* ${delivered}/${targets.length}\n` +
				`• *Failed:* ${failed}`,
		)
	},
}

export default command
