import type { CommandContext, ICommand } from "@customTypes/command"
import {
	sendCommandMenu,
	truncateButtonLabel,
} from "@modules/baileys/utils/commandMenuPanel"
import { commandRepository } from "@repositories/command.repository"
import { commandLoader } from "@services/commandLoader"
import { logger } from "@utils/logger"

function getPrimaryName(cmd: ICommand): string {
	return (Array.isArray(cmd.name) ? cmd.name[0] : cmd.name) || ""
}

interface CategoryMeta {
	title: string
	buttonLabel: string
	icon: string
	badge: string
	order: number
}

const MAX_QUICK_REPLY_BUTTONS = 10

const CATEGORY_METADATA: Record<string, CategoryMeta> = {
	bluearchive: {
		title: "BLUE ARCHIVE (KIVOTOS)",
		buttonLabel: "🌸 Blue Archive",
		icon: "🌸",
		badge: "Sensei",
		order: 1,
	},
	downloaders: {
		title: "MEDIA DOWNLOADERS",
		buttonLabel: "📥 Downloaders",
		icon: "📥",
		badge: "Public",
		order: 2,
	},
	waifuimages: {
		title: "ANIME & WAIFU",
		buttonLabel: "🎨 Anime & Waifu",
		icon: "🎨",
		badge: "Public",
		order: 3,
	},
	utility: {
		title: "UTILITY & TOOLS",
		buttonLabel: "🛠️ Utility Tools",
		icon: "🛠️",
		badge: "Public",
		order: 4,
	},
	group: {
		title: "GROUP MANAGEMENT",
		buttonLabel: "🛡️ Group Admin",
		icon: "🛡️",
		badge: "Admin Only",
		order: 5,
	},
	owner: {
		title: "BOT MASTER / OWNER",
		buttonLabel: "👑 Owner Panel",
		icon: "👑",
		badge: "Owner Only",
		order: 6,
	},
}

/**
 * Builds nativeFlow quick_reply category buttons capped within WhatsApp's 10-button interactive limit.
 */
export function buildHelpMenuQuickButtons(params: {
	sortedCategories: string[]
	prefix: string
	isOwnerOrMaster: boolean
}): Array<{ type: "quick_reply"; id: string; text: string }> {
	const { sortedCategories, prefix, isOwnerOrMaster } = params
	const reservedActions = isOwnerOrMaster ? 2 : 1
	const maxCategoryButtons = Math.max(
		0,
		MAX_QUICK_REPLY_BUTTONS - reservedActions,
	)

	const categoryButtons = sortedCategories
		.slice(0, maxCategoryButtons)
		.map((cat) => {
			const meta = CATEGORY_METADATA[cat]
			const label = meta
				? meta.buttonLabel
				: truncateButtonLabel(`📁 ${cat.toUpperCase()}`, 22)
			return {
				type: "quick_reply" as const,
				id: `${prefix}help cat:${cat}`,
				text: truncateButtonLabel(label, 22),
			}
		})

	const buttons = [
		...categoryButtons,
		{
			type: "quick_reply" as const,
			id: `${prefix}help all`,
			text: "📜 Full Text List",
		},
	]

	if (isOwnerOrMaster && buttons.length < MAX_QUICK_REPLY_BUTTONS) {
		buttons.push({
			type: "quick_reply" as const,
			id: `${prefix}buttonmode`,
			text: "🎛️ Button Mode",
		})
	}

	return buttons
}

function renderCommandDetail(cmd: ICommand, prefix: string): string {
	const lines: string[] = []
	const primaryName = getPrimaryName(cmd)

	lines.push(`📌 *COMMAND DETAIL: ${primaryName.toUpperCase()}*`)
	lines.push(`───────────────────────────`)

	if (Array.isArray(cmd.name) && cmd.name.length > 1) {
		lines.push(
			`🔀 *Aliases:* ${cmd.name
				.slice(1)
				.map((a) => `${prefix}${a}`)
				.join(", ")}`,
		)
	}

	lines.push(`🔐 *Access Level:* ${cmd.access || "user"}`)
	lines.push(`📁 *Category:* ${cmd.category || "utility"}`)

	if (cmd.description) {
		lines.push(`💬 *Description:* ${cmd.description}`)
	}

	if (cmd.inGroup) {
		lines.push(`👥 *Group Only:* Yes`)
		if (cmd.inGroupAccess) {
			lines.push(`🛡️ *Required Group Role:* ${cmd.inGroupAccess}`)
		}
	}

	if (cmd.allowedMediaTypes && cmd.allowedMediaTypes.length > 0) {
		lines.push(`📥 *Allowed Media:* ${cmd.allowedMediaTypes.join(", ")}`)
	}

	if (cmd.cooldown) {
		lines.push(`⏱️ *Cooldown:* ${cmd.cooldown} second(s)`)
	}

	const usages = cmd.usage && cmd.usage.length > 0 ? cmd.usage : [primaryName]
	lines.push(`\n🧾 *Usage Examples:*`)
	for (const u of usages) {
		lines.push(`  • *${prefix}${u}*`)
	}

	return lines.join("\n")
}

function renderFullHelpText(params: {
	sortedCategories: string[]
	categoryMap: Map<string, ICommand[]>
	prefix: string
	chatLocationStr: string
	userRoleStr: string
	totalCommands: number
}): string {
	const {
		sortedCategories,
		categoryMap,
		prefix,
		chatLocationStr,
		userRoleStr,
		totalCommands,
	} = params

	let text = `╔══════════════════════════╗\n`
	text += `  🌸 *TAKANASHI HOSHINO BOT*\n`
	text += `  _Abydos Foreclosure Task Force_\n`
	text += `╚══════════════════════════╝\n\n`
	text += `📍 *Chat:* ${chatLocationStr}  |  🎭 *Role:* ${userRoleStr}\n`
	text += `───────────────────────────\n\n`

	for (const cat of sortedCategories) {
		const meta = CATEGORY_METADATA[cat] || {
			title: cat.toUpperCase(),
			icon: "📁",
			badge: "General",
			order: 99,
		}

		const cmds = categoryMap.get(cat) || []
		const sortedCmds = [...cmds].sort((a, b) =>
			getPrimaryName(a).localeCompare(getPrimaryName(b)),
		)

		text += `${meta.icon} *${meta.title}* [_${meta.badge}_]\n`

		for (const c of sortedCmds) {
			const primary = getPrimaryName(c)
			const adminBadge = c.inGroupAccess === "admin" ? " 🛡️" : ""
			const shortDesc = c.description ? ` — _${c.description}_` : ""
			text += `• *${prefix}${primary}*${adminBadge}${shortDesc}\n`
		}
		text += `\n`
	}

	text += `───────────────────────────\n`
	text += `💡 *Tip:* Type *${prefix}help <command>* or *${prefix}help <category>*\n`
	text += `📌 *Prefix:* "${prefix}"  |  📦 *Available Commands:* ${totalCommands}`
	return text
}

function renderCategoryHelpText(params: {
	cat: string
	cmds: ICommand[]
	prefix: string
}): string {
	const { cat, cmds, prefix } = params
	const meta = CATEGORY_METADATA[cat] || {
		title: cat.toUpperCase(),
		icon: "📁",
		badge: "General",
		order: 99,
	}
	const sortedCmds = [...cmds].sort((a, b) =>
		getPrimaryName(a).localeCompare(getPrimaryName(b)),
	)

	const lines: string[] = [
		`${meta.icon} *${meta.title}* [_${meta.badge}_]`,
		`───────────────────────────`,
		"",
	]
	for (const c of sortedCmds) {
		const primary = getPrimaryName(c)
		const adminBadge = c.inGroupAccess === "admin" ? " 🛡️" : ""
		const shortDesc = c.description ? ` — _${c.description}_` : ""
		lines.push(`• *${prefix}${primary}*${adminBadge}${shortDesc}`)
	}
	lines.push(
		"",
		`───────────────────────────`,
		`💡 *Detail:* Type *${prefix}help <command>* | *All:* *${prefix}help all*`,
	)
	return lines.join("\n")
}

const command: ICommand = {
	name: ["help", "menu"],
	category: "utility",
	description:
		"Display bot command menu tailored to your role and chat context",
	usage: ["help", "help all", "help bluearchive", "help sticker", "menu gacha"],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		logger.info(
			"/commands/utility/help.ts",
			`[CMD-EXEC] Executing help command for ${ctx.senderJid} in ${ctx.jid}`,
		)
		const allCommands = commandLoader.getAllCommands()
		const cmdMap = new Map<string, ICommand>()

		for (const cmd of allCommands) {
			const names = Array.isArray(cmd.name) ? cmd.name : [cmd.name]
			for (const n of names) {
				cmdMap.set(n.toLowerCase(), cmd)
			}
		}

		// Resolve sender role & chat context once (shared by both modes)
		const isOwnerOrMaster = Boolean(await ctx.getOwnerRole())
		const adminStatus = ctx.isGroup
			? await ctx.getSenderAdminStatus()
			: { isAdmin: false, isBotAdmin: false }
		const isGroupAdmin = adminStatus.isAdmin

		// Bulk fetch global toggles and group commands in parallel (max 2 queries instead of 70!)
		const [globalToggles, groupCommands] = await Promise.all([
			commandRepository.getAllCommandToggles(ctx.agentId),
			ctx.isGroup
				? commandRepository.getGroupCommands(ctx.agentId, ctx.jid)
				: Promise.resolve([]),
		])

		const globalDisabledSet = new Set<string>()
		for (const t of globalToggles) {
			if (t.status === "disabled") {
				globalDisabledSet.add(t.commandName.toLowerCase())
			}
		}

		const groupStatusMap = new Map<string, "enabled" | "disabled">()
		for (const g of groupCommands) {
			groupStatusMap.set(
				g.commandName.toLowerCase(),
				g.status as "enabled" | "disabled",
			)
		}

		// Visibility rules mirror commandLoader execution layers exactly (100% in-memory O(1))
		const canSee = (cmd: ICommand): boolean => {
			// 1. Bot Master / Owner Access Control
			if (
				(cmd.access === "owner" || cmd.access === "master") &&
				!isOwnerOrMaster
			)
				return false

			// 2. Chat Location (hide group-only commands in Private Chat)
			if (cmd.inGroup && !ctx.isGroup) return false

			// 3. Group Role Access Control (hide admin commands from members)
			if (
				ctx.isGroup &&
				cmd.inGroupAccess === "admin" &&
				!isGroupAdmin &&
				!isOwnerOrMaster
			)
				return false

			const rawNames = Array.isArray(cmd.name) ? cmd.name : [cmd.name]
			const names = rawNames.map((n) => n.toLowerCase()).filter(Boolean)

			// 4. Global agent toggle
			const isGloballyDisabled = names.some((n) => globalDisabledSet.has(n))
			if (isGloballyDisabled) return false

			// 5. Group policy (disablecmd / registration), same exemptions as loader
			const primary = getPrimaryName(cmd)
			if (ctx.isGroup && primary !== "enablecmd" && primary !== "disablecmd") {
				let hasDisabled = false
				let hasEnabled = false
				for (const n of names) {
					const s = groupStatusMap.get(n)
					if (s === "disabled") hasDisabled = true
					if (s === "enabled") hasEnabled = true
				}
				if (hasDisabled) return false
				if (hasEnabled) return true
				if (cmd.needAdminRegisterThisCommand) return false
			}

			return true
		}

		// Compute visible role-scoped catalog once so Detail, Category, Full, and Hub stay consistent
		const visibleCommands = allCommands.filter(canSee)
		const categoryMap = new Map<string, ICommand[]>()
		for (const cmd of visibleCommands) {
			const rawCat = (cmd.category || "utility").toLowerCase()
			if (!categoryMap.has(rawCat)) categoryMap.set(rawCat, [])
			categoryMap.get(rawCat)?.push(cmd)
		}

		const sortedCategories = Array.from(categoryMap.keys()).sort((a, b) => {
			const orderA = CATEGORY_METADATA[a]?.order ?? 99
			const orderB = CATEGORY_METADATA[b]?.order ?? 99
			return orderA - orderB
		})

		const roles: string[] = []
		if (isOwnerOrMaster) roles.push("👑 Bot Owner")
		if (ctx.isGroup && isGroupAdmin) roles.push("🛡️ Group Admin")
		const userRoleStr = roles.length > 0 ? roles.join(" + ") : "👤 Member"
		const chatLocationStr = ctx.isGroup ? "👥 Group Chat" : "💬 Private Chat"
		const p = ctx.prefix

		const rawArg = (args[0] || "").trim().toLowerCase()
		const catPrefixed = rawArg.startsWith("cat:") ? rawArg.slice(4) : ""
		const targetArg = rawArg.replace(/^[.!/#]/, "")

		// Mode B: Full Classic Menu (.help all / .help full / .help legacy)
		if (["all", "full", "legacy"].includes(targetArg)) {
			const fullText = renderFullHelpText({
				sortedCategories,
				categoryMap,
				prefix: p,
				chatLocationStr,
				userRoleStr,
				totalCommands: visibleCommands.length,
			})
			await sendCommandMenu(ctx, {
				flowKey: "help",
				legacyContent: fullText,
				interactivePayload: {
					interactive: {
						header: { title: "Hoshino Full Command List" },
						body: fullText,
						footer: `Prefix: "${p}" • Commands: ${visibleCommands.length}`,
						nativeFlow: {
							buttons: [
								{
									type: "quick_reply",
									id: `${p}help`,
									text: "📂 Category Menu",
								},
							],
						},
					},
				},
			})
			return
		}

		// Mode C: Category View (.help <category> or .help cat:<category>)
		const matchedCategory = catPrefixed
			? sortedCategories.includes(catPrefixed)
				? catPrefixed
				: undefined
			: targetArg && sortedCategories.includes(targetArg)
				? targetArg
				: undefined

		if (matchedCategory) {
			const catCmds = categoryMap.get(matchedCategory) || []
			const catText = renderCategoryHelpText({
				cat: matchedCategory,
				cmds: catCmds,
				prefix: p,
			})
			const meta = CATEGORY_METADATA[matchedCategory]
			await sendCommandMenu(ctx, {
				flowKey: "help",
				legacyContent: catText,
				interactivePayload: {
					interactive: {
						header: {
							title: `${meta?.icon || "📁"} ${meta?.title || matchedCategory.toUpperCase()}`,
							subtitle: `${catCmds.length} commands available`,
						},
						body: catText,
						footer: `Prefix "${p}" • ${p}help <command> for usage`,
						nativeFlow: {
							buttons: [
								{
									type: "quick_reply",
									id: `${p}help`,
									text: "📂 All Categories",
								},
								{
									type: "quick_reply",
									id: `${p}help all`,
									text: "📜 Full Text List",
								},
							],
						},
					},
				},
			})
			return
		}

		// Mode D: Command Detail View (.help <command_name>)
		if (targetArg) {
			const targetCmd = cmdMap.get(targetArg)
			// Treat inaccessible commands as non-existent to avoid leaking them
			if (!targetCmd || !canSee(targetCmd)) {
				await ctx.reply(`❌ Command *"${targetArg}"* not found in system menu.`)
				return
			}

			const detailText = renderCommandDetail(targetCmd, p)
			const cmdCat = (targetCmd.category || "utility").toLowerCase()
			await sendCommandMenu(ctx, {
				flowKey: "help",
				legacyContent: detailText,
				interactivePayload: {
					interactive: {
						header: {
							title: `Command: ${p}${getPrimaryName(targetCmd)}`,
							subtitle: `Category: ${cmdCat}`,
						},
						body: detailText,
						footer: `Category: ${cmdCat}`,
						nativeFlow: {
							buttons: [
								{
									type: "quick_reply",
									id: `${p}help`,
									text: "📂 All Categories",
								},
								{
									type: "quick_reply",
									id: `${p}help cat:${cmdCat}`,
									text: truncateButtonLabel(`📁 ${cmdCat} Cmds`, 22),
								},
							],
						},
					},
				},
			})
			return
		}

		// Mode A: Root Hub (.help / .menu) — Interactive Category Picker when ON, Full Legacy Text when OFF
		const fullText = renderFullHelpText({
			sortedCategories,
			categoryMap,
			prefix: p,
			chatLocationStr,
			userRoleStr,
			totalCommands: visibleCommands.length,
		})
		const categorySummaryLines = sortedCategories.map((cat) => {
			const meta = CATEGORY_METADATA[cat] || {
				title: cat.toUpperCase(),
				buttonLabel: cat.toUpperCase(),
				icon: "📁",
				badge: "General",
				order: 99,
			}
			const count = categoryMap.get(cat)?.length || 0
			return `• ${meta.icon} *${meta.title}* (${count}) — \`${p}help ${cat}\``
		})

		const hubBodyLines = [
			`🌸 *TAKANASHI HOSHINO BOT*`,
			`_Abydos Foreclosure Task Force_`,
			``,
			`📍 *Chat:* ${chatLocationStr}  |  🎭 *Role:* ${userRoleStr}`,
			`📦 *Available Commands:* ${visibleCommands.length}  |  📌 *Prefix:* \`${p}\``,
			``,
			...categorySummaryLines,
			``,
			`Tap any category button below, or type *${p}help all* for the full text list.`,
		]

		await sendCommandMenu(ctx, {
			flowKey: "help",
			legacyContent: fullText,
			interactivePayload: {
				interactive: {
					header: {
						title: "🌸 Hoshino Command Menu",
						subtitle: `${visibleCommands.length} commands • Prefix "${p}"`,
					},
					body: hubBodyLines.join("\n"),
					footer: `Tap a category button or type ${p}help all`,
					nativeFlow: {
						buttons: buildHelpMenuQuickButtons({
							sortedCategories,
							prefix: p,
							isOwnerOrMaster,
						}),
					},
				},
			},
		})
	},
}

export default command
