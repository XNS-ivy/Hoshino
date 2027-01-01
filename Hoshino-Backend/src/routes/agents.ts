import { socketManager } from "@modules/baileys/socket"
import { publishWhatsAppStory } from "@modules/baileys/utils/socketAutomations"
import { agentRepository } from "@repositories/agent.repository"
import { commandRepository } from "@repositories/command.repository"
import { gachaRepository } from "@repositories/gacha.repository"
import { messageRepository } from "@repositories/message.repository"
import { momoRepository } from "@repositories/momo.repository"
import { commandLoader } from "@services/commandLoader"
import {
	isConsistentLidPnPair,
	resolveUserIdentities,
} from "@services/contextBuilder"
import { Elysia, t } from "elysia"

export const agentRoutes = new Elysia({ prefix: "/api/agents" })
	// POST /api/agents - Create / Start Agent Session
	.post(
		"/",
		async ({ body, set }) => {
			try {
				const { name, phoneNumber } = body
				const { session } = await socketManager.startSock(name, phoneNumber)

				set.status = 201
				return {
					success: true,
					data: {
						agentId: session.agentId,
						name: session.agentName,
						phoneNumber: session.phoneNumber,
						status: session.status,
						pairingCode: session.pairingCode,
						qrCode: session.qrCode,
						updatedAt: session.updatedAt,
					},
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to start agent session: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				name: t.String({ minLength: 1 }),
				phoneNumber: t.Optional(t.String()),
			}),
		},
	)

	// GET /api/agents - List all agents
	.get("/", async ({ set }) => {
		try {
			const dbAgents = await agentRepository.findAllAgents()

			const result = dbAgents.map((agent) => {
				const id = agent.id
				const liveSession = socketManager.getAgentSession(id)

				return {
					agentId: id,
					name: agent.name,
					phoneNumber: agent.phoneNumber ?? liveSession?.phoneNumber,
					status: liveSession?.status ?? agent.status,
					pairingCode: liveSession?.pairingCode,
					qrCode: liveSession?.qrCode,
					createdAt: agent.createdAt,
					updatedAt: liveSession?.updatedAt ?? agent.updatedAt,
				}
			})

			return {
				success: true,
				data: result,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch agents: ${error}`,
			}
		}
	})

	// GET /api/agents/:id - Get specific agent by ID/Name
	.get("/:id", async ({ params: { id }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const agent = await agentRepository.findAgentById(safeAgentId)

			if (!agent) {
				set.status = 404
				return {
					success: false,
					message: `Agent with ID '${id}' not found`,
				}
			}

			const liveSession = socketManager.getAgentSession(safeAgentId)

			return {
				success: true,
				data: {
					agentId: safeAgentId,
					name: agent.name,
					phoneNumber: agent.phoneNumber ?? liveSession?.phoneNumber,
					status: liveSession?.status ?? agent.status,
					pairingCode: liveSession?.pairingCode,
					qrCode: liveSession?.qrCode,
					createdAt: agent.createdAt,
					updatedAt: liveSession?.updatedAt ?? agent.updatedAt,
				},
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch agent '${id}': ${error}`,
			}
		}
	})

	// POST /api/agents/:id/reconnect - Reconnect / Restart Agent
	.post("/:id/reconnect", async ({ params: { id }, body, set }) => {
		try {
			const phoneNumber = (body as { phoneNumber?: string })?.phoneNumber
			const { session } = await socketManager.reconnectAgent(id, phoneNumber)

			return {
				success: true,
				message: `Agent '${id}' reconnected successfully`,
				data: {
					agentId: session.agentId,
					status: session.status,
					pairingCode: session.pairingCode,
					qrCode: session.qrCode,
				},
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to reconnect agent '${id}': ${error}`,
			}
		}
	})

	// DELETE /api/agents/:id - Delete Agent permanently
	.delete("/:id", async ({ params: { id }, set }) => {
		try {
			await socketManager.deleteAgent(id)
			return {
				success: true,
				message: `Agent '${id}' deleted successfully`,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to delete agent '${id}': ${error}`,
			}
		}
	})

	// ── Multi-Tenant Settings Endpoints ─────────────────────────────────────

	// GET /api/agents/:id/owners - List agent owners
	.get("/:id/owners", async ({ params: { id }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const owners = await commandRepository.getOwners(safeAgentId)
			return { success: true, data: owners }
		} catch (error) {
			set.status = 500
			return { success: false, message: `Failed to fetch owners: ${error}` }
		}
	})

	// POST /api/agents/:id/owners - Add agent owner
	.post(
		"/:id/owners",
		async ({ params: { id }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const role = body.role || "owner"
				const cleanJid = commandRepository.normalizeJid(body.userJid)
				await commandRepository.addOwner(safeAgentId, cleanJid, role)

				// Auto-map counterpart (PN -> LID or LID -> PN) only when bidirectionally consistent
				const sock = socketManager.getSock(safeAgentId)
				const lidMapping = sock?.signalRepository?.lidMapping
				if (lidMapping) {
					if (cleanJid.endsWith("@s.whatsapp.net")) {
						try {
							const lid = await lidMapping.getLIDForPN(cleanJid)
							if (lid) {
								const cleanLid = commandRepository.normalizeJid(lid)
								if (
									await isConsistentLidPnPair(lidMapping, cleanJid, cleanLid)
								) {
									await commandRepository.addOwner(safeAgentId, cleanLid, role)
								}
							}
						} catch {}
					} else if (cleanJid.endsWith("@lid")) {
						try {
							const pn = await lidMapping.getPNForLID(cleanJid)
							if (pn) {
								const cleanPn = commandRepository.normalizeJid(pn)
								if (
									await isConsistentLidPnPair(lidMapping, cleanPn, cleanJid)
								) {
									await commandRepository.addOwner(safeAgentId, cleanPn, role)
								}
							}
						} catch {}
					}
				}

				return { success: true, message: "Owner added successfully" }
			} catch (error) {
				set.status = 500
				return { success: false, message: `Failed to add owner: ${error}` }
			}
		},
		{
			body: t.Object({
				userJid: t.String({ minLength: 1 }),
				role: t.Optional(t.String()),
			}),
		},
	)

	// DELETE /api/agents/:id/owners/:userJid - Remove agent owner
	.delete("/:id/owners/:userJid", async ({ params: { id, userJid }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const cleanJid = commandRepository.normalizeJid(userJid)
			await commandRepository.removeOwner(safeAgentId, cleanJid)

			// Also remove paired LID or PN if resolvable
			const sock = socketManager.getSock(safeAgentId)
			const lidMapping = sock?.signalRepository?.lidMapping
			if (lidMapping) {
				if (cleanJid.endsWith("@s.whatsapp.net")) {
					try {
						const lid = await lidMapping.getLIDForPN(cleanJid)
						if (lid) {
							await commandRepository.removeOwner(
								safeAgentId,
								commandRepository.normalizeJid(lid),
							)
						}
					} catch {}
				} else if (cleanJid.endsWith("@lid")) {
					try {
						const pn = await lidMapping.getPNForLID(cleanJid)
						if (pn) {
							await commandRepository.removeOwner(
								safeAgentId,
								commandRepository.normalizeJid(pn),
							)
						}
					} catch {}
				}
			}

			return { success: true, message: "Owner removed successfully" }
		} catch (error) {
			set.status = 500
			return { success: false, message: `Failed to remove owner: ${error}` }
		}
	})

	// GET /api/agents/:id/blacklist - List blacklisted users
	.get("/:id/blacklist", async ({ params: { id }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const list = await commandRepository.getBlacklist(safeAgentId)
			return { success: true, data: list }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch blacklist: ${error}`,
			}
		}
	})

	// POST /api/agents/:id/blacklist - Add blacklisted user
	.post(
		"/:id/blacklist",
		async ({ params: { id }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const sock = socketManager.getSock(safeAgentId)
				const resolvedIds = await resolveUserIdentities(
					sock,
					[body.userJid],
					null,
					true,
				)
				await commandRepository.addBlacklist(
					safeAgentId,
					resolvedIds.length > 0 ? resolvedIds : body.userJid,
					body.reason,
				)
				return { success: true, message: "User blacklisted successfully" }
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to blacklist user: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				userJid: t.String({ minLength: 1 }),
				reason: t.Optional(t.String()),
			}),
		},
	)

	// DELETE /api/agents/:id/blacklist/:userJid - Remove blacklisted user
	.delete(
		"/:id/blacklist/:userJid",
		async ({ params: { id, userJid }, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const sock = socketManager.getSock(safeAgentId)
				const resolvedIds = await resolveUserIdentities(
					sock,
					[userJid],
					null,
					true,
				)
				await commandRepository.removeBlacklist(
					safeAgentId,
					resolvedIds.length > 0 ? resolvedIds : userJid,
				)
				return {
					success: true,
					message: "User removed from blacklist successfully",
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to remove user from blacklist: ${error}`,
				}
			}
		},
	)

	// GET /api/agents/:id/autodelete - List auto-delete target users (optionally filtered by groupJid)
	.get(
		"/:id/autodelete",
		async ({ params: { id }, query, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const list = await commandRepository.getAutoDeleteList(
					safeAgentId,
					query?.groupJid,
				)
				return { success: true, data: list }
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to fetch auto-delete list: ${error}`,
				}
			}
		},
		{
			query: t.Optional(
				t.Object({
					groupJid: t.Optional(t.String()),
				}),
			),
		},
	)

	// POST /api/agents/:id/autodelete - Add auto-delete target user (scoped per group or global '*')
	.post(
		"/:id/autodelete",
		async ({ params: { id }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const sock = socketManager.getSock(safeAgentId)
				const resolvedIds = await resolveUserIdentities(
					sock,
					[body.userJid],
					null,
					true,
				)
				const credsMe = sock?.authState?.creds?.me
				const botIds = commandRepository.normalizeJidList([
					sock?.user?.id,
					sock?.user?.lid,
					credsMe?.id,
					credsMe?.lid,
				])
				const candidateIds =
					resolvedIds.length > 0
						? resolvedIds
						: commandRepository.normalizeJidList([body.userJid])
				if (candidateIds.some((cid) => botIds.includes(cid))) {
					set.status = 400
					return {
						success: false,
						message: "Bot cannot add itself to auto-delete list",
					}
				}
				if (await commandRepository.isOwner(safeAgentId, candidateIds)) {
					set.status = 400
					return {
						success: false,
						message: "Cannot add Bot Owner to auto-delete list",
					}
				}
				await commandRepository.addAutoDelete(
					safeAgentId,
					candidateIds,
					body.groupJid || "*",
				)
				return { success: true, message: "User added to auto-delete list" }
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to add user to auto-delete list: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				userJid: t.String({ minLength: 1 }),
				groupJid: t.Optional(t.String()),
			}),
		},
	)

	// DELETE /api/agents/:id/autodelete/:userJid - Remove auto-delete user (scoped per group or all)
	.delete(
		"/:id/autodelete/:userJid",
		async ({ params: { id, userJid }, query, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const sock = socketManager.getSock(safeAgentId)
				const resolvedIds = await resolveUserIdentities(
					sock,
					[userJid],
					null,
					true,
				)
				await commandRepository.removeAutoDelete(
					safeAgentId,
					resolvedIds.length > 0 ? resolvedIds : userJid,
					query?.groupJid,
				)
				return {
					success: true,
					message: "User removed from auto-delete list",
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to remove user from auto-delete list: ${error}`,
				}
			}
		},
		{
			query: t.Optional(
				t.Object({
					groupJid: t.Optional(t.String()),
				}),
			),
		},
	)

	// GET /api/agents/:id/commands - List all commands & global status for agent
	.get("/:id/commands", async ({ params: { id }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			await commandLoader.init()
			const allCmds = commandLoader.getAllCommands()
			const toggles = await commandRepository.getAllCommandToggles(safeAgentId)
			const toggleMap = new Map(
				toggles.map((t) => [t.commandName.toLowerCase(), t.status]),
			)

			const result = allCmds.map((cmd) => {
				const rawName = Array.isArray(cmd.name) ? cmd.name[0] : cmd.name
				const primaryName = (rawName || "").toLowerCase()
				const aliases = (Array.isArray(cmd.name) ? cmd.name.slice(1) : []).map(
					(a) => a.toLowerCase(),
				)

				// Check primary name or any alias in toggleMap
				let status = toggleMap.get(primaryName)
				if (!status) {
					for (const alias of aliases) {
						if (toggleMap.has(alias)) {
							status = toggleMap.get(alias)
							break
						}
					}
				}

				return {
					name: primaryName,
					aliases,
					category: cmd.category || "general",
					description: cmd.description,
					access: cmd.access || "user",
					needAdminRegisterThisCommand: !!cmd.needAdminRegisterThisCommand,
					status: status || "enabled",
				}
			})

			return { success: true, data: result }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch command toggles: ${error}`,
			}
		}
	})

	// PATCH /api/agents/:id/commands/:commandName - Set global command status
	.patch(
		"/:id/commands/:commandName",
		async ({ params: { id, commandName }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				await commandLoader.init()
				const allCmds = commandLoader.getAllCommands()
				const target = commandName.toLowerCase()
				const found = allCmds.find((c) => {
					const names = (Array.isArray(c.name) ? c.name : [c.name]).map((n) =>
						n.toLowerCase(),
					)
					return names.includes(target)
				})
				const rawFound = found
					? Array.isArray(found.name)
						? found.name[0]
						: found.name
					: target
				const canonicalName = (rawFound || target).toLowerCase()

				await commandRepository.setGlobalCommandStatus(
					safeAgentId,
					canonicalName,
					body.status,
				)
				return {
					success: true,
					message: `Command '${canonicalName}' status set to '${body.status}'`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to set command status: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				status: t.Union([t.Literal("enabled"), t.Literal("disabled")]),
			}),
		},
	)

	// GET /api/agents/:id/contacts - List saved contacts for auto-complete
	.get("/:id/contacts", async ({ params: { id }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const contacts = await messageRepository.findContactsByAgent(safeAgentId)
			return { success: true, data: contacts }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch contacts: ${error}`,
			}
		}
	})

	// GET /api/agents/:id/groups - List all groups & listening settings for agent
	.get("/:id/groups", async ({ params: { id }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const groups = await commandRepository.getAllGroupSettings(safeAgentId)
			const sock = socketManager.getSock(safeAgentId)

			const enrichedGroups = await Promise.all(
				groups.map(async (g) => {
					let subject = g.subject || undefined
					if (sock && (!subject || subject === g.jid)) {
						try {
							const meta = await sock.groupMetadata(g.jid)
							if (meta?.subject) {
								subject = meta.subject
							}
						} catch {
							/* ignore metadata fetch error */
						}
					}
					return {
						...g,
						subject: subject || g.jid,
					}
				}),
			)

			return { success: true, data: enrichedGroups }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch groups: ${error}`,
			}
		}
	})

	// GET /api/agents/:id/groups/:jid - Get group settings
	.get("/:id/groups/:jid", async ({ params: { id, jid }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const settings = await commandRepository.getGroupSettings(
				safeAgentId,
				jid,
			)
			return { success: true, data: settings }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch group settings: ${error}`,
			}
		}
	})

	// PATCH /api/agents/:id/groups/:jid - Update group settings
	.patch(
		"/:id/groups/:jid",
		async ({ params: { id, jid }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const updated = await commandRepository.updateGroupSettings(
					safeAgentId,
					jid,
					body,
				)
				if (
					body.aiAutoReplyEnabled !== undefined ||
					body.botEnabled !== undefined
				) {
					const agent = await agentRepository.findAgentById(safeAgentId)
					await commandRepository.syncGroupAiCommandOverrides(
						safeAgentId,
						jid,
						Boolean(agent?.aiAutoReplyEnabled),
					)
				}
				return { success: true, data: updated }
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to update group settings: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				botEnabled: t.Optional(t.Boolean()),
				welcomeEnabled: t.Optional(t.Boolean()),
				goodbyeEnabled: t.Optional(t.Boolean()),
				antiLinkEnabled: t.Optional(t.Boolean()),
				antiToxicEnabled: t.Optional(t.Boolean()),
				antiDeleteEnabled: t.Optional(t.Boolean()),
				toxicWords: t.Optional(t.Array(t.String())),
				welcomeTemplate: t.Optional(t.Nullable(t.String())),
				goodbyeTemplate: t.Optional(t.Nullable(t.String())),
				customPrefix: t.Optional(t.Nullable(t.String())),
				cooldownEnabled: t.Optional(t.Boolean()),
				cooldownWindowMinutes: t.Optional(t.Nullable(t.Integer())),
				cooldownQuota: t.Optional(t.Nullable(t.Integer())),
				aiAutoReplyEnabled: t.Optional(t.Boolean()),
				aiReplyMode: t.Optional(
					t.Nullable(t.Union([t.Literal("concise"), t.Literal("normal")])),
				),
				birthdayAnnounceEnabled: t.Optional(t.Boolean()),
			}),
		},
	)

	// GET /api/agents/:id/groups/:jid/commands - List all commands and group status
	.get("/:id/groups/:jid/commands", async ({ params: { id, jid }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			await commandLoader.init()
			const allCmds = commandLoader.getAllCommands()
			const globalToggles =
				await commandRepository.getAllCommandToggles(safeAgentId)
			const globalToggleMap = new Map(
				globalToggles.map((t) => [t.commandName.toLowerCase(), t.status]),
			)

			const groupOverrides = await commandRepository.getGroupCommands(
				safeAgentId,
				jid,
			)
			const groupOverrideMap = new Map(
				groupOverrides.map((g) => [g.commandName.toLowerCase(), g.status]),
			)

			const result = allCmds.map((cmd) => {
				const rawName = Array.isArray(cmd.name) ? cmd.name[0] : cmd.name
				const primaryName = (rawName || "").toLowerCase()
				const aliases = (Array.isArray(cmd.name) ? cmd.name.slice(1) : []).map(
					(a) => a.toLowerCase(),
				)
				const isRegisteredReq = !!cmd.needAdminRegisterThisCommand

				// Check primary name or any alias for an override
				let override = groupOverrideMap.get(primaryName)
				if (!override) {
					for (const alias of aliases) {
						if (groupOverrideMap.has(alias)) {
							override = groupOverrideMap.get(alias)
							break
						}
					}
				}

				const effectiveStatus: "enabled" | "disabled" = override
					? override
					: isRegisteredReq
						? "disabled"
						: "enabled"

				return {
					name: primaryName,
					aliases,
					category: cmd.category || "general",
					description: cmd.description,
					access: cmd.access || "user",
					needAdminRegisterThisCommand: isRegisteredReq,
					globalStatus: globalToggleMap.get(primaryName) || "enabled",
					status: effectiveStatus,
					isCustomized: override !== undefined,
				}
			})

			return { success: true, data: result }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch group commands: ${error}`,
			}
		}
	})

	// PATCH /api/agents/:id/groups/:jid/commands/:commandName - Set command status for group
	.patch(
		"/:id/groups/:jid/commands/:commandName",
		async ({ params: { id, jid, commandName }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				await commandLoader.init()
				const allCmds = commandLoader.getAllCommands()
				const target = commandName.toLowerCase()
				const found = allCmds.find((c) => {
					const names = (Array.isArray(c.name) ? c.name : [c.name]).map((n) =>
						n.toLowerCase(),
					)
					return names.includes(target)
				})
				const rawFound = found
					? Array.isArray(found.name)
						? found.name[0]
						: found.name
					: target
				const canonicalName = (rawFound || target).toLowerCase()

				// Clean up any stale alias overrides
				if (found) {
					const allAliases = (
						Array.isArray(found.name) ? found.name : [found.name]
					).map((n) => n.toLowerCase())
					await commandRepository.resetGroupCommandStatus(
						safeAgentId,
						jid,
						allAliases,
					)
				}

				await commandRepository.setGroupCommandStatus(
					safeAgentId,
					jid,
					canonicalName,
					body.status,
				)
				return {
					success: true,
					message: `Command '${canonicalName}' in group '${jid}' set to '${body.status}'`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to set group command status: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				status: t.Union([t.Literal("enabled"), t.Literal("disabled")]),
			}),
		},
	)

	// DELETE /api/agents/:id/groups/:jid/commands/:commandName - Reset group command to default policy
	.delete(
		"/:id/groups/:jid/commands/:commandName",
		async ({ params: { id, jid, commandName }, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				await commandLoader.init()
				const allCmds = commandLoader.getAllCommands()
				const target = commandName.toLowerCase()
				const found = allCmds.find((c) => {
					const names = (Array.isArray(c.name) ? c.name : [c.name]).map((n) =>
						n.toLowerCase(),
					)
					return names.includes(target)
				})
				const namesToDelete = found
					? (Array.isArray(found.name) ? found.name : [found.name]).map((n) =>
							n.toLowerCase(),
						)
					: [target]

				await commandRepository.resetGroupCommandStatus(
					safeAgentId,
					jid,
					namesToDelete,
				)
				return {
					success: true,
					message: `Command '${commandName}' in group '${jid}' reset to default`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to reset group command: ${error}`,
				}
			}
		},
	)

	// POST /api/agents/:id/groups/:jid/commands/batch - Batch update group commands
	.post(
		"/:id/groups/:jid/commands/batch",
		async ({ params: { id, jid }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				await commandLoader.init()
				const allCmds = commandLoader.getAllCommands()

				if (body.action === "reset_all") {
					await commandRepository.resetAllGroupCommands(safeAgentId, jid)
					return {
						success: true,
						message: "All group command overrides reset to default",
					}
				}

				const targetCmds = body.category
					? allCmds.filter((c) => c.category === body.category)
					: allCmds

				const targetStatus =
					body.action === "enable_all" ? "enabled" : "disabled"
				for (const cmd of targetCmds) {
					const primaryName = (
						Array.isArray(cmd.name) ? cmd.name[0] : cmd.name
					)?.toLowerCase()
					if (primaryName) {
						const allAliases = (
							Array.isArray(cmd.name) ? cmd.name : [cmd.name]
						).map((n) => n.toLowerCase())
						await commandRepository.resetGroupCommandStatus(
							safeAgentId,
							jid,
							allAliases,
						)
						await commandRepository.setGroupCommandStatus(
							safeAgentId,
							jid,
							primaryName,
							targetStatus,
						)
					}
				}

				return {
					success: true,
					message: `Successfully set ${targetCmds.length} commands to ${targetStatus}`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to batch update group commands: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				action: t.Union([
					t.Literal("enable_all"),
					t.Literal("disable_all"),
					t.Literal("reset_all"),
				]),
				category: t.Optional(t.String()),
			}),
		},
	)

	// GET /api/agents/:id/groups/:jid/autodelete - List auto-delete targets for this specific group
	.get("/:id/groups/:jid/autodelete", async ({ params: { id, jid }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const list = await commandRepository.getAutoDeleteList(safeAgentId, jid)
			return { success: true, data: list }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch group auto-delete list: ${error}`,
			}
		}
	})

	// POST /api/agents/:id/groups/:jid/autodelete - Add auto-delete target in this group
	.post(
		"/:id/groups/:jid/autodelete",
		async ({ params: { id, jid }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const sock = socketManager.getSock(safeAgentId)
				const resolvedIds = await resolveUserIdentities(
					sock,
					[body.userJid],
					null,
					true,
				)
				const credsMe = sock?.authState?.creds?.me
				const botIds = commandRepository.normalizeJidList([
					sock?.user?.id,
					sock?.user?.lid,
					credsMe?.id,
					credsMe?.lid,
				])
				const candidateIds =
					resolvedIds.length > 0
						? resolvedIds
						: commandRepository.normalizeJidList([body.userJid])
				if (candidateIds.some((cid) => botIds.includes(cid))) {
					set.status = 400
					return {
						success: false,
						message: "Bot cannot add itself to auto-delete list",
					}
				}
				if (await commandRepository.isOwner(safeAgentId, candidateIds)) {
					set.status = 400
					return {
						success: false,
						message: "Cannot add Bot Owner to auto-delete list",
					}
				}
				await commandRepository.addAutoDelete(safeAgentId, candidateIds, jid)
				return {
					success: true,
					message: "User added to auto-delete list for this group",
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to add user to group auto-delete list: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				userJid: t.String({ minLength: 1 }),
			}),
		},
	)

	// DELETE /api/agents/:id/groups/:jid/autodelete/:userJid - Remove auto-delete target from this group
	.delete(
		"/:id/groups/:jid/autodelete/:userJid",
		async ({ params: { id, jid, userJid }, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				await commandRepository.removeAutoDelete(safeAgentId, userJid, jid)
				return {
					success: true,
					message: "User removed from auto-delete list for this group",
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to remove user from group auto-delete list: ${error}`,
				}
			}
		},
	)

	// GET /api/agents/:id/sensei - List all Sensei profiles for this agent

	.get("/:id/sensei", async ({ params: { id }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const profiles = await gachaRepository.getAllProfiles(safeAgentId)

			const enriched = await Promise.all(
				profiles.map(async (p) => {
					const pushName = await messageRepository.getPushName(
						safeAgentId,
						p.userJid,
					)
					const students = await gachaRepository.getCollection(
						safeAgentId,
						p.userJid,
					)
					const bonds = await momoRepository.getAllBonds(safeAgentId, p.userJid)
					const jidUser = p.userJid.split("@")[0] ?? p.userJid
					const fallbackName = jidUser.replace(/^[+]+/, "")

					return {
						...p,
						pushName: pushName || fallbackName,
						totalStudents: students.length,
						totalBonds: bonds.length,
						highestBondLevel: bonds[0]?.bondLevel || 1,
					}
				}),
			)

			return { success: true, data: enriched }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch Sensei profiles: ${error}`,
			}
		}
	})

	// GET /api/agents/:id/sensei/:userJid - Detail Sensei profile with students & bonds
	.get("/:id/sensei/:userJid", async ({ params: { id, userJid }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const decodedJid = decodeURIComponent(userJid)
			const profile = await gachaRepository.getOrCreateProfile(
				safeAgentId,
				decodedJid,
			)
			const pushName = await messageRepository.getPushName(
				safeAgentId,
				profile.userJid,
			)
			const students = await gachaRepository.getCollection(
				safeAgentId,
				profile.userJid,
			)
			const bonds = await momoRepository.getAllBonds(
				safeAgentId,
				profile.userJid,
			)
			const elephSummary = await gachaRepository.getElephSummary(
				safeAgentId,
				profile.userJid,
			)
			const jidUser = profile.userJid.split("@")[0] ?? profile.userJid
			const fallbackName = jidUser.replace(/^[+]+/, "")

			return {
				success: true,
				data: {
					...profile,
					pushName: pushName || fallbackName,
					students,
					bonds,
					elephSummary,
				},
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch Sensei detail: ${error}`,
			}
		}
	})

	// POST /api/agents/:id/sensei/:userJid/claim-eleph - Convert duplicate student Elephs into Pyroxenes
	.post(
		"/:id/sensei/:userJid/claim-eleph",
		async ({ params: { id, userJid }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const decodedJid = decodeURIComponent(userJid)

				let filterObj:
					| { studentNameOrId?: string | number; starGrade?: number }
					| undefined

				if (body?.starGrade !== undefined) {
					filterObj = { starGrade: body.starGrade }
				} else if (body?.studentNameOrId !== undefined) {
					filterObj = { studentNameOrId: body.studentNameOrId }
				} else if (body?.filter) {
					const trimmed = body.filter.trim()
					if (["1", "2", "3"].includes(trimmed)) {
						filterObj = { starGrade: Number(trimmed) }
					} else {
						filterObj = { studentNameOrId: trimmed }
					}
				}

				const result = await gachaRepository.claimElephToPyroxenes(
					safeAgentId,
					decodedJid,
					filterObj,
				)

				return {
					success: true,
					data: result,
					message:
						result.claimedEleph > 0
							? `Successfully claimed ${result.claimedEleph} Eleph for +${result.pyroxenesGained.toLocaleString()} Pyroxenes!`
							: "No duplicate Elephs available to claim",
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to claim Eleph: ${error}`,
				}
			}
		},
		{
			body: t.Optional(
				t.Object({
					filter: t.Optional(t.String()),
					starGrade: t.Optional(t.Number()),
					studentNameOrId: t.Optional(t.Union([t.String(), t.Number()])),
				}),
			),
		},
	)

	// PATCH /api/agents/:id/sensei/:userJid/pyroxenes - Grant or set Pyroxenes
	.patch(
		"/:id/sensei/:userJid/pyroxenes",
		async ({ params: { id, userJid }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const decodedJid = decodeURIComponent(userJid)
				let updated: unknown

				if (body.setAmount !== undefined) {
					updated = await gachaRepository.setPyroxenes(
						safeAgentId,
						decodedJid,
						body.setAmount,
					)
				} else if (body.amount !== undefined) {
					updated = await gachaRepository.addPyroxenes(
						safeAgentId,
						decodedJid,
						body.amount,
					)
				}

				return {
					success: true,
					data: updated,
					message: "Pyroxenes updated successfully",
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to update Pyroxenes: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				amount: t.Optional(t.Number()),
				setAmount: t.Optional(t.Number()),
			}),
		},
	)

	// DELETE /api/agents/:id/sensei/:userJid - Reset Sensei profile & roster
	.delete("/:id/sensei/:userJid", async ({ params: { id, userJid }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const decodedJid = decodeURIComponent(userJid)
			await gachaRepository.deleteProfile(safeAgentId, decodedJid)
			return {
				success: true,
				message: "Sensei profile and collection reset successfully",
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to reset Sensei profile: ${error}`,
			}
		}
	})

	// GET /api/agents/:id/bluearchive/settings - Get Blue Archive game economy settings
	.get("/:id/bluearchive/settings", async ({ params: { id }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const settings = await gachaRepository.getBlueArchiveSettings(safeAgentId)
			return {
				success: true,
				data: settings,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch Blue Archive settings: ${error}`,
			}
		}
	})

	// PATCH /api/agents/:id/bluearchive/settings - Update Blue Archive game settings
	.patch(
		"/:id/bluearchive/settings",
		async ({ params: { id }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const updated = await gachaRepository.updateBlueArchiveSettings(
					safeAgentId,
					body,
				)
				return {
					success: true,
					data: updated,
					message: "Blue Archive settings updated successfully",
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to update Blue Archive settings: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				gacha3StarRate: t.Optional(t.Number()),
				gacha2StarRate: t.Optional(t.Number()),
				gacha1StarRate: t.Optional(t.Number()),
				gachaSingleCost: t.Optional(t.Integer()),
				gachaTenCost: t.Optional(t.Integer()),
				sparkCost: t.Optional(t.Integer()),
				dailyPyroxenes: t.Optional(t.Integer()),
				dailyCredits: t.Optional(t.Integer()),
				dailyResetHour: t.Optional(t.Integer()),
				dailyRaidTickets: t.Optional(t.Integer()),
				dailyBountyTickets: t.Optional(t.Integer()),
				duelEnabled: t.Optional(t.Boolean()),
				duelMinBet: t.Optional(t.Integer()),
				duelMaxBet: t.Optional(t.Integer()),
				duelFeePercent: t.Optional(t.Number()),
				raidTicketsMax: t.Optional(t.Integer()),
				bountyTicketsMax: t.Optional(t.Integer()),
				raidCreditMultiplier: t.Optional(t.Number()),
				bountyDropMultiplier: t.Optional(t.Number()),
				bondXpMultiplier: t.Optional(t.Number()),
				relationshipRewardPyroxenes: t.Optional(t.Integer()),
				birthdayRewardPyroxenes: t.Optional(t.Integer({ minimum: 0 })),
			}),
		},
	)

	// POST /api/agents/:id/bluearchive/settings/reset - Reset to authentic defaults
	.post("/:id/bluearchive/settings/reset", async ({ params: { id }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const defaults =
				await gachaRepository.resetBlueArchiveSettings(safeAgentId)
			return {
				success: true,
				data: defaults,
				message: "Blue Archive settings reset to default successfully",
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to reset Blue Archive settings: ${error}`,
			}
		}
	})

	// GET /api/agents/:id/settings - Get agent general settings
	.get("/:id/settings", async ({ params: { id }, set }) => {
		try {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const agent = await agentRepository.findAgentById(safeAgentId)
			if (!agent) {
				set.status = 404
				return { success: false, message: "Agent not found" }
			}

			return {
				success: true,
				data: {
					prefix: agent.prefix || ".",
					welcomeMessage: agent.welcomeMessage,
					goodbyeMessage: agent.goodbyeMessage,
					autoRead: agent.autoRead ?? false,
					typingIndicator: agent.typingIndicator ?? true,
					interactiveButtonsEnabled: agent.interactiveButtonsEnabled ?? true,
					panelUpdateMode: agent.panelUpdateMode === "new" ? "new" : "hybrid",
					cooldownEnabled: agent.cooldownEnabled ?? true,
					cooldownWindowMinutes: agent.cooldownWindowMinutes ?? 5,
					cooldownQuota: agent.cooldownQuota ?? 3,
					cooldownWarningThreshold: agent.cooldownWarningThreshold ?? 5,
					cooldownBlacklistThreshold: agent.cooldownBlacklistThreshold ?? 5,
					antiCallEnabled: agent.antiCallEnabled ?? false,
					antiCallAutoBlacklist: agent.antiCallAutoBlacklist ?? false,
					autoReadStatus: agent.autoReadStatus ?? false,
					autoReactStatusEmoji: agent.autoReactStatusEmoji ?? null,
					aiAutoReplyEnabled: agent.aiAutoReplyEnabled ?? false,
					aiAutoReplyDmEnabled: agent.aiAutoReplyDmEnabled ?? false,
					aiReplyMode: agent.aiReplyMode === "normal" ? "normal" : "concise",
					aiReactionStickerEnabled: agent.aiReactionStickerEnabled ?? false,
					aiSplitMessagesEnabled: agent.aiSplitMessagesEnabled ?? true,
					aiCooldownSeconds: agent.aiCooldownSeconds ?? 4,
					aiTimezone: agent.aiTimezone || "Asia/Jakarta",
				},
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch agent settings: ${error}`,
			}
		}
	})

	// PATCH /api/agents/:id/settings - Update agent general settings
	.patch(
		"/:id/settings",
		async ({ params: { id }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const updated = await agentRepository.updateAgent(safeAgentId, body)
				if (body.aiAutoReplyEnabled !== undefined) {
					await commandRepository.syncAgentAiCommandOverrides(
						safeAgentId,
						body.aiAutoReplyEnabled,
					)
				}
				return {
					success: true,
					data: updated,
					message: "Agent settings updated successfully",
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to update agent settings: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				prefix: t.Optional(t.String()),
				welcomeMessage: t.Optional(t.Nullable(t.String())),
				goodbyeMessage: t.Optional(t.Nullable(t.String())),
				autoRead: t.Optional(t.Boolean()),
				typingIndicator: t.Optional(t.Boolean()),
				interactiveButtonsEnabled: t.Optional(t.Boolean()),
				panelUpdateMode: t.Optional(
					t.Union([t.Literal("hybrid"), t.Literal("new")]),
				),
				cooldownEnabled: t.Optional(t.Boolean()),
				cooldownWindowMinutes: t.Optional(t.Integer()),
				cooldownQuota: t.Optional(t.Integer()),
				cooldownWarningThreshold: t.Optional(t.Integer()),
				cooldownBlacklistThreshold: t.Optional(t.Integer()),
				antiCallEnabled: t.Optional(t.Boolean()),
				antiCallAutoBlacklist: t.Optional(t.Boolean()),
				autoReadStatus: t.Optional(t.Boolean()),
				autoReactStatusEmoji: t.Optional(t.Nullable(t.String())),
				aiAutoReplyEnabled: t.Optional(t.Boolean()),
				aiAutoReplyDmEnabled: t.Optional(t.Boolean()),
				aiReplyMode: t.Optional(
					t.Union([t.Literal("concise"), t.Literal("normal")]),
				),
				aiReactionStickerEnabled: t.Optional(t.Boolean()),
				aiSplitMessagesEnabled: t.Optional(t.Boolean()),
				aiCooldownSeconds: t.Optional(t.Integer()),
				aiTimezone: t.Optional(t.String()),
			}),
		},
	)

	// POST /api/agents/:id/story - Publish a WhatsApp Status (Story) to contacts & owners
	.post(
		"/:id/story",
		async ({ params: { id }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const sock = socketManager.getSock(safeAgentId)
				if (!sock) {
					set.status = 400
					return {
						success: false,
						message: `Agent '${safeAgentId}' is not connected`,
					}
				}

				let content: Parameters<typeof publishWhatsAppStory>[2]
				if (body.type === "text") {
					const text = (body.text || "").trim()
					if (!text) {
						set.status = 400
						return { success: false, message: "Story text is required." }
					}
					content = { text }
				} else {
					const mediaUrl = (body.mediaUrl || "").trim()
					const base64 = (body.mediaBase64 || "").trim()
					if (!mediaUrl && !base64) {
						set.status = 400
						return {
							success: false,
							message: "mediaUrl or mediaBase64 is required for media stories.",
						}
					}
					const mediaSource = base64
						? Buffer.from(base64, "base64")
						: { url: mediaUrl }

					if (body.type === "image") {
						content = { image: mediaSource, caption: body.caption }
					} else if (body.type === "video") {
						content = { video: mediaSource, caption: body.caption }
					} else {
						content = {
							audio: mediaSource,
							mimetype: body.mimetype || "audio/ogg; codecs=opus",
							ptt: true,
						}
					}
				}

				const { sentMsg, recipientCount } = await publishWhatsAppStory(
					safeAgentId,
					sock,
					content,
					{
						backgroundColor: body.backgroundColor,
						font: body.font,
						statusJidList: body.statusJidList,
					},
				)

				return {
					success: true,
					data: {
						messageId: sentMsg?.key?.id || null,
						recipientCount,
					},
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed publishing status story: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				type: t.Union([
					t.Literal("text"),
					t.Literal("image"),
					t.Literal("video"),
					t.Literal("audio"),
				]),
				text: t.Optional(t.String()),
				caption: t.Optional(t.String()),
				mediaUrl: t.Optional(t.String()),
				mediaBase64: t.Optional(t.String()),
				mimetype: t.Optional(t.String()),
				backgroundColor: t.Optional(t.String()),
				font: t.Optional(t.Integer()),
				statusJidList: t.Optional(t.Array(t.String())),
			}),
		},
	)
