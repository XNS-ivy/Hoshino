import fs from "node:fs/promises"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import type { CommandContext, ICommand } from "@customTypes/command"
import { handlePassiveAfk } from "@modules/baileys/utils/afkHelper"
import { maybeHandlePassiveAiMention } from "@modules/baileys/utils/aiMentionTrigger"
import { markBotInitiatedDelete } from "@modules/baileys/utils/antiDelete"
import {
	extractMessageText,
	handleGroupModeration,
} from "@modules/baileys/utils/groupModeration"
import { extractInteractiveCommandInput } from "@modules/baileys/utils/interactiveMessages"
import { withCommandPresence } from "@modules/baileys/utils/socketAutomations"
import {
	type AgentDbRecord,
	agentRepository,
} from "@repositories/agent.repository"
import { commandRepository } from "@repositories/command.repository"
import { analytics } from "@services/analytics"
import { maybeHandlePassiveBirthdayWish } from "@services/birthdayClaimService"
import { logger } from "@utils/logger"
import type { WAMessage, WASocket } from "baileys"
import NodeCache from "node-cache"
import {
	buildCommandContext,
	detectMessageType,
	extractSenderIdentities,
	findGroupParticipant,
	resolveUserIdentities,
} from "./contextBuilder"

export class CommandLoader {
	private static instance: CommandLoader
	private commands = new Map<string, ICommand>()
	private commandsDir = path.resolve(
		import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url)),
		"../commands",
	)
	private loaded = false

	// Security Shield 1: Message Deduplication Cache (TTL: 60s)
	private processedMsgCache = new NodeCache({ stdTTL: 60, checkperiod: 30 })

	// Security Shield 2: Per-User Command Cooldown Cache (key: agentId:senderJid:commandName, value: expiryTimestampMs)
	private cooldownCache = new Map<string, number>()

	// Security Shield 2b: Sliding Window Rate Limiter (key: agentId:scopeJid:canonicalUserJid, value: timestamp[])
	private userRateLimitMap = new Map<string, number[]>()
	private agentSettingsCache = new NodeCache({ stdTTL: 30, checkperiod: 60 })

	private constructor() {}

	public static getInstance(): CommandLoader {
		if (!CommandLoader.instance) {
			CommandLoader.instance = new CommandLoader()
		}
		return CommandLoader.instance
	}

	public async getAgentCooldownConfig(
		agentId: string,
	): Promise<AgentDbRecord | null> {
		const cached = this.agentSettingsCache.get<AgentDbRecord>(agentId)
		if (cached) return cached
		const agent = await agentRepository.findAgentById(agentId)
		if (agent) {
			this.agentSettingsCache.set(agentId, agent)
		}
		return agent
	}

	public resetUserRateLimit(
		agentId: string,
		scopeJid: string,
		targetJid: string,
	): void {
		const canonical = targetJid.replace("@lid", "@s.whatsapp.net")
		this.userRateLimitMap.delete(`${agentId}:${scopeJid}:${targetJid}`)
		this.userRateLimitMap.delete(`${agentId}:${scopeJid}:${canonical}`)
	}

	public getRateLimitStatus(
		agentId: string,
		scopeJid: string,
		targetJid: string,
		windowMinutes = 5,
	): { count: number; timestamps: number[] } {
		const canonical = targetJid.replace("@lid", "@s.whatsapp.net")
		const key = `${agentId}:${scopeJid}:${canonical}`
		const now = Date.now()
		const windowMs = windowMinutes * 60 * 1000
		const timestamps = (this.userRateLimitMap.get(key) || []).filter(
			(t) => now - t < windowMs,
		)
		return { count: timestamps.length, timestamps }
	}

	/**
	 * Registers pre-bundled commands statically (used by single-file Android container builds) and skips directory scanning.
	 */
	public registerStaticCommands(
		entries: Array<{ command: ICommand; category: string }>,
	): void {
		for (const entry of entries) {
			const cmd = entry.command
			if (!cmd?.name || typeof cmd.execute !== "function") continue
			cmd.category = entry.category || cmd.category || "general"
			const names = Array.isArray(cmd.name) ? cmd.name : [cmd.name]
			for (const name of names) {
				this.commands.set(name.toLowerCase(), cmd)
			}
		}
		if (this.commands.size > 0) {
			this.loaded = true
		}
	}

	/**
	 * Dynamically loads all commands from src/commands directory.
	 */
	public async init(): Promise<void> {
		if (this.loaded) {
			if (this.commands.size > 0) {
				logger.system(
					"/services/commandLoader.ts",
					`Successfully loaded ${this.commands.size} command trigger(s)`,
				)
			}
			return
		}
		try {
			await this.loadCommandsFromDir(this.commandsDir)
			this.loaded = true
			logger.system(
				"/services/commandLoader.ts",
				`Successfully loaded ${this.commands.size} command trigger(s)`,
			)
		} catch (error) {
			logger.error(
				"/services/commandLoader.ts",
				`Failed to load commands: ${error}`,
			)
		}
	}

	private async loadCommandsFromDir(dir: string): Promise<void> {
		try {
			const files = await fs.readdir(dir, { withFileTypes: true })
			for (const file of files) {
				const fullPath = path.join(dir, file.name)
				if (file.isDirectory()) {
					await this.loadCommandsFromDir(fullPath)
					continue
				}

				if (!file.name.match(/\.(ts|js)$/) || file.name.endsWith(".d.ts")) {
					continue
				}

				const fileUrl = pathToFileURL(fullPath).href
				const mod = await import(fileUrl)
				const command: ICommand = mod.default || mod.command
				if (!command?.name || typeof command.execute !== "function") {
					continue
				}

				const relativeCategory = path.relative(this.commandsDir, dir)
				command.category =
					relativeCategory && relativeCategory !== "."
						? relativeCategory.split(path.sep)[0]
						: "general"

				const names = Array.isArray(command.name)
					? command.name
					: [command.name]
				for (const name of names) {
					this.commands.set(name.toLowerCase(), command)
				}
			}
		} catch {
			// Ignore missing directory if not yet created
		}
	}

	/**
	 * Gets all unique loaded commands.
	 */
	public getAllCommands(): ICommand[] {
		const unique = new Map<ICommand, boolean>()
		for (const cmd of this.commands.values()) {
			unique.set(cmd, true)
		}
		return Array.from(unique.keys())
	}

	/**
	 * Looks up a registered command by any of its trigger names.
	 */
	public getCommand(triggerName: string): ICommand | undefined {
		return this.commands.get(triggerName.trim().toLowerCase())
	}

	/**
	 * Main 3-layer Command Processing Pipeline with Security & Robustness Shields.
	 */
	public async executeMessage(
		agentId: string,
		sock: WASocket,
		rawMsg: WAMessage,
	): Promise<void> {
		if (!this.loaded) await this.init()

		const key = rawMsg.key
		if (!key.remoteJid || key.remoteJid === "status@broadcast") return

		const m = rawMsg.message
		if (!m) return

		// Security Shield 1: Deduplication (Ignore processed message IDs once decrypted message payload is present)
		if (key.id) {
			const msgDedupeKey = `${agentId}:${key.id}`
			if (this.processedMsgCache.has(msgDedupeKey)) {
				return
			}
			this.processedMsgCache.set(msgDedupeKey, true)
		}

		const jid = key.remoteJid
		const isGroup = jid.endsWith("@g.us")
		const { senderJid, senderIdentities: initialIdentities } =
			extractSenderIdentities(sock, rawMsg)
		const senderIdentities = await resolveUserIdentities(
			sock,
			initialIdentities,
			null,
			false,
		)

		const credsMe = sock.authState?.creds?.me
		const botIdentities = commandRepository.normalizeJidList([
			sock.user?.id,
			sock.user?.lid,
			credsMe?.id,
			credsMe?.lid,
		])
		const isFromBot =
			Boolean(key.fromMe) ||
			senderIdentities.some((id) => botIdentities.includes(id))

		// Layer 0: Check User Blacklist across all known sender identities (read-only; never mutates DB during lookup)
		if (!isFromBot) {
			let isBlacklisted = await commandRepository.isBlacklisted(
				agentId,
				senderIdentities,
			)

			// If not directly matched and Signal LID mapping store is available, perform read-only lookup
			if (!isBlacklisted && sock.signalRepository?.lidMapping) {
				const lidMapping = sock.signalRepository.lidMapping
				try {
					const blacklistEntries = await commandRepository.getBlacklist(agentId)
					for (const entry of blacklistEntries) {
						const cleanEntryJid = commandRepository.normalizeJid(entry.userJid)
						if (cleanEntryJid.endsWith("@lid")) {
							const mappedPn = await lidMapping
								.getPNForLID(cleanEntryJid)
								.catch(() => null)
							if (mappedPn) {
								const cleanPn = commandRepository.normalizeJid(mappedPn)
								if (
									!botIdentities.includes(cleanPn) &&
									senderIdentities.includes(cleanPn)
								) {
									isBlacklisted = true
									break
								}
							}
						} else if (
							cleanEntryJid.endsWith("@s.whatsapp.net") &&
							!senderIdentities.some((id) => id.endsWith("@s.whatsapp.net"))
						) {
							const mappedLid = await lidMapping
								.getLIDForPN(cleanEntryJid)
								.catch(() => null)
							if (mappedLid) {
								const cleanLid = commandRepository.normalizeJid(mappedLid)
								if (
									!botIdentities.includes(cleanLid) &&
									senderIdentities.includes(cleanLid)
								) {
									isBlacklisted = true
									break
								}
							}
						}
					}
				} catch {}
			}

			if (isBlacklisted) {
				const isSenderOwner = await commandRepository.isOwner(
					agentId,
					senderIdentities,
				)
				if (isSenderOwner) {
					logger.warn(
						"/services/commandLoader.ts",
						`[${agentId}] Skipped blacklist block for bot owner ${senderJid}`,
					)
				} else {
					return
				}
			}
		}

		// Layer 0: Check User Auto-Delete (scoped per group or global '*', read-only; never auto-deletes bot or owners)
		let isAutoDelete =
			isGroup && !isFromBot
				? await commandRepository.isAutoDelete(agentId, jid, senderIdentities)
				: false

		if (
			isGroup &&
			!isFromBot &&
			!isAutoDelete &&
			sock.signalRepository?.lidMapping
		) {
			const lidMapping = sock.signalRepository.lidMapping
			try {
				const autoDeleteEntries =
					await commandRepository.getAutoDeleteList(agentId)
				for (const entry of autoDeleteEntries) {
					if (entry.jid !== jid && entry.jid !== "*") continue
					const cleanEntryJid = commandRepository.normalizeJid(entry.userJid)
					if (cleanEntryJid.endsWith("@lid")) {
						const mappedPn = await lidMapping
							.getPNForLID(cleanEntryJid)
							.catch(() => null)
						if (mappedPn) {
							const cleanPn = commandRepository.normalizeJid(mappedPn)
							if (
								!botIdentities.includes(cleanPn) &&
								senderIdentities.includes(cleanPn)
							) {
								isAutoDelete = true
								break
							}
						}
					} else if (
						cleanEntryJid.endsWith("@s.whatsapp.net") &&
						!senderIdentities.some((id) => id.endsWith("@s.whatsapp.net"))
					) {
						const mappedLid = await lidMapping
							.getLIDForPN(cleanEntryJid)
							.catch(() => null)
						if (mappedLid) {
							const cleanLid = commandRepository.normalizeJid(mappedLid)
							if (
								!botIdentities.includes(cleanLid) &&
								senderIdentities.includes(cleanLid)
							) {
								isAutoDelete = true
								break
							}
						}
					}
				}
			} catch {}
		}

		if (isAutoDelete) {
			const isSenderOwner = await commandRepository.isOwner(
				agentId,
				senderIdentities,
			)
			if (isSenderOwner) {
				logger.warn(
					"/services/commandLoader.ts",
					`[${agentId}] Skipped auto-delete for bot owner ${senderJid} in ${jid}`,
				)
			} else {
				try {
					markBotInitiatedDelete(agentId, key.id)
					await sock.sendMessage(jid, { delete: key })
					logger.info(
						"/services/commandLoader.ts",
						`[${agentId}] Auto-deleted message (type: ${detectMessageType(m)}) for target user ${senderJid} in ${jid}`,
					)
				} catch (err) {
					logger.warn(
						"/services/commandLoader.ts",
						`[${agentId}] Failed auto-deleting message for ${senderJid} in ${jid}: ${err}`,
					)
				}
				return
			}
		}

		// Layer 1: Check Group Settings & Passive Group Moderation (Anti-Link & Anti-Toxic)
		const groupSettings = isGroup
			? await commandRepository.getGroupSettings(agentId, jid)
			: null

		if (isGroup && groupSettings?.botEnabled) {
			const { deletedForAntiLink, deletedForAntiToxic } =
				await handleGroupModeration({
					agentId,
					sock,
					rawMsg,
					jid,
					senderJid,
					groupSettings,
				})
			if (deletedForAntiLink || deletedForAntiToxic) return
		}

		// Extract Body Text (unwrapping ephemeral, viewonce & document containers)
		const rawContent =
			m.ephemeralMessage?.message ||
			m.viewOnceMessage?.message ||
			m.viewOnceMessageV2?.message ||
			m.viewOnceMessageV2Extension?.message ||
			m

		let body = extractMessageText(m) || extractInteractiveCommandInput(rawMsg)

		// Security Shield 4: Input Length Guard (Limit to max 4000 characters to prevent ReDoS / Buffer Overflow)
		if (body.length > 4000) {
			body = body.slice(0, 4000)
		}

		// Layer 1b: Check Custom Agent / Group Prefix early for AFK awareness
		const activePrefix = groupSettings?.customPrefix || "."
		const defaultPrefixes = [activePrefix, ".", "!", "/", "#"]
		const lowerBody = body.toLowerCase()
		const matchedPrefix = body
			? defaultPrefixes.find((p) => lowerBody.startsWith(p.toLowerCase()))
			: undefined
		const candidateCmd = matchedPrefix
			? (
					body.slice(matchedPrefix.length).trim().split(/\s+/)[0] || ""
				).toLowerCase()
			: ""

		if (!isGroup || groupSettings?.botEnabled) {
			await handlePassiveAfk({
				agentId,
				sock,
				rawMsg,
				jid,
				senderJid,
				senderIdentities,
				isAfkCommand: candidateCmd === "afk" || candidateCmd === "away",
			})
		}

		if (!body) return
		if (!matchedPrefix) {
			// Full-Throttle passive AI mention/reply router (never blocks command path)
			void maybeHandlePassiveAiMention({
				agentId,
				sock,
				rawMsg,
				jid,
				isGroup,
				isFromBot,
				senderJid,
				botIdentities,
				groupSettings,
				activePrefix,
				body,
			})
			// Passive student birthday wish claim router (zero DB queries unless wish keyword matches)
			void maybeHandlePassiveBirthdayWish({
				agentId,
				sock,
				rawMsg,
				jid,
				isGroup,
				isFromBot,
				senderIdentities,
				birthdayAnnounceEnabled: groupSettings?.birthdayAnnounceEnabled,
				activePrefix,
				body,
			})
			return
		}

		const textAfterPrefix = body.slice(matchedPrefix.length).trim()
		const parts = textAfterPrefix.split(/\s+/)
		const commandName = (parts.shift() || "").toLowerCase()
		let args = parts

		if (!commandName) return

		// In DM chats with Full-Throttle DM active, silence explicit .ai / .hoshino commands
		// without mutating global agent_command_toggles (so non-Full-Throttle groups keep them).
		if (
			!isGroup &&
			!isFromBot &&
			[
				"ai",
				"ask",
				"gemini",
				"gpt",
				"hoshino",
				"ojisan",
				"oji-san",
				"takanashi",
			].includes(commandName)
		) {
			const agentCfg = await this.getAgentCooldownConfig(agentId)
			if (agentCfg?.aiAutoReplyEnabled && agentCfg?.aiAutoReplyDmEnabled) {
				return
			}
		}

		// Security Shield 4: Limit arguments length (max 50 args)
		if (args.length > 50) {
			args = args.slice(0, 50)
		}

		// Layer 2: Check Registered Command
		const command = this.commands.get(commandName)
		if (!command) return

		const rawPrimary = Array.isArray(command.name)
			? command.name[0]
			: command.name
		const primaryName = (rawPrimary || commandName).toLowerCase()
		const allCommandNames = (
			Array.isArray(command.name) ? command.name : [command.name]
		).map((n) => n.toLowerCase())

		// Allow enablebot / bot / listen commands even if botEnabled is false in group so admins can turn bot ON
		const isGroupToggleCommand =
			["enablebot", "disablebot", "bot", "listen"].includes(commandName) ||
			["enablebot", "disablebot", "bot", "listen"].includes(primaryName)

		if (
			isGroup &&
			groupSettings &&
			!groupSettings.botEnabled &&
			!isGroupToggleCommand
		) {
			// Bot is disabled/not listening in this group
			return
		}

		// Layer 2: Check Media Type & Text-Only Rule
		// textOnly: true means the command requires text body (works for conversation, extendedTextMessage, ephemeral, or captions)
		if (command.textOnly && !body) {
			logger.warn(
				"/services/commandLoader.ts",
				`[${agentId}] Ignored command "${commandName}" because command requires text body but message had none.`,
			)
			return
		}

		if (command.allowedMediaTypes && command.allowedMediaTypes.length > 0) {
			const messageType = detectMessageType(rawContent)
			const contextInfo =
				rawContent.extendedTextMessage?.contextInfo ||
				rawContent.imageMessage?.contextInfo ||
				rawContent.videoMessage?.contextInfo ||
				rawContent.documentMessage?.contextInfo
			const quotedMsg = contextInfo?.quotedMessage
			const quotedMessageType = quotedMsg ? detectMessageType(quotedMsg) : null

			const matchesAllowed =
				command.allowedMediaTypes.includes(messageType) ||
				(quotedMessageType &&
					command.allowedMediaTypes.includes(quotedMessageType))

			if (!matchesAllowed) {
				logger.warn(
					"/services/commandLoader.ts",
					`[${agentId}] Ignored command "${commandName}" because message type "${messageType}" (quoted: "${quotedMessageType}") is not in allowedMediaTypes [${command.allowedMediaTypes.join(", ")}].`,
				)
				return
			}
		}

		// Layer 2: Check Global Agent Command Toggle (Inspecting all aliases to prevent bypass)
		const isGloballyEnabled = await commandRepository.isCommandEnabledGlobally(
			agentId,
			allCommandNames,
		)
		if (!isGloballyEnabled) {
			logger.debug(
				"/services/commandLoader.ts",
				`[${agentId}] Command "${primaryName}" (triggered as "${commandName}") blocked globally.`,
			)
			return
		}

		// Layer 3: Check Group Command Permission & Registration (Inspecting all aliases to prevent bypass)
		if (isGroup) {
			const isExempt =
				isGroupToggleCommand ||
				primaryName === "enablecmd" ||
				primaryName === "disablecmd" ||
				commandName === "enablecmd" ||
				commandName === "disablecmd"
			if (!isExempt) {
				const isAllowedInGroup =
					await commandRepository.isCommandAllowedInGroup(
						agentId,
						jid,
						allCommandNames,
						!!command.needAdminRegisterThisCommand,
					)
				if (!isAllowedInGroup) {
					logger.debug(
						"/services/commandLoader.ts",
						`[${agentId}] Command "${primaryName}" (triggered as "${commandName}") blocked in group ${jid} (group policy / not registered).`,
					)
					return
				}
			}
		}

		// Construct Lazy Context
		const ctx = buildCommandContext(
			agentId,
			sock,
			rawMsg,
			matchedPrefix,
			commandName,
			args,
		)

		// Layer 3: Check ICommand Access & Environment Rules
		if (command.inGroup && !isGroup) {
			await ctx.reply("❌ This command can only be used inside groups.")
			return
		}

		const isOwnerOrMaster = await ctx.getOwnerRole()

		if (command.access === "owner" || command.access === "master") {
			if (!isOwnerOrMaster) return
		}

		if (isGroup && command.inGroupAccess === "admin") {
			const { isAdmin } = await ctx.getSenderAdminStatus()
			if (!isAdmin && !isOwnerOrMaster) {
				await ctx.reply("❌ This command requires Group Admin permissions.")
				return
			}
		}

		if (isGroup && command.botAdminRequired) {
			const { isBotAdmin } = await ctx.getSenderAdminStatus()
			if (!isBotAdmin) {
				await ctx.reply("❌ Bot must be a Group Admin to execute this command.")
				return
			}
		}

		// Security Shield 3: Anti-Spam Rate Limiter / Cooldown Guard (Sliding Window & Auto-Blacklist)
		// Owners and Masters bypass all cooldown and rate limiting checks
		if (!isOwnerOrMaster) {
			const canonicalUserJid =
				senderIdentities.find((id) => id.endsWith("@s.whatsapp.net")) ||
				senderJid
			const scopeJid = isGroup ? jid : "private"

			const agent = await this.getAgentCooldownConfig(agentId)
			const isCooldownEnabled = isGroup
				? (groupSettings?.cooldownEnabled ?? agent?.cooldownEnabled ?? true)
				: (agent?.cooldownEnabled ?? true)

			if (isCooldownEnabled) {
				const windowMinutes = isGroup
					? groupSettings?.cooldownWindowMinutes ||
						agent?.cooldownWindowMinutes ||
						5
					: agent?.cooldownWindowMinutes || 5
				const quota = isGroup
					? groupSettings?.cooldownQuota || agent?.cooldownQuota || 3
					: agent?.cooldownQuota || 3
				const warningThreshold = agent?.cooldownWarningThreshold ?? 5
				const blacklistThreshold = agent?.cooldownBlacklistThreshold ?? 5

				const windowMs = windowMinutes * 60 * 1000
				const now = Date.now()
				const rateLimitKey = `${agentId}:${scopeJid}:${canonicalUserJid}`

				const existingTimestamps = this.userRateLimitMap.get(rateLimitKey) || []
				const validTimestamps = existingTimestamps.filter(
					(t) => now - t < windowMs,
				)
				const currentCount = validTimestamps.length

				// Check blacklist threshold: e.g. 5 requests already logged, 6th triggers instant auto-blacklist
				if (currentCount >= blacklistThreshold) {
					this.userRateLimitMap.delete(rateLimitKey)
					const reason = `Otomatis di-blacklist: spam perintah melebihi batas (${currentCount + 1} permintaan dalam ${windowMinutes} menit)`
					await commandRepository.addBlacklist(
						agentId,
						senderIdentities,
						reason,
					)
					logger.warn(
						"/services/commandLoader.ts",
						`[${agentId}] Auto-blacklisted spammer ${senderJid} (${canonicalUserJid}) in ${jid} (attempts: ${currentCount + 1}/${windowMinutes}m)`,
					)
					analytics.track({
						eventName: "user_auto_blacklisted",
						category: "command",
						platform: "whatsapp",
						agentId,
						userId: canonicalUserJid,
						displayName: ctx.pushName || null,
						chatJid: jid,
						params: {
							commandName: primaryName,
							trigger: commandName,
							attempts: currentCount + 1,
							windowMinutes,
							isGroup,
						},
					})
					await ctx.reply(
						`🚫 *AKUN/NOMOR ANDA TELAH DIBLACKLIST!*\n\nSensei/pengguna (${canonicalUserJid.replace("@s.whatsapp.net", "")}) terdeteksi melakukan spam berulang kali melebihi batas toleransi (${currentCount + 1}x dalam ${windowMinutes} menit).\nNomor dan identitas Anda telah dimasukkan ke daftar hitam permanen bot Hoshino.`,
					)
					return
				}

				// Check warning threshold: e.g. 5th request triggers severe warning
				if (currentCount === warningThreshold - 1) {
					validTimestamps.push(now)
					this.userRateLimitMap.set(rateLimitKey, validTimestamps)
					const oldest = validTimestamps[0] ?? now
					const remainingMs = Math.max(0, windowMs - (now - oldest))
					const remainingSec = Math.ceil(remainingMs / 1000)
					const remainingMin = Math.ceil(remainingMs / 60000)
					const remainingTimeStr =
						remainingMin > 1 ? `${remainingMin} menit` : `${remainingSec} detik`

					logger.warn(
						"/services/commandLoader.ts",
						`[${agentId}] User ${senderJid} hit rate limit WARNING threshold (${currentCount + 1}/${warningThreshold}) in ${jid}`,
					)
					analytics.track({
						eventName: "command_spam_warning",
						category: "command",
						platform: "whatsapp",
						agentId,
						userId: canonicalUserJid,
						displayName: ctx.pushName || null,
						chatJid: jid,
						params: {
							commandName: primaryName,
							trigger: commandName,
							attempts: currentCount + 1,
							warningThreshold,
							isGroup,
						},
					})
					await ctx.reply(
						`⚠️ *PERINGATAN KERAS SPAM PERINTAH!*\n\nKamu telah mengirim *${currentCount + 1} perintah* dalam ${windowMinutes} menit!\n\n⛔ *PERINGATAN TERAKHIR:* Jika kamu mengirim *1 perintah lagi* sebelum cooldown selesai (sisa waktu: ±${remainingTimeStr}), akun kamu akan langsung *DIBLACKLIST PERMANEN* secara otomatis!`,
					)
					return
				}

				// Check quota limit: e.g. 4th request triggers cooldown notice
				if (currentCount >= quota) {
					validTimestamps.push(now)
					this.userRateLimitMap.set(rateLimitKey, validTimestamps)
					const oldest = validTimestamps[0] ?? now
					const remainingMs = Math.max(0, windowMs - (now - oldest))
					const remainingSec = Math.ceil(remainingMs / 1000)
					const remainingMin = Math.ceil(remainingMs / 60000)
					const remainingTimeStr =
						remainingMin > 1 ? `${remainingMin} menit` : `${remainingSec} detik`

					analytics.track({
						eventName: "command_rate_limited",
						category: "command",
						platform: "whatsapp",
						agentId,
						userId: canonicalUserJid,
						displayName: ctx.pushName || null,
						chatJid: jid,
						params: {
							commandName: primaryName,
							trigger: commandName,
							reason: "quota_exceeded",
							quota,
							windowMinutes,
							isGroup,
						},
					})
					await ctx.reply(
						`⏳ *Batas Kuota Perintah Tercapai (Cooldown)*\n\nKamu sudah menggunakan kuota perintah (${quota} perintah per ${windowMinutes} menit).\nSilakan tunggu sekitar *${remainingTimeStr}* lagi sebelum menggunakan perintah.\n\n_Peringatan: Melakukan spam berulang dapat membuat akun kamu diblacklist permanen._`,
					)
					return
				}

				// Within allowed quota: log timestamp
				validTimestamps.push(now)
				this.userRateLimitMap.set(rateLimitKey, validTimestamps)
			}

			// Security Shield 3b: Fast per-command burst cooldown (default 2s)
			const cooldownSec = command.cooldown ?? 2
			const cooldownKey = `${agentId}:${senderJid}:${commandName}`
			const now = Date.now()
			const expiresAt = this.cooldownCache.get(cooldownKey) || 0

			if (now < expiresAt) {
				const remainingSec = Math.ceil((expiresAt - now) / 1000)
				analytics.track({
					eventName: "command_rate_limited",
					category: "command",
					platform: "whatsapp",
					agentId,
					userId: senderJid,
					displayName: ctx.pushName || null,
					chatJid: jid,
					params: {
						commandName: primaryName,
						trigger: commandName,
						reason: "burst_cooldown",
						remainingSec,
						isGroup,
					},
				})
				await ctx.reply(
					`⏱️ *Please wait ${remainingSec} second(s) before using this command again.*`,
				)
				return
			}
			this.cooldownCache.set(cooldownKey, now + cooldownSec * 1000)
		}

		// Security Shield 5: Execution Timeout Guard (Configurable per command, default 60s for downloaders, 30s for standard)
		const defaultTimeout = command.category === "downloaders" ? 60000 : 30000
		const timeoutMs = command.executionTimeout ?? defaultTimeout
		let timeoutTimer: ReturnType<typeof setTimeout> | undefined
		const timeoutPromise = new Promise<never>((_, reject) => {
			timeoutTimer = setTimeout(() => {
				reject(new Error("EXECUTION_TIMEOUT"))
			}, timeoutMs)
		})

		const execStart = performance.now()
		try {
			await Promise.race([
				withCommandPresence(agentId, sock, jid, primaryName, () =>
					Promise.resolve(command.execute(args, ctx)),
				),
				timeoutPromise,
			])
			const durationMs = performance.now() - execStart
			analytics.track({
				eventName: "command_executed",
				category: "command",
				platform: "whatsapp",
				agentId,
				userId: senderJid,
				displayName: ctx.pushName || null,
				chatJid: jid,
				durationMs,
				params: {
					commandName: primaryName,
					trigger: commandName,
					commandCategory: command.category || "uncategorized",
					isGroup,
					delegatedByAi: false,
					status: "success",
				},
			})
			logger.info(
				"/services/commandLoader.ts",
				`[${agentId}] Command "${commandName}" executed for ${senderJid} in ${jid}`,
			)
		} catch (error: unknown) {
			const durationMs = performance.now() - execStart
			const err = error as Error
			if (err?.message === "EXECUTION_TIMEOUT") {
				const timeoutSec = Math.round(timeoutMs / 1000)
				analytics.track({
					eventName: "command_timeout",
					category: "command",
					platform: "whatsapp",
					agentId,
					userId: senderJid,
					displayName: ctx.pushName || null,
					chatJid: jid,
					durationMs,
					params: {
						commandName: primaryName,
						trigger: commandName,
						commandCategory: command.category || "uncategorized",
						isGroup,
						delegatedByAi: false,
						timeoutMs,
					},
				})
				const timeoutMsg = `[${agentId}] Command "${commandName}" timed out after ${timeoutSec}s for ${senderJid} in ${jid}`
				const timeoutErr = new Error(timeoutMsg)
				timeoutErr.name = "CommandTimeoutError"
				logger.error("/services/commandLoader.ts", timeoutMsg, timeoutErr)
				await ctx
					.reply(
						`⏱️ *Command execution timed out after ${timeoutSec} seconds (Timeout).*`,
					)
					.catch(() => {})
			} else {
				analytics.track({
					eventName: "command_failed",
					category: "command",
					platform: "whatsapp",
					agentId,
					userId: senderJid,
					displayName: ctx.pushName || null,
					chatJid: jid,
					durationMs,
					params: {
						commandName: primaryName,
						trigger: commandName,
						commandCategory: command.category || "uncategorized",
						isGroup,
						delegatedByAi: false,
						errorName: err?.name || "Error",
					},
				})
				logger.error(
					"/services/commandLoader.ts",
					`[${agentId}] Error executing command "${commandName}"`,
					error,
				)
				await ctx
					.reply("⚠️ An error occurred while processing the command.")
					.catch(() => {})
			}
		} finally {
			if (timeoutTimer) clearTimeout(timeoutTimer)
		}
	}

	/**
	 * Safely executes a sub-command delegated by the Agentic Hoshino AI (`hoshino.ts`),
	 * enforcing all RBAC, group, bot-admin, media-type, and anti-loop security checks.
	 */
	public async executeDelegatedCommand(
		parentCtx: CommandContext,
		rawTargetCommand: string,
		rawTargetArgs: string[],
		options?: { silentDeny?: boolean },
	): Promise<{
		executed: boolean
		deniedReason?: string
	}> {
		if (!this.loaded) await this.init()

		const cleanCmdName = rawTargetCommand
			.trim()
			.replace(/^[.!#/]+/, "")
			.toLowerCase()

		// Security Guard: Prevent recursive AI self-invocation loops
		const forbiddenRecursiveCommands = new Set([
			"hoshino",
			"ojisan",
			"oji-san",
			"takanashi",
			"ai",
			"ask",
			"gemini",
			"gpt",
		])
		if (!cleanCmdName || forbiddenRecursiveCommands.has(cleanCmdName)) {
			return {
				executed: false,
				deniedReason: "RECURSIVE_AI_COMMAND_BLOCKED",
			}
		}

		const command = this.commands.get(cleanCmdName)
		if (!command) {
			return {
				executed: false,
				deniedReason: `COMMAND_NOT_FOUND:${cleanCmdName}`,
			}
		}

		const rawPrimary = Array.isArray(command.name)
			? command.name[0]
			: command.name
		const primaryName = (rawPrimary || cleanCmdName).toLowerCase()
		const allCommandNames = (
			Array.isArray(command.name) ? command.name : [command.name]
		).map((n) => n.toLowerCase())

		// 1. Check Global Agent Command Toggle
		const isGloballyEnabled = await commandRepository.isCommandEnabledGlobally(
			parentCtx.agentId,
			allCommandNames,
		)
		if (!isGloballyEnabled) {
			return {
				executed: false,
				deniedReason: "COMMAND_GLOBALLY_DISABLED",
			}
		}

		// 2. Check Group Command Permission & Registration
		const isGroupToggleCommand =
			["enablebot", "disablebot", "bot", "listen"].includes(cleanCmdName) ||
			["enablebot", "disablebot", "bot", "listen"].includes(primaryName)

		if (parentCtx.isGroup) {
			const isExempt =
				isGroupToggleCommand ||
				primaryName === "enablecmd" ||
				primaryName === "disablecmd" ||
				cleanCmdName === "enablecmd" ||
				cleanCmdName === "disablecmd"
			if (!isExempt) {
				const isAllowedInGroup =
					await commandRepository.isCommandAllowedInGroup(
						parentCtx.agentId,
						parentCtx.jid,
						allCommandNames,
						!!command.needAdminRegisterThisCommand,
					)
				if (!isAllowedInGroup) {
					return {
						executed: false,
						deniedReason: "COMMAND_DISABLED_IN_GROUP",
					}
				}
			}
		}

		// 3. Check Group-Only Constraint
		if (command.inGroup && !parentCtx.isGroup) {
			if (!options?.silentDeny) {
				await parentCtx.reply(
					"Uhe~ Perintah ini cuma bisa dipakai di dalam grup ya Sensei~",
				)
			}
			return {
				executed: false,
				deniedReason: "GROUP_ONLY_COMMAND",
			}
		}

		// 4. Hard RBAC Check: Owner / Master Access
		const isOwnerOrMaster = await parentCtx.getOwnerRole()
		if (command.access === "owner" || command.access === "master") {
			if (!isOwnerOrMaster) {
				if (!options?.silentDeny) {
					await parentCtx.reply(
						"Uhe~ Maaf ya Sensei, perintah itu cuma boleh dijalankan oleh Bot Owner utama~",
					)
				}
				return {
					executed: false,
					deniedReason: "OWNER_REQUIRED",
				}
			}
		}

		// 5. Hard RBAC Check: Group Admin & Bot Admin Access
		if (parentCtx.isGroup && command.inGroupAccess === "admin") {
			const { isAdmin } = await parentCtx.getSenderAdminStatus()
			if (!isAdmin && !isOwnerOrMaster) {
				if (!options?.silentDeny) {
					await parentCtx.reply(
						"Uhe~ Sensei kan belum jadi Admin di grup ini, jadi Oji-san nggak bisa jalanin perintah khusus Admin ya~",
					)
				}
				return {
					executed: false,
					deniedReason: "GROUP_ADMIN_REQUIRED",
				}
			}
		}

		if (parentCtx.isGroup && command.botAdminRequired) {
			const { isBotAdmin } = await parentCtx.getSenderAdminStatus()
			if (!isBotAdmin) {
				if (!options?.silentDeny) {
					await parentCtx.reply(
						"Uhe~ Oji-san belum dijadikan Admin di grup ini nih Sensei, jadi belum bisa eksekusi perintah itu~",
					)
				}
				return {
					executed: false,
					deniedReason: "BOT_ADMIN_REQUIRED",
				}
			}
		}

		// 6. Check Allowed Media Types
		if (command.allowedMediaTypes && command.allowedMediaTypes.length > 0) {
			const quoted = await parentCtx.getQuotedMessage()
			const quotedMsg = quoted?.rawQuoted
			const quotedMessageType = quotedMsg ? detectMessageType(quotedMsg) : null
			const matchesAllowed =
				command.allowedMediaTypes.includes(parentCtx.messageType) ||
				(quotedMessageType &&
					command.allowedMediaTypes.includes(quotedMessageType))

			if (!matchesAllowed) {
				return {
					executed: false,
					deniedReason: "MEDIA_TYPE_MISMATCH",
				}
			}
		}

		// 7. Build Delegated Context preserving original message, mentions, and quoted message
		const cleanArgs = rawTargetArgs.slice(0, 50)
		const delegatedCtx: CommandContext = {
			...parentCtx,
			commandName: cleanCmdName,
			args: cleanArgs,
			body: `${parentCtx.prefix}${cleanCmdName}${cleanArgs.length > 0 ? ` ${cleanArgs.join(" ")}` : ""}`,
			getMentions: async () => {
				const baseMentions = (await parentCtx.getMentions()).filter(
					(m) => Boolean(m) && !m.endsWith("@g.us"),
				)
				const existingDigits = new Set(
					baseMentions.map(
						(m) => m.split("@")[0]?.replace(/[^0-9]/g, "") || "",
					),
				)
				const argMentions: string[] = []
				const groupMeta = parentCtx.isGroup
					? await parentCtx.getGroupMetadata()
					: null

				for (const arg of cleanArgs) {
					const digits = arg.replace(/[^0-9]/g, "")
					if (digits.length >= 6 && digits.length <= 16) {
						if (existingDigits.has(digits)) continue

						if (groupMeta?.participants?.length) {
							const matched = findGroupParticipant(groupMeta.participants, [
								`${digits}@lid`,
								`${digits}@s.whatsapp.net`,
							])
							if (matched?.id) {
								const cleanMatched = commandRepository.normalizeJid(matched.id)
								if (cleanMatched && !cleanMatched.endsWith("@g.us")) {
									argMentions.push(cleanMatched)
									existingDigits.add(digits)
									continue
								}
							}
						}

						const norm = commandRepository.normalizeJid(
							arg.includes("@") ? arg : digits,
						)
						if (norm && !norm.endsWith("@g.us")) {
							argMentions.push(norm)
							existingDigits.add(digits)
						}
					}
				}
				return Array.from(new Set([...baseMentions, ...argMentions])).filter(
					Boolean,
				)
			},
		}

		// 8. Execute with Timeout Guard
		const defaultTimeout = command.category === "downloaders" ? 60000 : 30000
		const timeoutMs = command.executionTimeout ?? defaultTimeout
		let timeoutTimer: ReturnType<typeof setTimeout> | undefined
		const timeoutPromise = new Promise<never>((_, reject) => {
			timeoutTimer = setTimeout(() => {
				reject(new Error("EXECUTION_TIMEOUT"))
			}, timeoutMs)
		})

		const delegatedStart = performance.now()
		try {
			await Promise.race([
				withCommandPresence(
					parentCtx.agentId,
					parentCtx.sock,
					parentCtx.jid,
					primaryName,
					() => Promise.resolve(command.execute(cleanArgs, delegatedCtx)),
				),
				timeoutPromise,
			])
			analytics.track({
				eventName: "command_executed",
				category: "command",
				platform: "whatsapp",
				agentId: parentCtx.agentId,
				userId: parentCtx.senderJid,
				displayName: parentCtx.pushName || null,
				chatJid: parentCtx.jid,
				durationMs: performance.now() - delegatedStart,
				params: {
					commandName: primaryName,
					trigger: cleanCmdName,
					commandCategory: command.category || "uncategorized",
					isGroup: parentCtx.isGroup,
					delegatedByAi: true,
					status: "success",
				},
			})
			logger.info(
				"/services/commandLoader.ts",
				`[${parentCtx.agentId}] Delegated AI Command "${cleanCmdName}" executed for ${parentCtx.senderJid} in ${parentCtx.jid}`,
			)
			return { executed: true }
		} catch (error: unknown) {
			const err = error as Error
			const isTimeout = err?.message === "EXECUTION_TIMEOUT"
			analytics.track({
				eventName: isTimeout ? "command_timeout" : "command_failed",
				category: "command",
				platform: "whatsapp",
				agentId: parentCtx.agentId,
				userId: parentCtx.senderJid,
				displayName: parentCtx.pushName || null,
				chatJid: parentCtx.jid,
				durationMs: performance.now() - delegatedStart,
				params: {
					commandName: primaryName,
					trigger: cleanCmdName,
					commandCategory: command.category || "uncategorized",
					isGroup: parentCtx.isGroup,
					delegatedByAi: true,
					errorName: err?.name || "Error",
				},
			})
			const delegatedErr =
				error instanceof Error ? error : new Error(String(error))
			if (isTimeout) {
				delegatedErr.name = "CommandTimeoutError"
			}
			logger.error(
				"/services/commandLoader.ts",
				`[${parentCtx.agentId}] Error executing delegated AI command "${cleanCmdName}"`,
				delegatedErr,
			)
			return {
				executed: false,
				deniedReason: `EXECUTION_ERROR:${err?.message || error}`,
			}
		} finally {
			if (timeoutTimer) clearTimeout(timeoutTimer)
		}
	}
}

export const commandLoader = CommandLoader.getInstance()
