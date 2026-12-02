import { describe, expect, test } from "bun:test"
import type { WASocket } from "baileys"
import {
	executePrivacyOrAutomationUpdate,
	formatPrivacySummaryCard,
	getPresenceModeForCommand,
	syncWhatsAppBlockStatus,
} from "../src/modules/baileys/utils/socketAutomations"

describe("Socket, Call, Privacy, Presence & Status Automations", () => {
	test("getPresenceModeForCommand picks recording for audio commands and composing otherwise", () => {
		expect(getPresenceModeForCommand("soundsticker")).toBe("recording")
		expect(getPresenceModeForCommand("tovn")).toBe("recording")
		expect(getPresenceModeForCommand("toaudio")).toBe("recording")
		expect(getPresenceModeForCommand("spotify")).toBe("recording")
		expect(getPresenceModeForCommand("ai")).toBe("composing")
		expect(getPresenceModeForCommand("poll")).toBe("composing")
	})

	test("executePrivacyOrAutomationUpdate validates and dispatches WhatsApp RPC and automation toggles", async () => {
		const calls: Array<{ fn: string; value: unknown }> = []
		const mockSock = {
			updateLastSeenPrivacy: async (v: string) => {
				calls.push({ fn: "lastseen", value: v })
			},
			updateOnlinePrivacy: async (v: string) => {
				calls.push({ fn: "online", value: v })
			},
			updateProfilePicturePrivacy: async (v: string) => {
				calls.push({ fn: "pp", value: v })
			},
			updateStatusPrivacy: async (v: string) => {
				calls.push({ fn: "status", value: v })
			},
			updateReadReceiptsPrivacy: async (v: string) => {
				calls.push({ fn: "readreceipts", value: v })
			},
			updateGroupsAddPrivacy: async (v: string) => {
				calls.push({ fn: "groups", value: v })
			},
			updateCallPrivacy: async (v: string) => {
				calls.push({ fn: "call", value: v })
			},
			updateDefaultDisappearingMode: async (v: number) => {
				calls.push({ fn: "disappearing", value: v })
			},
		} as unknown as WASocket

		const waRes = await executePrivacyOrAutomationUpdate(
			mockSock,
			"lastseen",
			"contacts",
		)
		expect(waRes.kind).toBe("whatsapp")

		await executePrivacyOrAutomationUpdate(mockSock, "disappearing", "7d")
		await executePrivacyOrAutomationUpdate(mockSock, "call", "known")
		expect(calls).toEqual([
			{ fn: "lastseen", value: "contacts" },
			{ fn: "disappearing", value: 604800 },
			{ fn: "call", value: "known" },
		])

		const antiCallRes = await executePrivacyOrAutomationUpdate(
			mockSock,
			"anticall",
			"on",
		)
		expect(antiCallRes).toEqual({
			kind: "automation",
			patch: { antiCallEnabled: true },
			message: expect.stringContaining("Anti-Call Auto-Reject"),
		})

		const reactRes = await executePrivacyOrAutomationUpdate(
			mockSock,
			"reactstatus",
			"🔥",
		)
		expect(reactRes).toEqual({
			kind: "automation",
			patch: { autoReactStatusEmoji: "🔥", autoReadStatus: true },
			message: expect.stringContaining("🔥"),
		})

		const reactOffRes = await executePrivacyOrAutomationUpdate(
			mockSock,
			"reactstatus",
			"off",
		)
		expect(reactOffRes).toEqual({
			kind: "automation",
			patch: { autoReactStatusEmoji: null },
			message: expect.stringContaining("disabled"),
		})

		await expect(
			executePrivacyOrAutomationUpdate(mockSock, "lastseen", "invalid"),
		).rejects.toThrow()
		await expect(
			executePrivacyOrAutomationUpdate(mockSock, "unknown_key", "on"),
		).rejects.toThrow()
	})

	test("syncWhatsAppBlockStatus normalizes PNs, maps LIDs, and skips group JIDs", async () => {
		const blockActions: Array<{ jid: string; action: string }> = []
		const mockSock = {
			signalRepository: {
				lidMapping: {
					getPNForLID: async (lid: string) =>
						lid === "999888@lid" ? "628111222333@s.whatsapp.net" : null,
				},
			},
			updateBlockStatus: async (jid: string, action: "block" | "unblock") => {
				blockActions.push({ jid, action })
			},
		} as unknown as WASocket

		const applied = await syncWhatsAppBlockStatus(
			mockSock,
			["120363000@g.us", "999888@lid", "628555666777@s.whatsapp.net"],
			"block",
		)

		expect(applied).toEqual([
			"628111222333@s.whatsapp.net",
			"628555666777@s.whatsapp.net",
		])
		expect(blockActions).toEqual([
			{ jid: "628111222333@s.whatsapp.net", action: "block" },
			{ jid: "628555666777@s.whatsapp.net", action: "block" },
		])
	})

	test("formatPrivacySummaryCard formats WA privacy settings and agent automation state cleanly", () => {
		const text = formatPrivacySummaryCard({
			waPrivacy: {
				last: "contacts",
				online: "match_last_seen",
				profile: "all",
				status: "contacts",
				readreceipts: "none",
				groupadd: "contacts",
				calladd: "known",
			},
			blockedCount: 3,
			agentSettings: {
				antiCallEnabled: true,
				antiCallAutoBlacklist: true,
				autoRead: false,
				typingIndicator: true,
				autoReadStatus: true,
				autoReactStatusEmoji: "❤️",
			},
		})

		expect(text).toContain("Last Seen:* `contacts`")
		expect(text).toContain("Blocked Contacts:* *3*")
		expect(text).toContain("Anti-Call Reject:* ✅ ON")
		expect(text).toContain("Auto-React Status:* ❤️")
	})
})
