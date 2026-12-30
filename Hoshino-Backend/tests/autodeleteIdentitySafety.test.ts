import { describe, expect, mock, test } from "bun:test"
import type { WAMessage, WASocket } from "baileys"
import { commandRepository } from "../src/repositories/command.repository"
import { commandLoader } from "../src/services/commandLoader"
import {
	buildCommandContext,
	extractSenderIdentities,
	isConsistentLidPnPair,
	resolveUserIdentities,
	withTimeout,
} from "../src/services/contextBuilder"

function createMockSock(opts?: {
	userId?: string
	userLid?: string
	credsId?: string
	credsLid?: string
	onStorePairs?: (pairs: Array<{ lid: string; pn: string }>) => void
	onSendMessage?: (jid: string, content: unknown) => Promise<unknown>
	getPNForLID?: (lid: string) => Promise<string | null>
	getLIDForPN?: (pn: string) => Promise<string | null>
}): WASocket {
	return {
		user: {
			id: opts?.userId ?? "6283199219663:34@s.whatsapp.net",
			lid: opts?.userLid ?? "55955454697708:34@lid",
		},
		authState: {
			creds: {
				me: {
					id: opts?.credsId ?? "6283199219663:34@s.whatsapp.net",
					lid: opts?.credsLid ?? "55955454697708:34@lid",
				},
			},
		},
		signalRepository: {
			lidMapping: {
				storeLIDPNMappings: async (
					pairs: Array<{ lid: string; pn: string }>,
				) => {
					opts?.onStorePairs?.(pairs)
				},
				getPNForLID: async (lid: string) =>
					opts?.getPNForLID ? opts.getPNForLID(lid) : null,
				getLIDForPN: async (pn: string) =>
					opts?.getLIDForPN ? opts.getLIDForPN(pn) : null,
			},
		},
		sendMessage: opts?.onSendMessage ?? (async () => ({})),
	} as unknown as WASocket
}

describe("Auto-Delete & LID Identity Safety", () => {
	test("extractSenderIdentities never mixes DM recipient into bot identities on fromMe=true", () => {
		const storedPairs: Array<{ lid: string; pn: string }> = []
		const sock = createMockSock({
			onStorePairs: (pairs) => storedPairs.push(...pairs),
		})

		const rawMsg = {
			key: {
				remoteJid: "102246310256806@lid",
				remoteJidAlt: "628895573752@s.whatsapp.net",
				fromMe: true,
				id: "MSG_DM_OUT_1",
			},
			message: { conversation: "hello" },
		} as unknown as WAMessage

		const result = extractSenderIdentities(sock, rawMsg)
		expect(result.senderIdentities).toContain("6283199219663@s.whatsapp.net")
		expect(result.senderIdentities).toContain("55955454697708@lid")
		expect(result.senderIdentities).not.toContain("102246310256806@lid")
		expect(result.senderIdentities).not.toContain("628895573752@s.whatsapp.net")

		// Only the bot's own 1:1 pair may be stored; never a cross-mapped pair with the recipient
		expect(storedPairs).toEqual([
			{ lid: "55955454697708@lid", pn: "6283199219663@s.whatsapp.net" },
		])
	})

	test("extractSenderIdentities stores only 1:1 participant pair for incoming group messages", () => {
		const storedPairs: Array<{ lid: string; pn: string }> = []
		const sock = createMockSock({
			onStorePairs: (pairs) => storedPairs.push(...pairs),
		})

		const rawMsg = {
			key: {
				remoteJid: "120363315347805879@g.us",
				participant: "178409284091930@lid",
				participantAlt: "62895402921539@s.whatsapp.net",
				fromMe: false,
				id: "MSG_GRP_IN_1",
			},
			message: { conversation: "hi group" },
		} as unknown as WAMessage

		const result = extractSenderIdentities(sock, rawMsg)
		expect(result.senderIdentities).toEqual([
			"178409284091930@lid",
			"62895402921539@s.whatsapp.net",
		])
		expect(storedPairs).toEqual([
			{ lid: "178409284091930@lid", pn: "62895402921539@s.whatsapp.net" },
		])
	})

	test("extractSenderIdentities stores only 1:1 remoteJid pair for incoming DM messages", () => {
		const storedPairs: Array<{ lid: string; pn: string }> = []
		const sock = createMockSock({
			onStorePairs: (pairs) => storedPairs.push(...pairs),
		})

		const rawMsg = {
			key: {
				remoteJid: "102246310256806@lid",
				remoteJidAlt: "628895573752@s.whatsapp.net",
				fromMe: false,
				id: "MSG_DM_IN_1",
			},
			message: { conversation: "hi bot" },
		} as unknown as WAMessage

		const result = extractSenderIdentities(sock, rawMsg)
		expect(result.senderIdentities).toContain("102246310256806@lid")
		expect(result.senderIdentities).toContain("628895573752@s.whatsapp.net")
		expect(storedPairs).toEqual([
			{ lid: "102246310256806@lid", pn: "628895573752@s.whatsapp.net" },
		])
	})

	test("commandLoader skips auto-delete and never mutates DB for fromMe or poisoned owner mappings", async () => {
		const sendMessage = mock(async () => ({}))
		const addAutoDeleteSpy = mock(async () => {})
		const origIsBlacklisted = commandRepository.isBlacklisted
		const origIsAutoDelete = commandRepository.isAutoDelete
		const origGetAutoDeleteList = commandRepository.getAutoDeleteList
		const origAddAutoDelete = commandRepository.addAutoDelete
		const origIsOwner = commandRepository.isOwner
		const origGetGroupSettings = commandRepository.getGroupSettings

		const loaderInternal = commandLoader as unknown as { loaded: boolean }
		const origLoaded = loaderInternal.loaded
		loaderInternal.loaded = true
		commandRepository.isBlacklisted = async () => false
		commandRepository.isAutoDelete = async () => true
		commandRepository.getAutoDeleteList = async () => [
			{
				agentId: "agent_test",
				jid: "120363315347805879@g.us",
				userJid: "102246310256806@lid",
				createdAt: new Date(),
			},
		]
		commandRepository.addAutoDelete = addAutoDeleteSpy
		commandRepository.isOwner = async () => true
		commandRepository.getGroupSettings = async () => ({
			agentId: "agent_test",
			jid: "120363315347805879@g.us",
			botEnabled: false,
			welcomeEnabled: false,
			goodbyeEnabled: false,
		})

		try {
			const sock = createMockSock({
				onSendMessage: sendMessage,
				getPNForLID: async () => "6283199219663@s.whatsapp.net",
				getLIDForPN: async () => "55955454697708@lid",
			})

			// Case 1: bot's own fromMe message must never be deleted or trigger addAutoDelete
			await commandLoader.executeMessage("agent_test", sock, {
				key: {
					remoteJid: "120363315347805879@g.us",
					fromMe: true,
					id: "SELF_DEL_TEST_1",
				},
				message: { conversation: "bot reply" },
			} as unknown as WAMessage)

			expect(sendMessage).not.toHaveBeenCalled()
			expect(addAutoDeleteSpy).not.toHaveBeenCalled()

			// Case 2: owner message must never be deleted even if matched in auto-delete table
			await commandLoader.executeMessage("agent_test", sock, {
				key: {
					remoteJid: "120363315347805879@g.us",
					participant: "69901314187305@lid",
					participantAlt: "6283178474470@s.whatsapp.net",
					fromMe: false,
					id: "OWNER_DEL_TEST_1",
				},
				message: { conversation: "owner message" },
			} as unknown as WAMessage)

			expect(sendMessage).not.toHaveBeenCalled()
			expect(addAutoDeleteSpy).not.toHaveBeenCalled()
		} finally {
			loaderInternal.loaded = origLoaded
			commandRepository.isBlacklisted = origIsBlacklisted
			commandRepository.isAutoDelete = origIsAutoDelete
			commandRepository.getAutoDeleteList = origGetAutoDeleteList
			commandRepository.addAutoDelete = origAddAutoDelete
			commandRepository.isOwner = origIsOwner
			commandRepository.getGroupSettings = origGetGroupSettings
		}
	})

	test("isConsistentLidPnPair requires mutual forward and reverse confirmation", async () => {
		expect(
			await isConsistentLidPnPair(
				{
					getPNForLID: async () => "6283178474470@s.whatsapp.net",
					getLIDForPN: async () => "69901314187305@lid",
				},
				"6283178474470@s.whatsapp.net",
				"69901314187305@lid",
			),
		).toBe(true)

		// One-way mapping (missing forward lookup) must be rejected
		expect(
			await isConsistentLidPnPair(
				{
					getPNForLID: async () => "6283178474470@s.whatsapp.net",
					getLIDForPN: async () => null,
				},
				"6283178474470@s.whatsapp.net",
				"277871566311679@lid",
			),
		).toBe(false)

		// Mismatched forward lookup (poisoned cross-map) must be rejected
		expect(
			await isConsistentLidPnPair(
				{
					getPNForLID: async () => "6283178474470@s.whatsapp.net",
					getLIDForPN: async () => "69901314187305@lid",
				},
				"6283178474470@s.whatsapp.net",
				"277871566311679@lid",
			),
		).toBe(false)
	})

	test("getOwnerRole stays strictly read-only and blocks poisoned or one-way mappings", async () => {
		const origGetOwnerRole = commandRepository.getOwnerRole
		const origGetOwners = commandRepository.getOwners
		const origAddOwner = commandRepository.addOwner
		const addOwnerSpy = mock(async () => {})

		commandRepository.getOwnerRole = async (_agentId, userJid) => {
			const list = Array.isArray(userJid) ? userJid : [userJid]
			return list.includes("6283178474470@s.whatsapp.net") ? "master" : null
		}
		commandRepository.getOwners = async () => [
			{
				agentId: "agent_arif",
				userJid: "6283178474470@s.whatsapp.net",
				role: "master",
				createdAt: new Date(),
			},
		]
		commandRepository.addOwner = addOwnerSpy

		try {
			// Case 1: Poisoned reverse LID -> owner PN must be rejected and never persisted
			const poisonedSock = createMockSock({
				userId: "6283178474470:1@s.whatsapp.net",
				userLid: "69901314187305:1@lid",
				getPNForLID: async (lid) =>
					lid === "277871566311679@lid" ? "6283178474470@s.whatsapp.net" : null,
				getLIDForPN: async (pn) =>
					pn === "6283178474470@s.whatsapp.net" ? "69901314187305@lid" : null,
			})
			const poisonedCtx = buildCommandContext(
				"agent_arif",
				poisonedSock,
				{
					key: {
						remoteJid: "120363315347805879@g.us",
						participant: "277871566311679@lid",
						fromMe: false,
						id: "MSG_POISON_OWNER_1",
					},
					message: { conversation: ".hoshino" },
				} as unknown as WAMessage,
				".",
				"hoshino",
				[],
			)
			expect(await poisonedCtx.getOwnerRole()).toBeNull()
			expect(addOwnerSpy).not.toHaveBeenCalled()

			// Case 2: One-way mapping (missing reverse or forward) must be rejected and never persisted
			const oneWaySock = createMockSock({
				userId: "6283178474470:1@s.whatsapp.net",
				userLid: "69901314187305:1@lid",
				getPNForLID: async () => "6283178474470@s.whatsapp.net",
				getLIDForPN: async () => null,
			})
			const oneWayCtx = buildCommandContext(
				"agent_arif",
				oneWaySock,
				{
					key: {
						remoteJid: "120363315347805879@g.us",
						participant: "277871566311679@lid",
						fromMe: false,
						id: "MSG_ONEWAY_OWNER_1",
					},
					message: { conversation: ".hoshino" },
				} as unknown as WAMessage,
				".",
				"hoshino",
				[],
			)
			expect(await oneWayCtx.getOwnerRole()).toBeNull()
			expect(addOwnerSpy).not.toHaveBeenCalled()

			// Case 3: Genuine bidirectional owner mapping succeeds without mutating DB
			const validSock = createMockSock({
				userId: "6283178474470:1@s.whatsapp.net",
				userLid: "69901314187305:1@lid",
				getPNForLID: async (lid) =>
					lid === "69901314187305@lid" ? "6283178474470@s.whatsapp.net" : null,
				getLIDForPN: async (pn) =>
					pn === "6283178474470@s.whatsapp.net" ? "69901314187305@lid" : null,
			})
			const validCtx = buildCommandContext(
				"agent_arif",
				validSock,
				{
					key: {
						remoteJid: "120363315347805879@g.us",
						participant: "69901314187305@lid",
						fromMe: false,
						id: "MSG_VALID_OWNER_1",
					},
					message: { conversation: ".hoshino" },
				} as unknown as WAMessage,
				".",
				"hoshino",
				[],
			)
			expect(await validCtx.getOwnerRole()).toBe("master")
			expect(addOwnerSpy).not.toHaveBeenCalled()
		} finally {
			commandRepository.getOwnerRole = origGetOwnerRole
			commandRepository.getOwners = origGetOwners
			commandRepository.addOwner = origAddOwner
		}
	})

	test("withTimeout resolves fallback and resolveUserIdentities skips USync for known LIDs", async () => {
		const fallback = await withTimeout(
			new Promise<string>(() => {}),
			20,
			"timed-out",
		)
		expect(fallback).toBe("timed-out")

		const getLIDForPNSpy = mock(async () => "178409284091930@lid")
		const sock = createMockSock({
			getLIDForPN: getLIDForPNSpy,
			getPNForLID: async () => null,
		})

		// Bare LID digits supplied alongside @s.whatsapp.net must skip USync getLIDForPN
		await resolveUserIdentities(
			sock,
			["178409284091930@lid", "178409284091930@s.whatsapp.net"],
			null,
			true,
		)
		expect(getLIDForPNSpy).not.toHaveBeenCalled()
	})
})
