import { describe, expect, test } from "bun:test"
import type { CommandContext } from "@customTypes/command"
import type { AnyMessageContent, WAMessage, WASocket } from "baileys"
import { WAMessageStatus } from "baileys"
import { parseButtonModeAction } from "../src/commands/owner/buttonmode"
import { buildHelpMenuQuickButtons } from "../src/commands/utility/help"
import {
	buildPanelCacheKey,
	type CommandMenuDeps,
	canEditPanelInPlace,
	extractPlainTextFromContent,
	handleInteractiveSendNackFallback,
	normalizePanelUpdateMode,
	type PanelTrackerStore,
	type PendingAckStore,
	type PendingInteractiveAckEntry,
	sendCommandMenu,
	type TrackedPanelEntry,
	truncateButtonLabel,
	WHATSAPP_EDIT_WINDOW_MS,
} from "../src/modules/baileys/utils/commandMenuPanel"

function createMemoryPanelStore(): PanelTrackerStore {
	const map = new Map<string, TrackedPanelEntry>()
	return {
		get: (key) => map.get(key),
		set: (key, entry) => {
			map.set(key, entry)
		},
		delete: (key) => {
			map.delete(key)
		},
	}
}

function createMemoryPendingAckStore(): PendingAckStore {
	const map = new Map<string, PendingInteractiveAckEntry>()
	return {
		get: (key) => map.get(key),
		set: (key, entry) => {
			map.set(key, entry)
		},
		take: (key) => {
			const entry = map.get(key)
			if (entry) {
				map.delete(key)
			}
			return entry
		},
	}
}

interface RecordedCall {
	kind: "reply" | "sock_send"
	payload: AnyMessageContent
}

function createMockCtx(overrides?: {
	agentId?: string
	jid?: string
	senderJid?: string
	failInteractive?: boolean
	failEdit?: boolean
}): {
	ctx: CommandContext
	calls: RecordedCall[]
} {
	const calls: RecordedCall[] = []
	let replySeq = 0
	let sockSeq = 0
	const agentId = overrides?.agentId ?? "hoshino-main"
	const jid = overrides?.jid ?? "120363000111222@g.us"
	const senderJid = overrides?.senderJid ?? "628111222333@s.whatsapp.net"

	const makeSentMsg = (id: string): WAMessage =>
		({
			key: {
				remoteJid: jid,
				fromMe: true,
				id,
			},
		}) as WAMessage

	const sock = {
		sendMessage: async (_targetJid: string, content: AnyMessageContent) => {
			calls.push({ kind: "sock_send", payload: content })
			if (overrides?.failEdit && "edit" in content && content.edit) {
				throw new Error("Simulated MESSAGE_EDIT failure")
			}
			sockSeq += 1
			return makeSentMsg(`SOCK_${sockSeq}`)
		},
	} as unknown as WASocket

	const ctx: CommandContext = {
		agentId,
		sock,
		rawMsg: {
			key: { remoteJid: jid, fromMe: false, id: "INCOMING_1" },
		} as WAMessage,
		jid,
		senderJid,
		pushName: "Sensei",
		isGroup: jid.endsWith("@g.us"),
		body: ".help",
		prefix: ".",
		commandName: "help",
		args: [],
		messageType: "text",
		reply: async (content) => {
			const payload: AnyMessageContent =
				typeof content === "string" ? { text: content } : content
			calls.push({ kind: "reply", payload })
			if (
				overrides?.failInteractive &&
				("interactive" in payload ||
					"list" in payload ||
					"replyButtons" in payload)
			) {
				throw new Error("Simulated Baileys <biz> send rejection")
			}
			replySeq += 1
			return makeSentMsg(`BOT_${replySeq}`)
		},
		getOwnerRole: async () => "owner",
		getGroupMetadata: async () => null,
		getSenderAdminStatus: async () => ({ isAdmin: true, isBotAdmin: false }),
		getQuotedMessage: async () => null,
		getMediaBuffer: async () => null,
		getGroupInviteCode: async () => null,
		getProfilePicUrl: async () => null,
		getMentions: async () => [],
		getBusinessProfile: async () => null,
		getNewsletterMetadata: async () => null,
		getPollVotes: async () => null,
	}

	return { ctx, calls }
}

describe("CommandMenuPanel & ButtonMode Engine", () => {
	test("parseButtonModeAction parses owner toggles, hybrid/edit aliases, and invalid inputs", () => {
		expect(parseButtonModeAction(undefined)).toEqual({ action: "status" })
		expect(parseButtonModeAction("status")).toEqual({ action: "status" })

		const enable = parseButtonModeAction("on")
		expect(enable.action).toBe("update")
		if (enable.action === "update") {
			expect(enable.patch.interactiveButtonsEnabled).toBe(true)
		}

		const legacy = parseButtonModeAction("legacy")
		expect(legacy.action).toBe("update")
		if (legacy.action === "update") {
			expect(legacy.patch.interactiveButtonsEnabled).toBe(false)
		}

		const hybridEdit = parseButtonModeAction("edit")
		expect(hybridEdit.action).toBe("update")
		if (hybridEdit.action === "update") {
			expect(hybridEdit.patch.panelUpdateMode).toBe("hybrid")
		}

		const appendNew = parseButtonModeAction("new")
		expect(appendNew.action).toBe("update")
		if (appendNew.action === "update") {
			expect(appendNew.patch.panelUpdateMode).toBe("new")
		}

		const reset = parseButtonModeAction("reset")
		expect(reset.action).toBe("update")
		if (reset.action === "update") {
			expect(reset.patch).toEqual({
				interactiveButtonsEnabled: true,
				panelUpdateMode: "hybrid",
			})
		}

		expect(parseButtonModeAction("unknown_flag")).toEqual({
			action: "invalid",
			rawArg: "unknown_flag",
		})
	})

	test("pure helpers normalize mode, truncate labels, extract plain text, and isolate cache keys", () => {
		expect(normalizePanelUpdateMode("new")).toBe("new")
		expect(normalizePanelUpdateMode("hybrid")).toBe("hybrid")
		expect(normalizePanelUpdateMode("invalid")).toBe("hybrid")

		expect(truncateButtonLabel("Tentu saja,\n aku ikut!", 16)).toBe(
			"Tentu saja, aku…",
		)
		expect(extractPlainTextFromContent("hello")).toBe("hello")
		expect(extractPlainTextFromContent({ text: "menu text" })).toBe("menu text")
		expect(
			extractPlainTextFromContent({
				image: Buffer.from("x"),
				caption: "not plain",
			}),
		).toBeNull()

		const userAKey = buildPanelCacheKey({
			agentId: "a1",
			chatJid: "123@g.us",
			flowKey: "help",
			scope: "user",
			senderJid: "628111:2@s.whatsapp.net",
		})
		const userBKey = buildPanelCacheKey({
			agentId: "a1",
			chatJid: "123@g.us",
			flowKey: "help",
			scope: "user",
			senderJid: "628222@s.whatsapp.net",
		})
		expect(userAKey).toBe("a1:123@g.us:help:628111@s.whatsapp.net")
		expect(userAKey).not.toBe(userBKey)
	})

	test("canEditPanelInPlace enforces hybrid mode, plain-text constraint, and 14m window", () => {
		const baseEntry: TrackedPanelEntry = {
			key: { remoteJid: "123@g.us", fromMe: true, id: "MSG_1" },
			isInteractive: false,
			isPlainText: true,
			createdAt: 100_000,
			cacheKey: "k",
			cleanupPreviousOnReplace: true,
		}

		expect(
			canEditPanelInPlace({
				prev: baseEntry,
				nextPlainText: "updated",
				panelUpdateMode: "hybrid",
				now: 100_000 + WHATSAPP_EDIT_WINDOW_MS - 1,
			}),
		).toBe(true)

		expect(
			canEditPanelInPlace({
				prev: baseEntry,
				nextPlainText: "updated",
				panelUpdateMode: "hybrid",
				now: 100_000 + WHATSAPP_EDIT_WINDOW_MS,
			}),
		).toBe(false)

		expect(
			canEditPanelInPlace({
				prev: { ...baseEntry, isInteractive: true },
				nextPlainText: "updated",
				panelUpdateMode: "hybrid",
				now: 100_050,
			}),
		).toBe(false)

		expect(
			canEditPanelInPlace({
				prev: baseEntry,
				nextPlainText: "updated",
				panelUpdateMode: "new",
				now: 100_050,
			}),
		).toBe(false)
	})

	test("interactive ON + send error triggers automatic legacy fallback & tracks analytics", async () => {
		const panelStore = createMemoryPanelStore()
		const trackedEvents: string[] = []
		const { ctx, calls } = createMockCtx({ failInteractive: true })

		const result = await sendCommandMenu(
			ctx,
			{
				flowKey: "help",
				interactivePayload: {
					interactive: {
						body: "Interactive Hub",
						nativeFlow: {
							buttons: [{ type: "quick_reply", id: ".ping", text: "Ping" }],
						},
					},
				},
				legacyContent: "Classic Legacy Menu Text",
			},
			{
				getConfig: async () => ({
					interactiveButtonsEnabled: true,
					panelUpdateMode: "hybrid",
				}),
				panelStore,
				trackAnalytics: (e) => trackedEvents.push(e.eventName),
			},
		)

		expect(result.deliveryMode).toBe("legacy_fallback")
		expect(result.action).toBe("sent")
		expect(calls.length).toBe(2)
		expect(calls[1]?.payload).toEqual({ text: "Classic Legacy Menu Text" })
		expect(trackedEvents).toContain("interactive_menu_fallback")
	})

	test("Legacy OFF + hybrid edits existing plain-text panel in-place within window and falls back when expired", async () => {
		let nowMs = 1_000_000
		const panelStore = createMemoryPanelStore()
		const dbPatches: string[] = []
		const wsBroadcasts: string[] = []
		const { ctx, calls } = createMockCtx()

		const deps: CommandMenuDeps = {
			getConfig: async () => ({
				interactiveButtonsEnabled: false,
				panelUpdateMode: "hybrid",
			}),
			panelStore,
			patchMessage: async (_agentId, msgId, patcher) => {
				dbPatches.push(msgId)
				return { id: msgId, ...patcher({ content: {} }) }
			},
			broadcastUpdate: (ev) => wsBroadcasts.push(ev.type),
			now: () => nowMs,
		}

		// First invocation sends fresh text panel
		const first = await sendCommandMenu(
			ctx,
			{
				flowKey: "help",
				interactivePayload: {
					list: { buttonText: "Menu", body: "Menu", sections: [] },
				},
				legacyContent: "Page 1 Help",
			},
			deps,
		)
		expect(first.deliveryMode).toBe("legacy_setting")
		expect(first.action).toBe("sent")
		expect(first.sent?.key.id).toBe("BOT_1")

		// Second invocation 10 seconds later edits BOT_1 in place
		nowMs += 10_000
		const second = await sendCommandMenu(
			ctx,
			{
				flowKey: "help",
				interactivePayload: {
					list: { buttonText: "Menu", body: "Menu", sections: [] },
				},
				legacyContent: "Page 2 Help",
			},
			deps,
		)
		expect(second.action).toBe("edited")
		expect(calls[1]?.kind).toBe("sock_send")
		expect(
			(calls[1]?.payload as { edit?: { id?: string } } | undefined)?.edit?.id,
		).toBe("BOT_1")
		expect(dbPatches).toEqual(["BOT_1"])
		expect(wsBroadcasts).toEqual(["message_update"])

		// Third invocation past 14 minutes sends fresh message cleanly
		nowMs = 1_000_000 + WHATSAPP_EDIT_WINDOW_MS + 1000
		const third = await sendCommandMenu(
			ctx,
			{
				flowKey: "help",
				interactivePayload: {
					list: { buttonText: "Menu", body: "Menu", sections: [] },
				},
				legacyContent: "Page 3 Help",
			},
			deps,
		)
		expect(third.action).toBe("sent")
		expect(third.sent?.key.id).toBe("BOT_2")
	})

	test("Interactive ON + hybrid replaces previous interactive panel after sending new one and isolates group users", async () => {
		const panelStore = createMemoryPanelStore()
		const dbDeleted: string[] = []

		const sharedDeps: CommandMenuDeps = {
			getConfig: async () => ({
				interactiveButtonsEnabled: true,
				panelUpdateMode: "hybrid",
			}),
			panelStore,
			patchMessage: async (_agentId, msgId, patcher) => {
				dbDeleted.push(msgId)
				return { id: msgId, ...patcher({ content: {} }) }
			},
			broadcastUpdate: () => {},
		}

		const userA = createMockCtx({ senderJid: "628111111111@s.whatsapp.net" })
		const userB = createMockCtx({ senderJid: "628222222222@s.whatsapp.net" })

		const spec = {
			flowKey: "help",
			interactivePayload: {
				interactive: {
					body: "Category Menu",
					nativeFlow: {
						buttons: [
							{ type: "quick_reply" as const, id: ".help all", text: "All" },
						],
					},
				},
			},
			legacyContent: "Legacy Help",
		}

		const a1 = await sendCommandMenu(userA.ctx, spec, sharedDeps)
		expect(a1.action).toBe("sent")
		expect(a1.sent?.key.id).toBe("BOT_1")

		// User B opening menu in same group does NOT delete User A's panel
		const b1 = await sendCommandMenu(userB.ctx, spec, sharedDeps)
		expect(b1.action).toBe("sent")
		expect(userB.calls.length).toBe(1)

		// User A navigating again replaces A1 (sends BOT_2 first, then deletes BOT_1)
		const a2 = await sendCommandMenu(userA.ctx, spec, sharedDeps)
		expect(a2.action).toBe("replaced")
		expect(a2.sent?.key.id).toBe("BOT_2")
		expect(userA.calls[1]?.kind).toBe("reply")
		expect(userA.calls[2]?.kind).toBe("sock_send")
		expect(
			(userA.calls[2]?.payload as { delete?: { id?: string } } | undefined)
				?.delete?.id,
		).toBe("BOT_1")
		expect(dbDeleted).toEqual(["BOT_1"])
	})

	test("new mode and cleanupPreviousOnReplace=false preserve prior panels without deleting", async () => {
		const panelStore = createMemoryPanelStore()
		const { ctx, calls } = createMockCtx()

		const spec = {
			flowKey: "momotalk",
			cleanupPreviousOnReplace: false,
			interactivePayload: {
				interactive: {
					body: "MomoTalk Prompt",
					nativeFlow: {
						buttons: [
							{ type: "quick_reply" as const, id: ".momo 1", text: "1" },
						],
					},
				},
			},
			legacyContent: "MomoTalk Legacy",
		}

		await sendCommandMenu(ctx, spec, {
			getConfig: async () => ({
				interactiveButtonsEnabled: true,
				panelUpdateMode: "hybrid",
			}),
			panelStore,
		})
		const second = await sendCommandMenu(ctx, spec, {
			getConfig: async () => ({
				interactiveButtonsEnabled: true,
				panelUpdateMode: "new",
			}),
			panelStore,
		})

		expect(second.action).toBe("sent")
		expect(calls.every((c) => c.kind === "reply")).toBe(true)
	})

	test("Legacy OFF + hybrid gracefully falls back to a new text reply if WhatsApp rejects MESSAGE_EDIT", async () => {
		const panelStore = createMemoryPanelStore()
		const { ctx } = createMockCtx({ failEdit: true })
		const deps: CommandMenuDeps = {
			getConfig: async () => ({
				interactiveButtonsEnabled: false,
				panelUpdateMode: "hybrid",
			}),
			panelStore,
			now: () => 500_000,
		}

		const first = await sendCommandMenu(
			ctx,
			{
				flowKey: "help",
				interactivePayload: {
					list: { buttonText: "Menu", body: "Menu", sections: [] },
				},
				legacyContent: "Help V1",
			},
			deps,
		)
		expect(first.sent?.key.id).toBe("BOT_1")

		const second = await sendCommandMenu(
			ctx,
			{
				flowKey: "help",
				interactivePayload: {
					list: { buttonText: "Menu", body: "Menu", sections: [] },
				},
				legacyContent: "Help V2",
			},
			deps,
		)
		expect(second.deliveryMode).toBe("legacy_setting")
		expect(second.action).toBe("sent")
		expect(second.sent?.key.id).toBe("BOT_2")
	})

	test("buildHelpMenuQuickButtons caps nativeFlow quick_reply buttons <= 10 and keeps full/owner actions", () => {
		const nonOwnerBtns = buildHelpMenuQuickButtons({
			sortedCategories: [
				"bluearchive",
				"downloaders",
				"waifuimages",
				"utility",
				"group",
			],
			prefix: ".",
			isOwnerOrMaster: false,
		})
		expect(nonOwnerBtns.length).toBe(6)
		expect(nonOwnerBtns.some((b) => b.id === ".help all")).toBe(true)
		expect(nonOwnerBtns.some((b) => b.id === ".buttonmode")).toBe(false)

		const overflowOwnerBtns = buildHelpMenuQuickButtons({
			sortedCategories: [
				"c1",
				"c2",
				"c3",
				"c4",
				"c5",
				"c6",
				"c7",
				"c8",
				"c9",
				"c10",
			],
			prefix: "!",
			isOwnerOrMaster: true,
		})
		expect(overflowOwnerBtns.length).toBe(10)
		expect(overflowOwnerBtns.some((b) => b.id === "!help all")).toBe(true)
		expect(overflowOwnerBtns.some((b) => b.id === "!buttonmode")).toBe(true)
	})

	test("async NACK (WAMessageStatus.ERROR 479) sends legacy fallback once, emits analytics, and replaces cached panel", async () => {
		const panelStore = createMemoryPanelStore()
		const pendingAckStore = createMemoryPendingAckStore()
		const fallbackEvents: Array<Record<string, unknown>> = []
		const { ctx, calls } = createMockCtx()

		const deps: CommandMenuDeps = {
			getConfig: async () => ({
				interactiveButtonsEnabled: true,
				panelUpdateMode: "hybrid",
			}),
			panelStore,
			pendingAckStore,
			trackAnalytics: (e) => {
				fallbackEvents.push({
					eventName: e.eventName,
					...(e.params ?? {}),
				})
			},
		}

		const dispatched = await sendCommandMenu(
			ctx,
			{
				flowKey: "help",
				interactivePayload: {
					interactive: {
						body: "Menu",
						nativeFlow: {
							buttons: [{ type: "quick_reply", id: ".help all", text: "All" }],
						},
					},
				},
				legacyContent: "Classic Legacy Help Fallback",
			},
			deps,
		)

		expect(dispatched.deliveryMode).toBe("interactive")
		const rejectedId = dispatched.sent?.key.id ?? ""
		expect(rejectedId).toBe("BOT_1")

		const handled = await handleInteractiveSendNackFallback(
			{
				agentId: ctx.agentId,
				sock: ctx.sock,
				key: { remoteJid: ctx.jid, fromMe: true, id: rejectedId },
				status: WAMessageStatus.ERROR,
				stubParameters: ["479"],
			},
			deps,
		)

		expect(handled).toBe(true)
		expect(calls.length).toBe(2)
		expect(calls[1]?.kind).toBe("sock_send")
		expect(calls[1]?.payload).toEqual({ text: "Classic Legacy Help Fallback" })
		expect(fallbackEvents.length).toBe(1)
		expect(fallbackEvents[0]?.reason).toBe("async_nack_479")

		const cacheKey = buildPanelCacheKey({
			agentId: ctx.agentId,
			chatJid: ctx.jid,
			flowKey: "help",
			scope: "user",
			senderJid: ctx.senderJid,
		})
		const trackedAfter = panelStore.get(cacheKey)
		expect(trackedAfter?.isInteractive).toBe(false)
		expect(trackedAfter?.isPlainText).toBe(true)
		expect(trackedAfter?.key.id).toBe("SOCK_1")

		// Second duplicate NACK for same msgId is ignored safely
		const duplicateHandled = await handleInteractiveSendNackFallback(
			{
				agentId: ctx.agentId,
				sock: ctx.sock,
				key: { remoteJid: ctx.jid, fromMe: true, id: rejectedId },
				status: WAMessageStatus.ERROR,
				stubParameters: ["479"],
			},
			deps,
		)
		expect(duplicateHandled).toBe(false)
	})
})
