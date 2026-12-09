import type { CommandContext, ICommand } from "@customTypes/command"
import {
	type AgentInteractionConfig,
	resolveAgentInteractionConfig,
	sendCommandMenu,
} from "@modules/baileys/utils/commandMenuPanel"
import { agentRepository } from "@repositories/agent.repository"
import { logger } from "@utils/logger"

function formatInteractionStatusCard(params: {
	prefix: string
	config: AgentInteractionConfig
	headline?: string
}): string {
	const { prefix, config, headline } = params
	const buttonsLabel = config.interactiveButtonsEnabled
		? "✅ ON (Interactive Buttons + Auto Legacy Fallback)"
		: "📜 OFF (Classic Legacy Text Mode)"
	const panelLabel =
		config.panelUpdateMode === "hybrid"
			? "🔄 HYBRID (Auto-Replace Old Panels / Edit Text < 14m)"
			: "➕ NEW (Send Fresh Messages Only)"

	const lines: string[] = []
	if (headline) {
		lines.push(headline, "")
	}
	lines.push(
		"🎛️ *Agent Command UI & Panel Mode*",
		"",
		`• *Interactive Buttons:* ${buttonsLabel}`,
		`• *Panel Anti-Clutter Mode:* ${panelLabel}`,
		"",
		"🛠️ *Quick Text Commands (Always Works):*",
		`• \`${prefix}buttonmode on\` — Enable interactive buttons`,
		`• \`${prefix}buttonmode off\` (or \`legacy\`) — Force classic text mode`,
		`• \`${prefix}buttonmode hybrid\` (or \`edit\`) — Edit text / replace old button panels`,
		`• \`${prefix}buttonmode new\` — Always append new messages`,
		`• \`${prefix}buttonmode reset\` — Restore defaults (Buttons ON + Hybrid)`,
	)
	return lines.join("\n")
}

async function replyButtonModePanel(
	ctx: CommandContext,
	config: AgentInteractionConfig,
	headline?: string,
): Promise<void> {
	const p = ctx.prefix
	const legacyText = formatInteractionStatusCard({
		prefix: p,
		config,
		headline,
	})

	await sendCommandMenu(ctx, {
		flowKey: "buttonmode",
		legacyContent: legacyText,
		interactivePayload: {
			interactive: {
				header: {
					title: "Hoshino Command UI Mode",
					subtitle: `Buttons: ${config.interactiveButtonsEnabled ? "ON" : "LEGACY"} • Panel: ${config.panelUpdateMode.toUpperCase()}`,
				},
				body: legacyText,
				footer: "Owner Control — Synced with Web Console Settings",
				nativeFlow: {
					buttons: [
						{
							type: "quick_reply",
							id: `${p}buttonmode ${config.interactiveButtonsEnabled ? "off" : "on"}`,
							text: config.interactiveButtonsEnabled
								? "📜 Switch Legacy OFF"
								: "✅ Enable Buttons ON",
						},
						{
							type: "quick_reply",
							id: `${p}buttonmode ${config.panelUpdateMode === "hybrid" ? "new" : "hybrid"}`,
							text:
								config.panelUpdateMode === "hybrid"
									? "➕ Switch New Msgs"
									: "🔄 Enable Hybrid Edit",
						},
						{
							type: "quick_reply",
							id: `${p}btntest quick`,
							text: "🧪 Test .btntest",
						},
					],
				},
			},
		},
	})
}

export type ButtonModeMutation =
	| { action: "status" }
	| {
			action: "update"
			patch: Partial<AgentInteractionConfig>
			headline: string
	  }
	| { action: "invalid"; rawArg: string }

/**
 * Maps text arguments for `.buttonmode` cleanly to database patches or status inspection.
 */
export function parseButtonModeAction(rawArg?: string): ButtonModeMutation {
	const clean = (rawArg || "").trim().toLowerCase()
	if (!clean || ["status", "info", "help"].includes(clean)) {
		return { action: "status" }
	}
	if (
		["on", "enable", "enabled", "interactive", "buttons", "button"].includes(
			clean,
		)
	) {
		return {
			action: "update",
			patch: { interactiveButtonsEnabled: true },
			headline:
				"✅ *Interactive Buttons ENABLED* (with automatic Legacy fallback on error).",
		}
	}
	if (["off", "disable", "disabled", "legacy", "text"].includes(clean)) {
		return {
			action: "update",
			patch: { interactiveButtonsEnabled: false },
			headline:
				"📜 *Legacy Text Mode ENABLED* — interactive menus disabled for this agent.",
		}
	}
	if (["hybrid", "edit", "replace", "clean", "compact"].includes(clean)) {
		return {
			action: "update",
			patch: { panelUpdateMode: "hybrid" },
			headline:
				"🔄 *Hybrid Anti-Clutter Mode ENABLED* — edits text menus in-place (< 14m) and replaces stale button panels.",
		}
	}
	if (["new", "normal", "append", "stack"].includes(clean)) {
		return {
			action: "update",
			patch: { panelUpdateMode: "new" },
			headline:
				"➕ *Standard Message Mode ENABLED* — menu updates send fresh messages without editing or deleting.",
		}
	}
	if (["reset", "default"].includes(clean)) {
		return {
			action: "update",
			patch: {
				interactiveButtonsEnabled: true,
				panelUpdateMode: "hybrid",
			},
			headline:
				"♻️ *UI Mode Reset to Default* (Buttons ON + Hybrid Edit/Replace).",
		}
	}
	return { action: "invalid", rawArg: clean }
}

const command: ICommand = {
	name: ["buttonmode", "btnmode", "uimode"],
	category: "owner",
	description:
		"Toggle interactive button menus vs Legacy text mode and Hybrid edit/replace panel behavior for this agent",
	usage: [
		"buttonmode",
		"buttonmode on",
		"buttonmode off",
		"buttonmode legacy",
		"buttonmode hybrid",
		"buttonmode new",
		"buttonmode reset",
	],
	access: "owner",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const parsed = parseButtonModeAction(args[0])

		try {
			if (parsed.action === "invalid") {
				await ctx.reply(
					`❌ Unknown option *"${parsed.rawArg}"*.\nUse \`${ctx.prefix}buttonmode on|off|legacy|hybrid|new|reset\``,
				)
				return
			}

			if (parsed.action === "status") {
				const current = await resolveAgentInteractionConfig(ctx.agentId)
				await replyButtonModePanel(ctx, current)
				return
			}

			const updated = await agentRepository.updateAgent(
				ctx.agentId,
				parsed.patch,
			)
			const nextConfig: AgentInteractionConfig = {
				interactiveButtonsEnabled: updated?.interactiveButtonsEnabled ?? true,
				panelUpdateMode: updated?.panelUpdateMode === "new" ? "new" : "hybrid",
			}
			await replyButtonModePanel(ctx, nextConfig, parsed.headline)
		} catch (error) {
			logger.error(
				"/commands/owner/buttonmode.ts",
				`[${ctx.agentId}] Failed updating button mode: ${error}`,
				error,
			)
			await ctx.reply(`❌ Failed updating button mode: ${error}`)
		}
	},
}

export default command
