import { beforeEach, describe, expect, test } from "bun:test"
import type { WAMessage, WASocket } from "baileys"
import {
	detectPassiveAiTrigger,
	isLikelyInteractiveNumericReply,
	stripBotMentions,
} from "../src/modules/baileys/utils/aiMentionTrigger"
import {
	calculateBubbleTypingDelayMs,
	sendSplitAiReplies,
	splitAiReplyIntoBubbles,
} from "../src/modules/baileys/utils/aiMessageSplitter"
import { buildCompactCommandCatalog } from "../src/utils/aiKnowledge"
import {
	buildHoshinoPersonaInstruction,
	clearRecentSignatures,
	detectSignatureInText,
	getRecentSignatures,
	HOSHINO_SIGNATURE_NOISES,
	recordUsedSignature,
	resolveTimeEnvironment,
} from "../src/utils/hoshinoPersona"

describe("Hoshino Full-Throttle AI Persona & Signature Noises", () => {
	beforeEach(() => {
		clearRecentSignatures()
	})

	test("includes curated signature noises & voice lines by variant", () => {
		const phrases = HOSHINO_SIGNATURE_NOISES.map((n) => n.phrase)
		expect(phrases).toContain("Uhee~")
		expect(phrases).toContain("Fuwaa~")
		expect(phrases).toContain("Atsui yo~")
		expect(phrases).toContain("Mendokusai na~")
		expect(phrases).toContain("Ehehe~")
		expect(phrases).toContain("Hmm... hmm... ohiru ne ni~")
		expect(phrases).toContain("Tate da yo, atsumatte.")
		expect(phrases).toContain("Owatta~, jaa yasumo kka.")
	})

	test("tracks recent signatures in a bounded anti-repetition ring buffer", () => {
		recordUsedSignature("grp1", "Uhee~ repot juga nih.")
		recordUsedSignature("grp1", "Atsui yo~ panas banget.")
		recordUsedSignature("grp1", "Fuwaa~ ngantuk berat.")
		recordUsedSignature("grp1", "Ehehe~ makasih Sensei!")

		const recent = getRecentSignatures("grp1")
		expect(recent.length).toBe(3)
		expect(recent).not.toContain("Uhee~")
		expect(recent).toContain("Ehehe~")
	})

	test("detects signature noise phrases cleanly", () => {
		expect(detectSignatureInText("Uhee~ koko demo deban ka...")).not.toBeNull()
		expect(detectSignatureInText("Tidak ada catchphrase di sini.")).toBeNull()
	})

	test("resolves local time environment phases accurately", () => {
		// 2026-12-30T18:30:00Z => 01:30 WIB (dini hari)
		expect(
			resolveTimeEnvironment("Asia/Jakarta", new Date("2026-12-30T18:30:00Z"))
				.phase,
		).toBe("dini hari")
		// 2026-12-30T05:30:00Z => 12:30 WIB (siang)
		expect(
			resolveTimeEnvironment("Asia/Jakarta", new Date("2026-12-30T05:30:00Z"))
				.phase,
		).toBe("siang")
		// Invalid timezone safely falls back to Asia/Jakarta
		expect(
			resolveTimeEnvironment("Invalid/Zone", new Date("2026-12-30T05:30:00Z"))
				.timezone,
		).toBe("Asia/Jakarta")
	})

	test("builds concise full-throttle prompt with quoted boundary & anti-repetition", () => {
		const prompt = buildHoshinoPersonaInstruction({
			mode: "concise",
			passiveMode: true,
			allowBubbleSplit: true,
			maxBubbles: 3,
			recentSignatures: ["Uhee~"],
			commandCatalogText: "• group: kick[admin+botAdmin]: Kick a member",
			quotedContext: "<quoted_message>Halo</quoted_message>",
		})
		expect(prompt).toContain("ATURAN OUTPUT RINGKAS")
		expect(prompt).toContain("Kekaisaran Hirohito")
		expect(prompt).toContain("ANTI-REPETISI")
		expect(prompt).toContain("|||")
		expect(prompt).toContain("<quoted_message>")
		expect(prompt).toContain("kick[admin+botAdmin]")
	})
})

describe("Dynamic Command Catalog", () => {
	test("excludes recursive AI commands and annotates RBAC flags", () => {
		const catalog = buildCompactCommandCatalog([
			{
				name: ["hoshino", "ojisan"],
				category: "bluearchive",
				description: "AI",
			},
			{ name: ["ai", "ask"], category: "utility", description: "AI" },
			{
				name: ["kick"],
				category: "group",
				description: "Remove member",
				inGroupAccess: "admin",
				botAdminRequired: true,
			},
			{
				name: ["blacklist"],
				category: "owner",
				description: "Block user",
				access: "owner",
			},
		])
		expect(catalog).not.toContain("hoshino")
		expect(catalog).not.toContain("utility")
		expect(catalog).toContain("kick[admin+botAdmin]: Remove member")
		expect(catalog).toContain("blacklist[owner]: Block user")
	})
})

describe("Smart Bubble Splitter & Clamped Typing Delay", () => {
	test("splits explicit ||| delimiters and caps max bubbles", () => {
		const bubbles = splitAiReplyIntoBubbles(
			"Uhee~ ganggu banget sih.|||Oji-san ngantuk tau.|||Tapi ya udah deh.|||Sini aku bantu.",
			{ enabled: true, maxBubbles: 3 },
		)
		expect(bubbles).toEqual([
			"Uhee~ ganggu banget sih.",
			"Oji-san ngantuk tau.",
			"Tapi ya udah deh. Sini aku bantu.",
		])
	})

	test("protects ellipsis, abbreviations, decimals, and code blocks", () => {
		expect(
			splitAiReplyIntoBubbles(
				"Uhe... berat juga ya dr. Sensei. Versi 3.14 itu pi, dll. Oke deh!",
				{ enabled: true, maxBubbles: 3 },
			),
		).toEqual([
			"Uhe... berat juga ya dr. Sensei.",
			"Versi 3.14 itu pi, dll. Oke deh!",
		])

		const withCode = "Ini contoh:\n```ts\nconsole.log('a. B')\n```\nSelesai."
		expect(
			splitAiReplyIntoBubbles(withCode, { enabled: true, maxBubbles: 3 }),
		).toEqual([withCode])
	})

	test("clamps typing delay within min/max and remaining budget", () => {
		expect(calculateBubbleTypingDelayMs("Hi")).toBe(700)
		expect(calculateBubbleTypingDelayMs("x".repeat(500))).toBe(2500)
		expect(calculateBubbleTypingDelayMs("x".repeat(500), 900)).toBe(900)
		expect(calculateBubbleTypingDelayMs("Hi", 0)).toBe(0)
	})

	test("sends bubble #1 quoted and subsequent bubbles unquoted with presence updates", async () => {
		const calls: {
			payload: unknown
			opts: unknown
		}[] = []
		const presences: string[] = []
		const saved: { text: string; index: number }[] = []

		const mockSock = {
			sendPresenceUpdate: async (state: string) => {
				presences.push(state)
			},
			sendMessage: async (_jid: string, payload: unknown, opts?: unknown) => {
				calls.push({ payload, opts })
				return { key: { id: `sent_${calls.length}` } } as WAMessage
			},
		} as unknown as WASocket

		const triggerMsg = { key: { id: "u1" } } as WAMessage
		await sendSplitAiReplies({
			sock: mockSock,
			jid: "123@g.us",
			quotedMsg: triggerMsg,
			bubbles: ["Bubble satu.", "Bubble dua."],
			typingIndicator: true,
			sleepImpl: async () => {},
			onBubbleSent: async (_sent, text, index) => {
				saved.push({ text, index })
			},
		})

		expect(calls.length).toBe(2)
		expect(calls[0]?.opts).toEqual({ quoted: triggerMsg })
		expect(calls[1]?.opts).toBeUndefined()
		expect(presences).toEqual(["composing", "composing", "paused"])
		expect(saved).toEqual([
			{ text: "Bubble satu.", index: 0 },
			{ text: "Bubble dua.", index: 1 },
		])
	})
})

describe("Passive AI Trigger Helpers", () => {
	test("strips bot PN & LID mention tokens cleanly", () => {
		expect(
			stripBotMentions("halo @628123456789 ceritakan hirohito @123456789012", [
				"628123456789@s.whatsapp.net",
				"123456789012@lid",
			]),
		).toBe("halo ceritakan hirohito")
	})

	test("avoids hijacking short numeric MomoTalk or quiz replies", () => {
		expect(
			isLikelyInteractiveNumericReply("1", "MomoTalk: [1] Halo [2] Bye"),
		).toBe(true)
		expect(isLikelyInteractiveNumericReply("1", "Ini berapa?")).toBe(false)
		expect(isLikelyInteractiveNumericReply("ceritakan", "MomoTalk")).toBe(false)
	})

	test("detects mention_bot, reply_to_bot, and direct_dm accurately", async () => {
		const botIds = ["628111222333@s.whatsapp.net", "999888777666@lid"]

		const mentionMsg = {
			key: { id: "m1", remoteJid: "123@g.us" },
			message: {
				extendedTextMessage: {
					text: "@628111222333 halo",
					contextInfo: { mentionedJid: ["628111222333@s.whatsapp.net"] },
				},
			},
		} as unknown as WAMessage
		expect(
			await detectPassiveAiTrigger({
				agentId: "a1",
				isGroup: true,
				rawMsg: mentionMsg,
				botIdentities: botIds,
				allowDirectDm: false,
			}),
		).toEqual({
			triggered: true,
			reason: "mention_bot",
			quotedStanzaId: undefined,
		})

		const replyMsg = {
			key: { id: "m2", remoteJid: "123@g.us" },
			message: {
				extendedTextMessage: {
					text: "dia bagus gak?",
					contextInfo: {
						stanzaId: "bot_msg_1",
						participant: "999888777666@lid",
					},
				},
			},
		} as unknown as WAMessage
		expect(
			await detectPassiveAiTrigger({
				agentId: "a1",
				isGroup: true,
				rawMsg: replyMsg,
				botIdentities: botIds,
				allowDirectDm: false,
			}),
		).toEqual({
			triggered: true,
			reason: "reply_to_bot",
			quotedStanzaId: "bot_msg_1",
		})

		const dmMsg = {
			key: { id: "m3", remoteJid: "628555@s.whatsapp.net" },
			message: { conversation: "ceritakan kekaisaran hirohito" },
		} as unknown as WAMessage
		expect(
			await detectPassiveAiTrigger({
				agentId: "a1",
				isGroup: false,
				rawMsg: dmMsg,
				botIdentities: botIds,
				allowDirectDm: true,
			}),
		).toEqual({
			triggered: true,
			reason: "direct_dm",
			quotedStanzaId: undefined,
		})
	})
})
