import { describe, expect, test } from "bun:test"
import type { proto } from "baileys"
import {
	extractInviteCode,
	parseToggleFlag,
} from "../src/modules/baileys/utils/groupHelper"
import {
	containsExternalLink,
	containsToxicWord,
	extractMessageText,
} from "../src/modules/baileys/utils/groupModeration"

describe("Group Helper, Anti-Link & Anti-Toxic Utilities", () => {
	test("parseToggleFlag parses on/off triggers and aliases cleanly", () => {
		expect(parseToggleFlag("antilink", ["on"])).toBe(true)
		expect(parseToggleFlag("antilink", ["ENABLE"])).toBe(true)
		expect(parseToggleFlag("antilink", ["off"])).toBe(false)
		expect(parseToggleFlag("antilink", ["0"])).toBe(false)
		expect(
			parseToggleFlag("welcome", [], ["enablewelcome"], ["disablewelcome"]),
		).toBeNull()
		expect(
			parseToggleFlag(
				"enablewelcome",
				[],
				["enablewelcome"],
				["disablewelcome"],
			),
		).toBe(true)
		expect(
			parseToggleFlag(
				"disablewelcome",
				[],
				["enablewelcome"],
				["disablewelcome"],
			),
		).toBe(false)
		expect(parseToggleFlag("antilink", [])).toBeNull()
	})

	test("extractInviteCode extracts token from URL or bare code", () => {
		expect(extractInviteCode("https://chat.whatsapp.com/AbCdEf12345")).toBe(
			"AbCdEf12345",
		)
		expect(extractInviteCode("chat.whatsapp.com/invite/XyZ9876")).toBe(
			"XyZ9876",
		)
		expect(extractInviteCode("  RawToken99  ")).toBe("RawToken99")
	})

	test("containsExternalLink detects URLs and WhatsApp invite links without false positives", () => {
		expect(
			containsExternalLink("Join here https://chat.whatsapp.com/ABC123"),
		).toBe(true)
		expect(containsExternalLink("Check wa.me/628123456789")).toBe(true)
		expect(containsExternalLink("Visit https://example.com/test please")).toBe(
			true,
		)
		expect(containsExternalLink("Visit www.example.org/docs")).toBe(true)
		expect(
			containsExternalLink("Join h\u200Bttps://chat.whatsapp.com/ABC123"),
		).toBe(true)
		expect(containsExternalLink("Visit ｗｗｗ.example.org/docs")).toBe(true)
		expect(containsExternalLink("Hello Sensei, how is Abydos today?")).toBe(
			false,
		)
		expect(containsExternalLink(".help sticker")).toBe(false)
	})

	test("containsToxicWord detects obfuscations and suffixes while preventing false positives", () => {
		expect(containsToxicWord("dasar gobloook!")).toBe("goblok")
		expect(containsToxicWord("dasar anjinggg")).toBe("anjing")
		expect(containsToxicWord("gobloknya kebangetan")).toBe("goblok")
		expect(containsToxicWord("an\u200Bjing\u200B banget")).toBe("anjing")
		expect(containsToxicWord("tololmu keluar")).toBe("tolol")
		expect(containsToxicWord("AnJiNg BANGET")).toBe("anjing")
		expect(containsToxicWord("dasar 𝐀𝐧𝐣𝐢𝐧𝐠")).toBe("anjing")
		expect(containsToxicWord("dasar ａnｊiｎg")).toBe("anjing")
		expect(containsToxicWord("dasar 4nj1ng")).toBe("anjing")
		expect(containsToxicWord("dasar g0bl0k")).toBe("goblok")
		expect(containsToxicWord("dasar @njing")).toBe("anjing")
		expect(containsToxicWord("what the f*u*c*k")).toBe("fuck")
		expect(containsToxicWord("dasar a.n.j.i.n.g")).toBe("anjing")
		expect(containsToxicWord("dasar k o n t o l")).toBe("kontol")
		expect(containsToxicWord("dasar b-a-b-i")).toBe("babi")
		expect(containsToxicWord("total $h!t")).toBe("shit")

		// False-positive protection
		expect(containsToxicWord("Hello class, check this asset please")).toBeNull()
		expect(containsToxicWord("Mau makan roti coklat nanti")).toBeNull()
		expect(containsToxicWord("Jalan ke pantai yuk")).toBeNull()
		expect(containsToxicWord("Let him cook")).toBeNull()
		expect(containsToxicWord("Price is $50 for 10 items")).toBeNull()
	})

	test("extractMessageText unwraps nested ephemeral, document, edited, PTV & interactive layers", () => {
		const ephemeralMsg = {
			ephemeralMessage: {
				message: {
					imageMessage: { caption: "  https://chat.whatsapp.com/XYZ  " },
				},
			},
		} as unknown as proto.IMessage

		expect(extractMessageText(ephemeralMsg)).toBe(
			"https://chat.whatsapp.com/XYZ",
		)

		const docCaptionMsg = {
			documentWithCaptionMessage: {
				message: {
					documentMessage: { caption: ".help" },
				},
			},
		} as unknown as proto.IMessage

		expect(extractMessageText(docCaptionMsg)).toBe(".help")

		const nestedEditedPtv = {
			ephemeralMessage: {
				message: {
					editedMessage: {
						message: {
							ptvMessage: { caption: "dasar tolol" },
						},
					},
				},
			},
		} as unknown as proto.IMessage

		expect(extractMessageText(nestedEditedPtv)).toBe("dasar tolol")
	})
})
