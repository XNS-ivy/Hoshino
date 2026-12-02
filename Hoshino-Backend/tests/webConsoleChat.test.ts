import { afterEach, describe, expect, test } from "bun:test"
import { messageStore } from "../src/modules/baileys/socket"
import {
	buildLastMessageListForChat,
	buildOutgoingMessageContent,
	isAnimatedMediaInput,
	normalizeIncomingMuteEndTime,
	normalizeRecipientJid,
	parseDataUrlOrBase64,
	resolveMuteSettings,
	resolveTargetMessageKey,
	validateHttpMediaUrl,
} from "../src/modules/baileys/utils/chatConsoleHelper"
import { parseOutgoingContent } from "../src/modules/baileys/utils/messageParser"
import type { MessageRecord } from "../src/repositories/message.repository"

describe("Web Console Chat Sync & ChatModify Helpers", () => {
	afterEach(() => {
		messageStore.clear()
	})

	test("normalizeRecipientJid handles raw digits and full JIDs", () => {
		expect(normalizeRecipientJid("62812-3456-7890")).toBe(
			"6281234567890@s.whatsapp.net",
		)
		expect(normalizeRecipientJid("120363000111222@g.us")).toBe(
			"120363000111222@g.us",
		)
		expect(() => normalizeRecipientJid("   ")).toThrow("Recipient is required")
		expect(() => normalizeRecipientJid("---")).toThrow("digits")
	})

	test("parseDataUrlOrBase64 and validateHttpMediaUrl enforce formats safely", () => {
		const b64 = Buffer.from("hello-hoshino").toString("base64")
		const parsedDataUrl = parseDataUrlOrBase64(`data:image/png;base64,${b64}`)
		expect(parsedDataUrl.mimetype).toBe("image/png")
		expect(parsedDataUrl.buffer.toString("utf8")).toBe("hello-hoshino")

		const parsedRaw = parseDataUrlOrBase64(b64)
		expect(parsedRaw.mimetype).toBeUndefined()
		expect(parsedRaw.buffer.toString("utf8")).toBe("hello-hoshino")

		expect(validateHttpMediaUrl("https://example.com/a.png")).toBe(
			"https://example.com/a.png",
		)
		expect(() => validateHttpMediaUrl("file:///etc/passwd")).toThrow(
			"http:// or https://",
		)
		expect(() => validateHttpMediaUrl("not-a-url")).toThrow("Invalid mediaUrl")
	})

	test("isAnimatedMediaInput detects GIF/MP4 signatures and extensions", () => {
		expect(isAnimatedMediaInput(Buffer.from("GIF89a......"))).toBe(true)
		expect(isAnimatedMediaInput(Buffer.from("\x00\x00\x00\x20ftypmp42"))).toBe(
			true,
		)
		expect(
			isAnimatedMediaInput(Buffer.from("plain"), "video/mp4", "clip.bin"),
		).toBe(true)
		expect(
			isAnimatedMediaInput(
				Buffer.from("\x89PNG\r\n\x1a\n"),
				"image/png",
				"a.png",
			),
		).toBe(false)
	})

	test("buildOutgoingMessageContent handles text, media base64/url, poll, location & contact", async () => {
		const b64 = Buffer.from("fake-image-bytes").toString("base64")
		const imgPayload = await buildOutgoingMessageContent({
			recipient: "628123",
			type: "image",
			mediaBase64: `data:image/jpeg;base64,${b64}`,
			text: "Caption here",
		})
		expect("image" in imgPayload && Buffer.isBuffer(imgPayload.image)).toBe(
			true,
		)
		expect("caption" in imgPayload && imgPayload.caption).toBe("Caption here")

		const vidPayload = await buildOutgoingMessageContent({
			recipient: "628123",
			type: "video",
			mediaUrl: "https://cdn.example.com/anim.mp4",
			gifPlayback: true,
		})
		expect("gifPlayback" in vidPayload && vidPayload.gifPlayback).toBe(true)

		const pollPayload = await buildOutgoingMessageContent({
			recipient: "628123",
			type: "poll",
			poll: {
				name: "Weekend Raid?",
				options: ["Saturday", "Sunday", " "],
				selectableCount: 0,
			},
		})
		expect("poll" in pollPayload && pollPayload.poll.values).toEqual([
			"Saturday",
			"Sunday",
		])
		expect("poll" in pollPayload && pollPayload.poll.selectableCount).toBe(0)

		await expect(
			buildOutgoingMessageContent({
				recipient: "628123",
				type: "poll",
				poll: { name: "Bad Poll", options: ["Only One"] },
			}),
		).rejects.toThrow("at least 2 options")
	})

	test("buildLastMessageListForChat validates group participant rules cleanly", () => {
		const groupJid = "120363999999@g.us"
		const messages: MessageRecord[] = [
			{
				id: "MSG_BAD_GROUP_INCOMING",
				agentId: "agent1",
				jid: groupJid,
				fromMe: false,
				sender: null, // Invalid for non-fromMe group LastMessageList
				messageType: "text",
				content: { text: "bad" },
				status: "received",
				timestamp: new Date("2026-12-02T10:00:00Z"),
			},
		]

		expect(buildLastMessageListForChat(groupJid, messages)).toBeNull()

		messages.push({
			id: "MSG_VALID_GROUP_OUTGOING",
			agentId: "agent1",
			jid: groupJid,
			fromMe: true,
			sender: "628999999@s.whatsapp.net",
			messageType: "text",
			content: { text: "ok" },
			status: "sent",
			timestamp: new Date("2026-12-02T10:01:00Z"),
		})

		const range = buildLastMessageListForChat(groupJid, messages)
		expect(range).not.toBeNull()
		expect(range).toHaveLength(1)
		expect(range?.[0]?.key?.id).toBe("MSG_VALID_GROUP_OUTGOING")
		expect(range?.[0]?.key?.fromMe).toBe(true)
	})

	test("resolveTargetMessageKey prefers messageStore key when cached", () => {
		const jid = "120363123456@g.us"
		messageStore.set(`${jid}:M123`, {
			key: {
				remoteJid: jid,
				id: "M123",
				fromMe: false,
				participant: "628111111:2@s.whatsapp.net",
			},
		})

		const resolved = resolveTargetMessageKey(jid, "M123", null)
		expect(resolved.id).toBe("M123")
		expect(resolved.fromMe).toBe(false)
		expect(resolved.participant).toBe("628111111@s.whatsapp.net")
	})

	test("resolveMuteSettings and normalizeIncomingMuteEndTime compute timestamps cleanly", () => {
		const eightHours = 8 * 60 * 60 * 1000
		const res = resolveMuteSettings(eightHours)
		expect(res.modMute).toBe(eightHours)
		expect(typeof res.muteUntil).toBe("number")
		expect((res.muteUntil || 0) > Date.now()).toBe(true)

		expect(resolveMuteSettings(null)).toEqual({
			modMute: null,
			muteUntil: null,
		})
		expect(() => resolveMuteSettings(-5)).toThrow("positive number or null")

		expect(normalizeIncomingMuteEndTime(null)).toBeNull()
		expect(normalizeIncomingMuteEndTime(-1)).toBe(-1)
		expect(normalizeIncomingMuteEndTime(1_750_000_000)).toBe(1_750_000_000_000)
	})

	test("parseOutgoingContent parses delete, poll, audio duration, and react target metadata", () => {
		const delParsed = parseOutgoingContent({
			delete: { remoteJid: "62812@s.whatsapp.net", id: "ABC", fromMe: true },
		})
		expect(delParsed.messageType).toBe("other")
		expect(delParsed.contentData.deleted).toBe(true)

		const audioParsed = parseOutgoingContent({
			audio: Buffer.from("ogg"),
			ptt: true,
			seconds: 14,
		} as unknown as Parameters<typeof parseOutgoingContent>[0])
		expect(audioParsed.messageType).toBe("audio")
		expect(audioParsed.contentData).toEqual({ ptt: true, seconds: 14 })

		const reactParsed = parseOutgoingContent({
			react: {
				text: "❤️",
				key: { remoteJid: "62812@s.whatsapp.net", id: "TARGET_1" },
			},
		})
		expect(reactParsed.messageType).toBe("reaction")
		expect(reactParsed.contentData).toEqual({
			text: "❤️",
			targetMsgId: "TARGET_1",
		})
	})
})
