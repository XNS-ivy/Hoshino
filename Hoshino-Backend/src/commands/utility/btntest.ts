import type { CommandContext, ICommand } from "@customTypes/command"
import { sendCommandMenu } from "@modules/baileys/utils/commandMenuPanel"
import { sleepMs } from "@utils/androidShim"
import { processImage } from "@utils/imageProcessor"
import { logger } from "@utils/logger"
import type { AnyMessageContent, InteractiveResponse } from "baileys"

export type ButtonTestVariant =
	| "quick"
	| "cta"
	| "list"
	| "singleselect"
	| "legacy"
	| "carousel"
	| "all"
	| "ack"
	| "help"

const VARIANT_ALIASES: Record<string, ButtonTestVariant> = {
	quick: "quick",
	native: "quick",
	quickreply: "quick",
	cta: "cta",
	url: "cta",
	list: "list",
	menu: "list",
	singleselect: "singleselect",
	sheet: "singleselect",
	legacy: "legacy",
	reply: "legacy",
	replybuttons: "legacy",
	carousel: "carousel",
	cards: "carousel",
	all: "all",
	suite: "all",
	ack: "ack",
	callback: "ack",
	help: "help",
	matrix: "help",
}

/**
 * Resolves a `.btntest` subcommand or alias cleanly with `"quick"` as the default variant.
 */
export function parseButtonTestVariant(rawArg?: string): ButtonTestVariant {
	const clean = (rawArg || "").trim().toLowerCase()
	if (!clean) return "quick"
	return VARIANT_ALIASES[clean] ?? "help"
}

/**
 * Formats diagnostic details returned when a user clicks a test button or triggers `btntest ack`.
 */
export function formatInteractiveAckCard(params: {
	tag: string
	prefix: string
	interactiveResponse?: InteractiveResponse
}): string {
	const { tag, prefix, interactiveResponse } = params
	const lines = [
		"✅ *Button Callback Verified!*",
		"",
		`• Tag: \`${tag || "none"}\``,
	]

	if (interactiveResponse) {
		lines.push(`• Reply Type: \`${interactiveResponse.type}\``)
		lines.push(`• Button ID: \`${interactiveResponse.id || "-"}\``)

		const displayLabel =
			("text" in interactiveResponse ? interactiveResponse.text : undefined) ||
			("title" in interactiveResponse ? interactiveResponse.title : undefined)
		if (displayLabel) {
			lines.push(`• Display Label: *${displayLabel}*`)
		}
		if (interactiveResponse.quotedId) {
			lines.push(`• Quoted Msg ID: \`${interactiveResponse.quotedId}\``)
		}
		if (
			interactiveResponse.type === "template" &&
			interactiveResponse.carouselCardIndex !== undefined
		) {
			lines.push(
				`• Carousel Card Index: \`${interactiveResponse.carouselCardIndex}\``,
			)
		}
		if (interactiveResponse.type === "native_flow") {
			lines.push(`• Flow Name: \`${interactiveResponse.name}\``)
		}
	} else {
		lines.push(
			"• Trigger Source: *Manual text* (tap an interactive button to verify native reply parsing)",
		)
	}

	lines.push("", `💡 Try another variant: \`${prefix}btntest help\``)
	return lines.join("\n")
}

async function buildCarouselBannerBuffer(
	r: number,
	g: number,
	b: number,
): Promise<Buffer> {
	return await processImage({
		create: {
			width: 640,
			height: 320,
			channels: 3,
			background: { r, g, b },
		},
	})
		.png()
		.toBuffer()
}

async function dispatchProbeMenu(params: {
	ctx: CommandContext
	variant: Exclude<ButtonTestVariant, "ack" | "help" | "all">
	interactivePayload: AnyMessageContent
	trackPanel: boolean
}): Promise<void> {
	const { ctx, variant, interactivePayload, trackPanel } = params
	const p = ctx.prefix
	const legacyNotice =
		`📜 *Legacy Mode Active / Button Fallback (${variant})*\n\n` +
		`Interactive buttons are currently OFF (or fell back to text) for this agent.\n` +
		`• Run \`${p}buttonmode on\` as Bot Owner to test interactive rendering.\n` +
		`• Callback check command: \`${p}btntest ack ${variant}_fallback\``

	await sendCommandMenu(ctx, {
		flowKey: "btntest",
		trackPanel,
		cleanupPreviousOnReplace: trackPanel,
		interactivePayload,
		legacyContent: legacyNotice,
	})
}

async function sendVariant(
	variant: Exclude<ButtonTestVariant, "ack" | "help" | "all">,
	ctx: CommandContext,
	trackPanel = true,
): Promise<void> {
	const p = ctx.prefix

	switch (variant) {
		case "quick":
			await dispatchProbeMenu({
				ctx,
				variant,
				trackPanel,
				interactivePayload: {
					interactive: {
						header: {
							title: "Hoshino Button Probe",
							subtitle: "Baileys v7.2.0 nativeFlow quick_reply",
						},
						body: "Tap any quick-reply button below to verify display rendering and automatic command callback dispatch.",
						footer: `Command ready: ${p}btntest <variant>`,
						nativeFlow: {
							buttons: [
								{
									type: "quick_reply",
									id: `${p}btntest ack quick_alpha`,
									text: "🧪 Test Callback",
								},
								{
									type: "quick_reply",
									id: `${p}ping`,
									text: "🏓 Trigger .ping",
								},
								{
									type: "quick_reply",
									id: `${p}btntest help`,
									text: "📋 Button Matrix",
								},
							],
						},
					},
				},
			})
			return

		case "cta":
			await dispatchProbeMenu({
				ctx,
				variant,
				trackPanel,
				interactivePayload: {
					interactive: {
						header: {
							title: "Hoshino CTA Probe",
							subtitle: "Baileys v7.2.0 nativeFlow CTA buttons",
						},
						body: "Call-to-action buttons open a URL, copy text, or dial a test number directly without sending a chat reply.",
						footer:
							"Max 3 CTA buttons per bubble (cannot mix with quick_reply)",
						nativeFlow: {
							buttons: [
								{
									type: "cta_url",
									text: "🌐 Open Baileys Docs",
									url: "https://baileys.wiki",
								},
								{
									type: "cta_copy",
									text: "📋 Copy Test Code",
									code: "HOSHINO-BTN-720",
								},
								{
									type: "cta_call",
									text: "📞 Test Dial (+15550100)",
									phoneNumber: "+15550100",
								},
							],
						},
					},
				},
			})
			return

		case "list":
			await dispatchProbeMenu({
				ctx,
				variant,
				trackPanel,
				interactivePayload: {
					list: {
						title: "Hoshino List Probe",
						body: "Open the dropdown list and pick any option to verify listResponseMessage callback routing.",
						footer: "Classic listMessage (<biz type='single_select'>)",
						buttonText: "📂 Open Test Menu",
						sections: [
							{
								title: "Interactive Callback Checks",
								rows: [
									{
										id: `${p}btntest ack list_row_1`,
										title: "✅ Option 1 — Ack Callback",
										description: "Tests listResponseMessage -> .btntest ack",
									},
									{
										id: `${p}ping`,
										title: "🏓 Option 2 — Trigger .ping",
										description:
											"Tests executing another command from a list row",
									},
								],
							},
							{
								title: "Variant Switcher",
								rows: [
									{
										id: `${p}btntest help`,
										title: "📋 View Button Matrix",
										description: "List all available .btntest modes",
									},
								],
							},
						],
					},
				},
			})
			return

		case "singleselect":
			await dispatchProbeMenu({
				ctx,
				variant,
				trackPanel,
				interactivePayload: {
					interactive: {
						header: { title: "Native single_select Probe" },
						body: "This sends a nativeFlow single_select button. Phone apps open a bottom sheet; WhatsApp Web may ask to view on mobile.",
						footer: "interactive.nativeFlow single_select",
						nativeFlow: {
							buttons: [
								{
									type: "single_select",
									title: "📑 Open Native Sheet",
									sections: [
										{
											title: "Button Actions",
											highlightLabel: "TEST",
											rows: [
												{
													header: "Callback",
													id: `${p}btntest ack native_sheet_1`,
													title: "Run Callback Check",
													description:
														"Verify interactiveResponseMessage payload",
												},
												{
													header: "Diagnostic",
													id: `${p}ping`,
													title: "Run .ping Command",
													description:
														"Execute standard command via native sheet",
												},
											],
										},
									],
								},
							],
						},
					},
				},
			})
			return

		case "legacy":
			await dispatchProbeMenu({
				ctx,
				variant,
				trackPanel,
				interactivePayload: {
					replyButtons: {
						header: { title: "Legacy ReplyButtons Probe" },
						body: "Tests classic buttonsMessage (<biz><buttons/></biz>) compatibility across WA Web, Android, and iOS.",
						footer: "Prefer nativeFlow quick_reply for new menus",
						buttons: [
							{ id: `${p}btntest ack legacy_1`, text: "🔘 Legacy Btn A" },
							{ id: `${p}btntest ack legacy_2`, text: "🔘 Legacy Btn B" },
							{ id: `${p}ping`, text: "🏓 .ping" },
						],
					},
				},
			})
			return

		case "carousel": {
			const [pinkBanner, cyanBanner] = await Promise.all([
				buildCarouselBannerBuffer(244, 114, 182),
				buildCarouselBannerBuffer(56, 189, 248),
			])
			await dispatchProbeMenu({
				ctx,
				variant,
				trackPanel,
				interactivePayload: {
					interactive: {
						header: { title: "Hoshino Carousel Probe" },
						body: "Swipe cards horizontally and test per-card buttons (note carouselCardIndex in callback ack).",
						footer: "interactive.carousel (2 media cards)",
						carousel: {
							cards: [
								{
									header: {
										image: pinkBanner,
										title: "Card 1 — Quick Reply",
									},
									body: "Tests carousel quick_reply with card index tracking.",
									footer: "Hoshino Pink",
									buttons: [
										{
											type: "quick_reply",
											id: `${p}btntest ack carousel_card_0`,
											text: "🧪 Tap Card 1",
										},
									],
								},
								{
									header: {
										image: cyanBanner,
										title: "Card 2 — CTA Link",
									},
									body: "Tests carousel card with a CTA URL button.",
									footer: "Abydos Cyan",
									buttons: [
										{
											type: "cta_url",
											text: "🌐 Open Baileys Wiki",
											url: "https://baileys.wiki",
										},
									],
								},
							],
						},
					},
				},
			})
		}
	}
}

const command: ICommand = {
	name: ["btntest", "testbutton", "testbtn", "buttontest"],
	category: "utility",
	description:
		"Send interactive button test messages (nativeFlow, CTA, list, single_select, legacy, carousel) and verify callback command routing",
	usage: [
		"btntest",
		"btntest quick",
		"btntest cta",
		"btntest list",
		"btntest singleselect",
		"btntest legacy",
		"btntest carousel",
		"btntest all",
	],
	executionTimeout: 45_000,
	execute: async (args: string[], ctx: CommandContext) => {
		const variant = parseButtonTestVariant(args[0])

		try {
			if (variant === "ack") {
				const tag = args.slice(1).join(" ").trim() || "callback"
				const ackText = formatInteractiveAckCard({
					tag,
					prefix: ctx.prefix,
					interactiveResponse: ctx.interactiveResponse,
				})
				await sendCommandMenu(ctx, {
					flowKey: "btntest",
					legacyContent: ackText,
					interactivePayload: {
						interactive: {
							header: { title: "Interactive Callback Verified" },
							body: ackText,
							footer: "Test another variant or return to matrix",
							nativeFlow: {
								buttons: [
									{
										type: "quick_reply",
										id: `${ctx.prefix}btntest quick`,
										text: "🧪 Run Quick Probe",
									},
									{
										type: "quick_reply",
										id: `${ctx.prefix}btntest list`,
										text: "📂 Run List Probe",
									},
									{
										type: "quick_reply",
										id: `${ctx.prefix}btntest help`,
										text: "📋 Button Matrix",
									},
								],
							},
						},
					},
				})
				return
			}

			if (variant === "help") {
				const p = ctx.prefix
				const helpText =
					`🧪 *Interactive Button Test Suite (Baileys v7.2.0)*\n\n` +
					`• *${p}btntest* / *${p}btntest quick* — Native Flow Quick Replies\n` +
					`• *${p}btntest cta* — CTA Buttons (URL, Copy, Call)\n` +
					`• *${p}btntest list* — Classic List Dropdown Menu\n` +
					`• *${p}btntest singleselect* — Native Flow \`single_select\` Sheet (Phone)\n` +
					`• *${p}btntest legacy* — Classic \`replyButtons\`\n` +
					`• *${p}btntest carousel* — 2-Card Media Carousel\n` +
					`• *${p}btntest all* — Send \`quick\`, \`cta\`, \`list\`, and \`legacy\` together\n\n` +
					`_Tip: Tap any test button to verify automatic command dispatch via \`commandLoader\`._`

				await sendCommandMenu(ctx, {
					flowKey: "btntest",
					legacyContent: helpText,
					interactivePayload: {
						interactive: {
							header: { title: "Interactive Button Test Matrix" },
							body: helpText,
							footer: "Select a probe variant below",
							nativeFlow: {
								buttons: [
									{
										type: "quick_reply",
										id: `${p}btntest quick`,
										text: "⚡ Probe Quick",
									},
									{
										type: "quick_reply",
										id: `${p}btntest list`,
										text: "📂 Probe List",
									},
									{
										type: "quick_reply",
										id: `${p}btntest legacy`,
										text: "🔘 Probe Legacy",
									},
								],
							},
						},
					},
				})
				return
			}

			if (variant === "all") {
				const suite: Array<"quick" | "cta" | "list" | "legacy"> = [
					"quick",
					"cta",
					"list",
					"legacy",
				]
				for (const item of suite) {
					await sendVariant(item, ctx, false)
					await sleepMs(350)
				}
				return
			}

			await sendVariant(variant, ctx, true)
		} catch (error) {
			logger.error(
				"/commands/utility/btntest.ts",
				`[${ctx.agentId}] Failed running btntest (${variant}): ${error}`,
				error,
			)
			await ctx.reply(`❌ Failed sending button test (${variant}): ${error}`)
		}
	},
}

export default command
