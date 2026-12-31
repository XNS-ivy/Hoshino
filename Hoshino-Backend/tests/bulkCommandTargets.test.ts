import { describe, expect, it, spyOn } from "bun:test"
import autodeleteCmd from "../src/commands/group/autodelete"
import delnoteCmd from "../src/commands/group/delnote"
import disableautodeleteCmd from "../src/commands/group/disableautodelete"
import disablecmdCmd from "../src/commands/group/disablecmd"
import enablecmdCmd from "../src/commands/group/enablecmd"
import kickCmd from "../src/commands/group/kick"
import blacklistCmd from "../src/commands/owner/blacklist"
import whitelistCmd from "../src/commands/owner/whitelist"
import type { CommandContext, ICommand } from "@customTypes/command"
import { extractTargetJidsFromContext } from "@modules/baileys/utils/groupHelper"
import { commandRepository } from "@repositories/command.repository"
import { productivityRepository } from "@repositories/productivity.repository"
import { commandLoader } from "@services/commandLoader"
import type { GroupMetadata, WASocket } from "baileys"

const GROUP_JID = "120363000000000001@g.us"
const BOT_PN = "6280000000001@s.whatsapp.net"
const BOT_LID = "10000000000001@lid"
const OWNER_PN = "6281111111111@s.whatsapp.net"
const OWNER_LID = "11111111111111@lid"
const USER1_PN = "6282222222222@s.whatsapp.net"
const USER1_LID = "22222222222222@lid"
const USER2_PN = "6283333333333@s.whatsapp.net"
const USER2_LID = "33333333333333@lid"

function createMockGroupMeta(): GroupMetadata {
	return {
		id: GROUP_JID,
		subject: "Bulk Test Group",
		creation: 1,
		owner: OWNER_PN,
		desc: "",
		descId: "",
		restrict: false,
		announce: false,
		participants: [
			{ id: BOT_PN, phoneNumber: BOT_PN, lid: BOT_LID, admin: "admin" },
			{ id: OWNER_PN, phoneNumber: OWNER_PN, lid: OWNER_LID, admin: "superadmin" },
			{ id: USER1_PN, phoneNumber: USER1_PN, lid: USER1_LID, admin: null },
			{ id: USER2_PN, phoneNumber: USER2_PN, lid: USER2_LID, admin: null },
		],
	} as unknown as GroupMetadata
}

function createMockContext(opts: {
	commandName: string
	mentions?: string[]
	quotedSenderJid?: string | null
	isGroup?: boolean
	groupMeta?: GroupMetadata | null
	updateBlockStatus?: WASocket["updateBlockStatus"]
	groupParticipantsUpdate?: WASocket["groupParticipantsUpdate"]
}) {
	const replies: Array<string | { text?: string; mentions?: string[] }> = []
	const groupMeta =
		opts.groupMeta === undefined ? createMockGroupMeta() : opts.groupMeta

	const sock = {
		user: { id: BOT_PN, lid: BOT_LID },
		authState: { creds: { me: { id: BOT_PN, lid: BOT_LID } } },
		signalRepository: {
			lidMapping: {
				getPNForLID: async () => null,
				getLIDForPN: async () => null,
				storeLIDPNMappings: async () => undefined,
			},
		},
		groupMetadata: async () => groupMeta,
		groupParticipantsUpdate:
			opts.groupParticipantsUpdate ||
			(async (_jid: string, participants: string[]) =>
				participants.map((p) => ({ jid: p, status: "200" }))),
		updateBlockStatus: opts.updateBlockStatus || (async () => undefined),
	} as unknown as WASocket

	const ctx = {
		agentId: "agent-bulk-test",
		sock,
		jid: GROUP_JID,
		senderJid: OWNER_PN,
		prefix: ".",
		commandName: opts.commandName,
		isGroup: opts.isGroup ?? true,
		getMentions: async () => opts.mentions ?? [],
		getQuotedMessage: async () =>
			opts.quotedSenderJid ? { senderJid: opts.quotedSenderJid } : null,
		getGroupMetadata: async () => groupMeta,
		reply: async (content: string | { text?: string; mentions?: string[] }) => {
			replies.push(content)
		},
	} as unknown as CommandContext

	return { ctx, replies }
}

describe("extractTargetJidsFromContext", () => {
	it("expands comma-separated phone numbers and ignores group JIDs and short tokens", async () => {
		const { ctx } = createMockContext({
			commandName: "autodelete",
			mentions: [USER1_PN],
		})
		const result = await extractTargetJidsFromContext(ctx, [
			"6283333333333,",
			"6284444444444",
			GROUP_JID,
			"123",
			"spammer",
		])
		expect(result).toContain(USER1_PN)
		expect(result).toContain("6283333333333@s.whatsapp.net")
		expect(result).toContain("6284444444444@s.whatsapp.net")
		expect(result).not.toContain(GROUP_JID)
	})

	it("falls back to quoted senderJid when no mentions or numeric args exist", async () => {
		const { ctx } = createMockContext({
			commandName: "kick",
			quotedSenderJid: USER2_PN,
		})
		const result = await extractTargetJidsFromContext(ctx, ["reason"])
		expect(result).toEqual([USER2_PN])
	})
})

describe("Bulk Group & Owner Commands", () => {
	it("autodelete processes multiple targets, dedupes LID/PN, and skips bot & owner", async () => {
		const addedCalls: string[][] = []
		const addSpy = spyOn(commandRepository, "addAutoDelete").mockImplementation(
			async (_agentId, identities) => {
				addedCalls.push(Array.isArray(identities) ? identities : [identities])
			},
		)
		const ownerSpy = spyOn(commandRepository, "isOwner").mockImplementation(
			async (_agentId, identities) => identities.includes(OWNER_PN),
		)

		try {
			const { ctx, replies } = createMockContext({
				commandName: "autodelete",
				mentions: [USER1_LID, USER1_PN, USER2_PN, BOT_PN, OWNER_PN],
			})
			await autodeleteCmd.execute([], ctx)

			expect(addedCalls.length).toBe(2)
			const reply = replies[0] as { text: string; mentions: string[] }
			expect(reply.mentions).toEqual([USER1_PN, USER2_PN])
			expect(reply.text).toContain("Bot account")
			expect(reply.text).toContain("Bot Owner")
		} finally {
			addSpy.mockRestore()
			ownerSpy.mockRestore()
		}
	})

	it("disableautodelete removes multiple targets in one invocation", async () => {
		const removedCalls: string[][] = []
		const removeSpy = spyOn(
			commandRepository,
			"removeAutoDelete",
		).mockImplementation(async (_agentId, identities) => {
			removedCalls.push(Array.isArray(identities) ? identities : [identities])
		})

		try {
			const { ctx, replies } = createMockContext({
				commandName: "disableautodelete",
				mentions: [USER1_PN, USER2_PN],
			})
			await disableautodeleteCmd.execute([], ctx)

			expect(removedCalls.length).toBe(2)
			const reply = replies[0] as { text: string; mentions: string[] }
			expect(reply.mentions).toEqual([USER1_PN, USER2_PN])
		} finally {
			removeSpy.mockRestore()
		}
	})

	it("kick removes multiple targets and skips bot & owner", async () => {
		const kickedJids: string[] = []
		const ownerSpy = spyOn(commandRepository, "isOwner").mockImplementation(
			async (_agentId, identities) => identities.includes(OWNER_PN),
		)

		try {
			const { ctx, replies } = createMockContext({
				commandName: "kick",
				mentions: [USER1_PN, USER2_PN, BOT_PN, OWNER_PN],
				groupParticipantsUpdate: (async (
					_jid: string,
					participants: string[],
				) => {
					kickedJids.push(...participants)
					return participants.map((p) => ({
						jid: p,
						status: "200",
						content: { tag: "participant", attrs: {} },
					}))
				}) as unknown as WASocket["groupParticipantsUpdate"],
			})
			await kickCmd.execute([], ctx)

			expect(kickedJids).toEqual([USER1_PN, USER2_PN])
			const reply = replies[0] as { text: string; mentions: string[] }
			expect(reply.mentions).toEqual([USER1_PN, USER2_PN])
			expect(reply.text).toContain("Bot account")
			expect(reply.text).toContain("Bot Owner")
		} finally {
			ownerSpy.mockRestore()
		}
	})

	it("blacklist handles multiple targets with non-target reason tokens and skips bot/owner", async () => {
		const calls: Array<{ identities: string[]; reason: string }> = []
		const addSpy = spyOn(commandRepository, "addBlacklist").mockImplementation(
			async (_agentId, identities, reason) => {
				calls.push({
					identities: Array.isArray(identities) ? identities : [identities],
					reason: reason || "",
				})
			},
		)
		const ownerSpy = spyOn(commandRepository, "isOwner").mockImplementation(
			async (_agentId, identities) => identities.includes(OWNER_PN),
		)

		try {
			const { ctx, replies } = createMockContext({
				commandName: "blacklist",
				mentions: [USER1_PN, USER2_PN, BOT_PN, OWNER_PN],
			})
			await blacklistCmd.execute(
				["@22222222222222", "@33333333333333", "Flood", "Spam"],
				ctx,
			)

			expect(calls.length).toBe(2)
			expect(calls[0]?.reason).toBe("Flood Spam")
			expect(calls[1]?.reason).toBe("Flood Spam")
			const reply = replies[0] as { text: string; mentions: string[] }
			expect(reply.mentions).toEqual([USER1_PN, USER2_PN])
			expect(reply.text).toContain("Flood Spam")
		} finally {
			addSpy.mockRestore()
			ownerSpy.mockRestore()
		}
	})

	it("whitelist removes multiple targets in one invocation", async () => {
		const calls: string[][] = []
		const removeSpy = spyOn(
			commandRepository,
			"removeBlacklist",
		).mockImplementation(async (_agentId, identities) => {
			calls.push(Array.isArray(identities) ? identities : [identities])
		})

		try {
			const { ctx, replies } = createMockContext({
				commandName: "whitelist",
				mentions: [USER1_PN, USER2_PN],
			})
			await whitelistCmd.execute([], ctx)

			expect(calls.length).toBe(2)
			const reply = replies[0] as { text: string; mentions: string[] }
			expect(reply.mentions).toEqual([USER1_PN, USER2_PN])
		} finally {
			removeSpy.mockRestore()
		}
	})

	it("disablecmd & enablecmd process multiple commands, dedupe aliases, and protect lockout commands", async () => {
		const mockCommands = [
			{ name: ["sticker", "s"] },
			{ name: ["brat"] },
			{ name: ["disablecmd"] },
		] as unknown as ICommand[]
		const loaderSpy = spyOn(commandLoader, "getAllCommands").mockReturnValue(
			mockCommands,
		)
		const resetSpy = spyOn(
			commandRepository,
			"resetGroupCommandStatus",
		).mockResolvedValue(undefined)
		const statusCalls: Array<{ cmd: string; status: string }> = []
		const setSpy = spyOn(
			commandRepository,
			"setGroupCommandStatus",
		).mockImplementation(async (_agentId, _jid, cmd, status) => {
			statusCalls.push({ cmd, status })
		})

		try {
			const disableCtx = createMockContext({ commandName: "disablecmd" })
			await disablecmdCmd.execute(
				["sticker,", "s", "brat", "disablecmd", "unknowncmd"],
				disableCtx.ctx,
			)
			expect(statusCalls).toEqual([
				{ cmd: "sticker", status: "disabled" },
				{ cmd: "brat", status: "disabled" },
			])
			expect(String(disableCtx.replies[0])).toContain("protected")
			expect(String(disableCtx.replies[0])).toContain("unknowncmd")

			statusCalls.length = 0
			const enableCtx = createMockContext({ commandName: "enablecmd" })
			await enablecmdCmd.execute(["sticker,brat", "nope"], enableCtx.ctx)
			expect(statusCalls).toEqual([
				{ cmd: "sticker", status: "enabled" },
				{ cmd: "brat", status: "enabled" },
			])
			expect(String(enableCtx.replies[0])).toContain("nope")
		} finally {
			loaderSpy.mockRestore()
			resetSpy.mockRestore()
			setSpy.mockRestore()
		}
	})

	it("delnote deletes multiple notes and reports missing keys", async () => {
		const delSpy = spyOn(
			productivityRepository,
			"deleteGroupNote",
		).mockImplementation(async (_agentId, _jid, key) => key !== "missing")

		try {
			const { ctx, replies } = createMockContext({ commandName: "delnote" })
			await delnoteCmd.execute(["rules,", "faq", "missing"], ctx)
			const text = String(replies[0])
			expect(text).toContain("rules")
			expect(text).toContain("faq")
			expect(text).toContain("missing")
		} finally {
			delSpy.mockRestore()
		}
	})
})
