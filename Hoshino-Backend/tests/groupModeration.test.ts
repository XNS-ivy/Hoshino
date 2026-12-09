import { describe, expect, test } from "bun:test"
import type { proto, WAMessage, WASocket } from "baileys"
import {
	extractInviteCode,
	parseToggleFlag,
} from "../src/modules/baileys/utils/groupHelper"
import {
	containsExternalLink,
	containsToxicWord,
	extractMessageText,
} from "../src/modules/baileys/utils/groupModeration"
import {
	hasValidMediaKey,
	revealViewOnceMedia,
	selectBestViewOnceCandidate,
	unwrapViewOnceContainer,
} from "../src/modules/baileys/utils/viewOnceHelper"

describe("Group Helper, Anti-Link, Anti-Toxic & ViewOnce Utilities", () => {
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

	test("containsToxicWord detects obfuscations and suffixes while preventing false positives", () => {
		expect(containsToxicWord("dasar gobloook!")).toBe("goblok")
		expect(containsToxicWord("dasar anjinggg")).toBe("anjing")
		expect(containsToxicWord("gobloknya kebangetan")).toBe("goblok")
		expect(containsToxicWord("an\u200Bjing\u200B banget")).toBe("anjing")
		expect(containsToxicWord("tololmu keluar")).toBe("tolol")

		// False-positive protection
		expect(containsToxicWord("Hello class, check this asset please")).toBeNull()
		expect(containsToxicWord("Mau makan roti coklat nanti")).toBeNull()
		expect(containsToxicWord("Jalan ke pantai yuk")).toBeNull()
		expect(containsToxicWord("Let him cook")).toBeNull()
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

	test("unwrapViewOnceContainer detects multi-layer ViewOnce, PTV & deviceSent wrappers cleanly", () => {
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

		const deviceWrappedPtv = {
			deviceSentMessage: {
				message: {
					viewOnceMessageV2Extension: {
						message: {
							ptvMessage: { mimetype: "video/mp4" },
						},
					},
				},
			},
		}
		const resPtv = unwrapViewOnceContainer(deviceWrappedPtv)
		expect(resPtv?.hasExplicitViewOnceWrapperOrFlag).toBe(true)
		expect(resPtv?.isPtvVideo).toBe(true)
		expect(resPtv?.videoMsg?.mimetype).toBe("video/mp4")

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

	test("selectBestViewOnceCandidate falls back to cached messageStore when quoted payload strips keys", () => {
		expect(hasValidMediaKey(new Uint8Array([1, 2, 3]))).toBe(true)
		expect(hasValidMediaKey(new Uint8Array(0))).toBe(false)

		const strippedQuoted = {
			key: { remoteJid: "120363000@g.us", id: "VO-1", fromMe: false },
			message: {
				viewOnceMessageV2: {
					message: {
						imageMessage: {
							mimetype: "image/jpeg",
							mediaKey: new Uint8Array(0),
						},
					},
				},
			} as unknown as proto.IMessage,
		}

		const fullStored = {
			key: {
				remoteJid: "120363000@g.us",
				id: "VO-1",
				fromMe: false,
				isViewOnce: true,
			},
			message: {
				viewOnceMessageV2: {
					message: {
						imageMessage: {
							mimetype: "image/jpeg",
							directPath: "/mms/image/abc123",
							mediaKey: new Uint8Array([9, 8, 7, 6]),
						},
					},
				},
			} as unknown as proto.IMessage,
		} as WAMessage

		const chosen = selectBestViewOnceCandidate(strippedQuoted, fullStored)
		const unwrapped = unwrapViewOnceContainer(chosen.message)
		expect(chosen.key.isViewOnce).toBe(true)
		expect(unwrapped?.imageMsg?.directPath).toBe("/mms/image/abc123")
		expect(hasValidMediaKey(unwrapped?.imageMsg?.mediaKey)).toBe(true)
	})

	test("revealViewOnceMedia rejects withheld ViewOnce with empty mediaKey using classified error", async () => {
		const fakeSock = {
			sendMessage: async () => undefined,
			updateMediaMessage: async (m: WAMessage) => m,
		} as unknown as WASocket

		await expect(
			revealViewOnceMedia({
				sock: fakeSock,
				chatJid: "120363000@g.us",
				sourceKey: { remoteJid: "120363000@g.us", id: "VO-2", fromMe: false },
				rawMessageObj: {
					viewOnceMessageV2: {
						message: {
							imageMessage: {
								directPath: "/mms/image/test",
								mediaKey: new Uint8Array(0),
							},
						},
					},
				},
				strictViewOnceOnly: true,
			}),
		).rejects.toThrow("empty or withheld")
	})
})
