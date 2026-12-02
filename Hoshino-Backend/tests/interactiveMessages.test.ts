import { describe, expect, test } from "bun:test"
import type { InteractiveRecord } from "@repositories/interactive.repository"
import { BufferJSON, proto } from "baileys"
import {
	extractInteractiveMeta,
	formatEventResultText,
	formatPollResultText,
	parseEventDateTime,
	parsePollInput,
} from "../src/modules/baileys/utils/interactiveMessages"
import {
	extractQuotedContext,
	parseIncomingMessage,
	parseOutgoingContent,
} from "../src/modules/baileys/utils/messageParser"

describe("Native & Interactive WhatsApp Messages", () => {
	test("parsePollInput parses single-choice and multi-choice poll syntax cleanly", () => {
		const single = parsePollInput(
			"Best Abydos student? | Hoshino | Shiroko | Nonomi | Shiroko",
		)
		expect(single).not.toBeNull()
		expect(single?.name).toBe("Best Abydos student?")
		expect(single?.values).toEqual(["Hoshino", "Shiroko", "Nonomi"])
		expect(single?.selectableCount).toBe(1)

		const multi = parsePollInput("--multi Snack | Takoyaki | Ramen | Taiyaki")
		expect(multi?.selectableCount).toBe(0)
		expect(multi?.name).toBe("Snack")
		expect(multi?.values).toEqual(["Takoyaki", "Ramen", "Taiyaki"])

		expect(parsePollInput("Only one option | A")).toBeNull()
		expect(parsePollInput("")).toBeNull()
	})

	test("parseEventDateTime supports relative offsets, day keywords, and formatted timestamps", () => {
		const fixedNow = new Date(2026, 11, 2, 18, 0, 0, 0)

		const plus2h = parseEventDateTime("+2h", fixedNow)
		expect(plus2h?.getHours()).toBe(20)
		expect(plus2h?.getDate()).toBe(2)

		const todayFuture = parseEventDateTime("21:30", fixedNow)
		expect(todayFuture?.getDate()).toBe(2)
		expect(todayFuture?.getHours()).toBe(21)
		expect(todayFuture?.getMinutes()).toBe(30)

		const passedToday = parseEventDateTime("17:00", fixedNow)
		expect(passedToday?.getDate()).toBe(3)
		expect(passedToday?.getHours()).toBe(17)

		const tomorrow = parseEventDateTime("besok 08:15", fixedNow)
		expect(tomorrow?.getDate()).toBe(3)
		expect(tomorrow?.getHours()).toBe(8)
		expect(tomorrow?.getMinutes()).toBe(15)

		const dmy = parseEventDateTime("25/12/2026 19:45", fixedNow)
		expect(dmy?.getFullYear()).toBe(2026)
		expect(dmy?.getMonth()).toBe(11)
		expect(dmy?.getDate()).toBe(25)
		expect(dmy?.getHours()).toBe(19)
		expect(dmy?.getMinutes()).toBe(45)

		const ymd = parseEventDateTime("2027-01-10 14:00", fixedNow)
		expect(ymd?.getFullYear()).toBe(2027)
		expect(ymd?.getMonth()).toBe(0)
		expect(ymd?.getDate()).toBe(10)

		expect(parseEventDateTime("31/99/2026", fixedNow)).toBeNull()
		expect(parseEventDateTime("", fixedNow)).toBeNull()
	})

	test("extractInteractiveMeta extracts poll/event metadata and preserves messageSecret through BufferJSON round-trip", () => {
		const secret = Uint8Array.from({ length: 32 }, (_, i) => i + 1)
		const pollProto: proto.IMessage = {
			ephemeralMessage: {
				message: {
					pollCreationMessageV3: {
						name: "Weekend Raid?",
						options: [{ optionName: "Yes" }, { optionName: "Later" }],
					},
				},
			},
			messageContextInfo: {
				messageSecret: secret,
			},
		}

		const meta = extractInteractiveMeta(pollProto)
		expect(meta?.kind).toBe("poll")
		expect(meta?.title).toBe("Weekend Raid?")
		expect(meta?.normalizedProto.messageContextInfo?.messageSecret).toEqual(
			secret,
		)

		const serialized = JSON.stringify(
			meta?.normalizedProto,
			BufferJSON.replacer,
		)
		const revived = JSON.parse(serialized, BufferJSON.reviver) as proto.IMessage
		expect(
			Uint8Array.from(revived.messageContextInfo?.messageSecret || []),
		).toEqual(secret)

		const eventMeta = extractInteractiveMeta({
			eventMessage: { name: "Kivotos Meeting", isCanceled: false },
		})
		expect(eventMeta?.kind).toBe("event")
		expect(eventMeta?.title).toBe("Kivotos Meeting")
		expect(extractInteractiveMeta({ conversation: "hello" })).toBeNull()
	})

	test("parseIncomingMessage, extractQuotedContext, and parseOutgoingContent normalize polls, events, albums, pins, and edits", () => {
		const incomingPoll = parseIncomingMessage({
			pollCreationMessageV3: {
				name: "Dinner spot",
				options: [{ optionName: "Shibaseki" }, { optionName: "Cafe" }],
			},
		})
		expect(incomingPoll.messageType).toBe("poll")
		expect(incomingPoll.contentData.name).toBe("Dinner spot")
		expect(incomingPoll.contentData.options).toEqual(["Shibaseki", "Cafe"])

		const incomingEvent = parseIncomingMessage({
			eventMessage: {
				name: "Schale Briefing",
				description: "Floor 3",
			},
		})
		expect(incomingEvent.messageType).toBe("event")
		expect(incomingEvent.contentData.description).toBe("Floor 3")

		const incomingEdit = parseIncomingMessage({
			editedMessage: {
				message: { conversation: "Updated text" },
			},
		})
		expect(incomingEdit.messageType).toBe("text")
		expect(incomingEdit.contentData.text).toBe("Updated text")
		expect(incomingEdit.contentData.edited).toBe(true)

		const outgoingAlbum = parseOutgoingContent({
			album: { expectedImageCount: 3, expectedVideoCount: 1 },
		})
		expect(outgoingAlbum.messageType).toBe("other")
		expect(String(outgoingAlbum.contentData.text)).toContain(
			"3 photos, 1 videos",
		)

		const outgoingPin = parseOutgoingContent({
			pin: { remoteJid: "123@g.us", id: "abc", fromMe: true },
			type: 1,
		})
		expect(outgoingPin.contentData.text).toBe("📌 Pinned a message")

		const outgoingEdit = parseOutgoingContent({
			text: "Final answer",
			edit: { remoteJid: "123@g.us", id: "msg1", fromMe: true },
		})
		expect(outgoingEdit.messageType).toBe("text")
		expect(outgoingEdit.contentData.edited).toBe(true)

		const quoted = extractQuotedContext({
			extendedTextMessage: {
				text: "Check this",
				contextInfo: {
					stanzaId: "q1",
					participant: "628111@s.whatsapp.net",
					quotedMessage: {
						eventMessage: { name: "Raid Night" },
					},
				},
			},
		})
		expect(quoted?.text).toBe("📅 Event: Raid Night")
	})

	test("formatPollResultText and formatEventResultText aggregate options and RSVPs cleanly", () => {
		const pollRecord: InteractiveRecord = {
			agentId: "agent-1",
			jid: "group@g.us",
			messageId: "poll-1",
			kind: "poll",
			creatorJid: "628123@s.whatsapp.net",
			title: "Favourite Food",
			messageJson: {
				pollCreationMessageV3: {
					name: "Favourite Food",
					options: [{ optionName: "Ramen" }, { optionName: "Sushi" }],
				},
			},
			updatesJson: [],
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		const pollSummary = formatPollResultText(pollRecord)
		expect(pollSummary.text).toContain("Poll Results: Favourite Food")
		expect(pollSummary.text).toContain("1. Ramen")
		expect(pollSummary.text).toContain("2. Sushi")

		const eventRecord: InteractiveRecord = {
			agentId: "agent-1",
			jid: "group@g.us",
			messageId: "evt-1",
			kind: "event",
			creatorJid: "628123@s.whatsapp.net",
			title: "Strategy Briefing",
			messageJson: {
				eventMessage: {
					name: "Strategy Briefing",
					startTime: Math.floor(Date.UTC(2026, 11, 10, 12, 0, 0) / 1000),
				},
			},
			updatesJson: [
				{
					eventResponseMessageKey: {
						remoteJid: "group@g.us",
						participant: "628999000111@s.whatsapp.net",
						fromMe: false,
						id: "r1",
					},
					eventResponseMessage: {
						response:
							proto.Message.EventResponseMessage.EventResponseType.GOING,
					},
					timestampMs: 1700000000000,
				},
				{
					eventResponseMessageKey: {
						remoteJid: "group@g.us",
						participant: "628888777666@s.whatsapp.net",
						fromMe: false,
						id: "r2",
					},
					response: {
						response:
							proto.Message.EventResponseMessage.EventResponseType.MAYBE,
					},
				} as unknown as proto.IEventResponse,
			],
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		const eventSummary = formatEventResultText(eventRecord)
		expect(eventSummary.text).toContain("Event RSVP Summary: Strategy Briefing")
		expect(eventSummary.text).toContain("✅ Going (1):")
		expect(eventSummary.text).toContain("@628999000111")
		expect(eventSummary.text).toContain("🤔 Maybe (1):")
		expect(eventSummary.text).toContain("@628888777666")
		expect(eventSummary.mentions).toContain("628999000111@s.whatsapp.net")
		expect(eventSummary.mentions).toContain("628888777666@s.whatsapp.net")
	})
})
