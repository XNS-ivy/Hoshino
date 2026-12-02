import { describe, expect, test } from "bun:test"
import type { proto } from "baileys"
import {
	extractInviteCode,
	parseToggleFlag,
} from "../src/modules/baileys/utils/groupHelper"
import {
	containsExternalLink,
	extractMessageText,
} from "../src/modules/baileys/utils/groupModeration"
import { unwrapViewOnceContainer } from "../src/modules/baileys/utils/viewOnceHelper"

describe("Group Helper, Anti-Link & ViewOnce Utilities", () => {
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
		expect(containsExternalLink("Hello Sensei, how is Abydos today?")).toBe(
			false,
		)
		expect(containsExternalLink(".help sticker")).toBe(false)
	})

	test("extractMessageText unwraps ephemeral and document caption layers", () => {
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
	})

	test("unwrapViewOnceContainer detects strict ViewOnce vs normal media", () => {
		const wrapped = {
			ephemeralMessage: {
				message: {
					viewOnceMessageV2: {
						message: {
							imageMessage: { mimetype: "image/jpeg", caption: "secret" },
						},
					},
				},
			},
		}
		const resWrapped = unwrapViewOnceContainer(wrapped)
		expect(resWrapped?.hasExplicitViewOnceWrapperOrFlag).toBe(true)
		expect(resWrapped?.imageMsg?.caption).toBe("secret")

		const flagged = {
			videoMessage: { mimetype: "video/mp4", viewOnce: true },
		}
		const resFlagged = unwrapViewOnceContainer(flagged)
		expect(resFlagged?.hasExplicitViewOnceWrapperOrFlag).toBe(true)

		const regularPhoto = {
			imageMessage: { mimetype: "image/jpeg", caption: "normal" },
		}
		const resNormal = unwrapViewOnceContainer(regularPhoto)
		expect(resNormal?.hasExplicitViewOnceWrapperOrFlag).toBe(false)
		expect(resNormal?.imageMsg?.caption).toBe("normal")
	})
})
