import { beforeEach, describe, expect, it, mock } from "bun:test"
import {
	clearAntiDeleteCachesForTest,
	handleAntiDeleteEvent,
	markBotInitiatedDelete,
} from "@modules/baileys/utils/antiDelete"
import type { GroupSettings } from "@repositories/command.repository"
import type { MessageRecord } from "@repositories/message.repository"
import type { AnyMessageContent, WAMessage, WASocket } from "baileys"

function createMockSocket() {
	const sent: Array<{ jid: string; content: AnyMessageContent }> = []
	const sock = {
		sendMessage: mock(async (jid: string, content: AnyMessageContent) => {
			sent.push({ jid, content })
			return { key: { id: "sent-1", remoteJid: jid, fromMe: true } }
		}),
		updateMediaMessage: mock(async (msg: WAMessage) => msg),
	} as unknown as WASocket
	return { sock, sent }
}

function makeSettings(overrides: Partial<GroupSettings> = {}): GroupSettings {
	return {
		agentId: "agent-a",
		jid: "12345@g.us",
		botEnabled: true,
		welcomeEnabled: false,
		goodbyeEnabled: false,
		antiDeleteEnabled: true,
		...overrides,
	}
}

function makeRecord(overrides: Partial<MessageRecord> = {}): MessageRecord {
	return {
		id: "msg-1",
		agentId: "agent-a",
		jid: "12345@g.us",
		fromMe: false,
		sender: "6281234567890@s.whatsapp.net",
		pushName: "Sensei",
		messageType: "text",
		content: { text: "secret message" },
		status: "received",
		timestamp: new Date("2026-12-30T10:00:00Z"),
		...overrides,
	}
}

describe("hybrid anti-delete handler", () => {
	beforeEach(() => {
		clearAntiDeleteCachesForTest()
	})

	it("recovers deleted text from DB in an enabled group with mention", async () => {
		const { sock, sent } = createMockSocket()
		const handled = await handleAntiDeleteEvent(
			{
				agentId: "agent-a",
				sock,
				chatJid: "12345@g.us",
				msgId: "msg-1",
				messageStore: new Map(),
			},
			{
				getMessageById: async () => makeRecord(),
				getGroupSettings: async () => makeSettings(),
			},
		)

		expect(handled).toBe(true)
		expect(sent).toHaveLength(1)
		const payload = sent[0]?.content as { text?: string; mentions?: string[] }
		expect(payload.text).toContain("@6281234567890 (Sensei)")
		expect(payload.text).toContain("secret message")
		expect(payload.mentions).toEqual(["6281234567890@s.whatsapp.net"])
	})

	it("works in DM/LID chats even when botEnabled is false", async () => {
		const { sock, sent } = createMockSocket()
		const handled = await handleAntiDeleteEvent(
			{
				agentId: "agent-a",
				sock,
				chatJid: "99887766@lid",
				msgId: "msg-dm",
				messageStore: new Map(),
			},
			{
				getMessageById: async () =>
					makeRecord({
						id: "msg-dm",
						jid: "99887766@lid",
						sender: "99887766@lid",
						pushName: "Alice",
						content: { text: "oops deleted dm" },
					}),
				getGroupSettings: async () =>
					makeSettings({
						jid: "99887766@lid",
						botEnabled: false,
						antiDeleteEnabled: true,
					}),
			},
		)

		expect(handled).toBe(true)
		expect(sent).toHaveLength(1)
		const payload = sent[0]?.content as { text?: string }
		expect(payload.text).toContain("Alice")
		expect(payload.text).toContain("oops deleted dm")
	})

	it("skips disabled groups, bot-owned messages, bot-initiated deletes, and already-deleted rows", async () => {
		const { sock, sent } = createMockSocket()

		// Group bot disabled
		expect(
			await handleAntiDeleteEvent(
				{
					agentId: "agent-a",
					sock,
					chatJid: "12345@g.us",
					msgId: "msg-off",
					messageStore: new Map(),
				},
				{
					getMessageById: async () => makeRecord({ id: "msg-off" }),
					getGroupSettings: async () =>
						makeSettings({ botEnabled: false, antiDeleteEnabled: true }),
				},
			),
		).toBe(false)

		// Bot's own message (fromMe: true)
		expect(
			await handleAntiDeleteEvent(
				{
					agentId: "agent-a",
					sock,
					chatJid: "12345@g.us",
					msgId: "msg-me",
					messageStore: new Map(),
				},
				{
					getMessageById: async () =>
						makeRecord({ id: "msg-me", fromMe: true }),
					getGroupSettings: async () => makeSettings(),
				},
			),
		).toBe(false)

		// Marked as deleted by bot moderation/del/panel revoke
		markBotInitiatedDelete("agent-a", "msg-mod")
		expect(
			await handleAntiDeleteEvent(
				{
					agentId: "agent-a",
					sock,
					chatJid: "12345@g.us",
					msgId: "msg-mod",
					messageStore: new Map(),
				},
				{
					getMessageById: async () => makeRecord({ id: "msg-mod" }),
					getGroupSettings: async () => makeSettings(),
				},
			),
		).toBe(false)

		// Already patched as deleted in DB
		expect(
			await handleAntiDeleteEvent(
				{
					agentId: "agent-a",
					sock,
					chatJid: "12345@g.us",
					msgId: "msg-old",
					messageStore: new Map(),
				},
				{
					getMessageById: async () =>
						makeRecord({
							id: "msg-old",
							content: { deleted: true, text: "This message was deleted" },
						}),
					getGroupSettings: async () => makeSettings(),
				},
			),
		).toBe(false)

		expect(sent).toHaveLength(0)
	})

	it("deduplicates duplicate revoke events for the same message", async () => {
		const { sock, sent } = createMockSocket()
		const deps = {
			getMessageById: async () => makeRecord({ id: "msg-dup" }),
			getGroupSettings: async () => makeSettings(),
		}

		const first = await handleAntiDeleteEvent(
			{
				agentId: "agent-a",
				sock,
				chatJid: "12345@g.us",
				msgId: "msg-dup",
				messageStore: new Map(),
			},
			deps,
		)
		const second = await handleAntiDeleteEvent(
			{
				agentId: "agent-a",
				sock,
				chatJid: "12345@g.us",
				msgId: "msg-dup",
				messageStore: new Map(),
			},
			deps,
		)

		expect(first).toBe(true)
		expect(second).toBe(false)
		expect(sent).toHaveLength(1)
	})

	it("re-sends cached media when available in RAM messageStore", async () => {
		const { sock, sent } = createMockSocket()
		const cachedMsg: WAMessage = {
			key: {
				id: "msg-img",
				remoteJid: "12345@g.us",
				fromMe: false,
				participant: "6281234567890@s.whatsapp.net",
			},
			message: {
				imageMessage: {
					caption: "photo caption",
					mimetype: "image/jpeg",
				},
			},
		}
		const messageStore = new Map<string, WAMessage>([
			["12345@g.us:msg-img:them", cachedMsg],
		])
		const fakeBuffer = Buffer.from("fake-image-bytes")

		const handled = await handleAntiDeleteEvent(
			{
				agentId: "agent-a",
				sock,
				chatJid: "12345@g.us",
				msgId: "msg-img",
				messageStore,
			},
			{
				getMessageById: async () =>
					makeRecord({
						id: "msg-img",
						messageType: "image",
						content: { caption: "photo caption", mimetype: "image/jpeg" },
					}),
				getGroupSettings: async () => makeSettings(),
				downloadMedia: async () => fakeBuffer,
			},
		)

		expect(handled).toBe(true)
		expect(sent).toHaveLength(1)
		const payload = sent[0]?.content as {
			image?: Buffer
			caption?: string
		}
		expect(payload.image).toEqual(fakeBuffer)
		expect(payload.caption).toContain("photo caption")
		expect(payload.caption).toContain("@6281234567890 (Sensei)")
	})

	it("falls back to warning notice when media is uncached or download fails", async () => {
		const { sock, sent } = createMockSocket()

		// Uncached media
		const handledUncached = await handleAntiDeleteEvent(
			{
				agentId: "agent-a",
				sock,
				chatJid: "12345@g.us",
				msgId: "msg-img-miss",
				messageStore: new Map(),
			},
			{
				getMessageById: async () =>
					makeRecord({
						id: "msg-img-miss",
						messageType: "image",
						content: { caption: "lost photo", mimetype: "image/jpeg" },
					}),
				getGroupSettings: async () => makeSettings(),
			},
		)

		expect(handledUncached).toBe(true)
		const warnText =
			(sent[0]?.content as { text?: string } | undefined)?.text || ""
		expect(warnText).toContain("Deleted Message")
		expect(warnText).toContain("Image")
		expect(warnText).toContain("lost photo")
		expect(warnText).toContain("not available in cache")

		// Cached media whose download throws
		const cachedMsg: WAMessage = {
			key: {
				id: "msg-vid-fail",
				remoteJid: "12345@g.us",
				fromMe: false,
			},
			message: {
				videoMessage: {
					caption: "expired video",
					mimetype: "video/mp4",
				},
			},
		}
		const handledFail = await handleAntiDeleteEvent(
			{
				agentId: "agent-a",
				sock,
				chatJid: "12345@g.us",
				msgId: "msg-vid-fail",
				messageStore: new Map([["12345@g.us:msg-vid-fail:them", cachedMsg]]),
			},
			{
				getMessageById: async () =>
					makeRecord({
						id: "msg-vid-fail",
						messageType: "video",
						content: { caption: "expired video", mimetype: "video/mp4" },
					}),
				getGroupSettings: async () => makeSettings(),
				downloadMedia: async () => {
					throw new Error("403 expired")
				},
			},
		)

		expect(handledFail).toBe(true)
		const failText =
			(sent[1]?.content as { text?: string } | undefined)?.text || ""
		expect(failText).toContain("Video")
		expect(failText).toContain("expired video")
		expect(failText).toContain("could not be downloaded")
	})
})
