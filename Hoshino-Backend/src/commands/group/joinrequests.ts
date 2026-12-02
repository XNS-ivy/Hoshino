import type { CommandContext, ICommand } from "@customTypes/command"
import { commandRepository } from "@repositories/command.repository"

function formatRequestMethod(method?: string): string {
	switch (method) {
		case "invite_link":
			return "Invite Link"
		case "linked_group_join":
			return "Community Linked Group"
		case "non_admin_add":
			return "Added by Member"
		default:
			return method || "Request"
	}
}

const command: ICommand = {
	name: ["joinrequests", "joinlist", "pendingjoin"],
	category: "group",
	description: "List pending participant join requests awaiting admin approval",
	usage: ["joinrequests"],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		try {
			const pending = await ctx.sock.groupRequestParticipantsList(ctx.jid)
			if (!pending || pending.length === 0) {
				await ctx.reply(
					"📭 There are currently no pending join requests in this group.",
				)
				return
			}

			const mentions: string[] = []
			const lines = pending.map((entry, index) => {
				const rawJid = entry.phone_number || entry.jid || ""
				const normalized = rawJid ? commandRepository.normalizeJid(rawJid) : ""
				if (normalized) mentions.push(normalized)
				const displayTag = normalized
					? `@${normalized.split("@")[0]}`
					: entry.jid || "Unknown User"
				const method = formatRequestMethod(entry.request_method)
				const reqSec = Number(entry.request_time)
				const timeStr =
					Number.isFinite(reqSec) && reqSec > 0
						? new Date(reqSec * 1000).toLocaleString("en-GB", {
								dateStyle: "short",
								timeStyle: "short",
							})
						: "Unknown time"

				return `${index + 1}. ${displayTag} (${method} • ${timeStr})`
			})

			await ctx.reply({
				text:
					`📋 *Pending Join Requests (${pending.length})*\n` +
					`───────────────────────────\n` +
					`${lines.join("\n")}\n\n` +
					`💡 *Actions:*\n` +
					`• *${ctx.prefix}approve all* or *${ctx.prefix}approve <number>*\n` +
					`• *${ctx.prefix}reject all* or *${ctx.prefix}reject <number>*`,
				mentions: Array.from(new Set(mentions)),
			})
		} catch (error) {
			await ctx.reply(`❌ Failed fetching pending join requests: ${error}`)
		}
	},
}

export default command
