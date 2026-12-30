import type { AgentStatus } from "@modules/baileys/types"
import { initAuthDatabase, sql } from "@utils/db"
import { logger } from "@utils/logger"
import NodeCache from "node-cache"

export type AiReplyMode = "concise" | "normal"

export interface AgentDbRecord {
	id: string
	name: string
	phoneNumber: string | null
	status: AgentStatus
	prefix?: string
	welcomeMessage?: string | null
	goodbyeMessage?: string | null
	autoRead?: boolean
	typingIndicator?: boolean
	interactiveButtonsEnabled?: boolean
	panelUpdateMode?: "hybrid" | "new"
	cooldownEnabled?: boolean
	cooldownWindowMinutes?: number
	cooldownQuota?: number
	cooldownWarningThreshold?: number
	cooldownBlacklistThreshold?: number
	antiCallEnabled?: boolean
	antiCallAutoBlacklist?: boolean
	autoReadStatus?: boolean
	autoReactStatusEmoji?: string | null
	aiAutoReplyEnabled?: boolean
	aiAutoReplyDmEnabled?: boolean
	aiReplyMode?: AiReplyMode
	aiReactionStickerEnabled?: boolean
	aiSplitMessagesEnabled?: boolean
	aiCooldownSeconds?: number
	aiTimezone?: string
	createdAt: Date
	updatedAt: Date
}

export class AgentRepository {
	private static instance: AgentRepository
	private isDbInitialized = false
	private initPromise: Promise<void> | null = null
	private agentCache = new NodeCache({ stdTTL: 15, checkperiod: 30 })

	private constructor() {}

	public static getInstance(): AgentRepository {
		if (!AgentRepository.instance) {
			AgentRepository.instance = new AgentRepository()
		}
		return AgentRepository.instance
	}

	/**
	 * Ensures database schema and tables are initialized once.
	 */
	public async initDatabase(): Promise<void> {
		if (this.isDbInitialized) return
		if (!this.initPromise) {
			this.initPromise = (async () => {
				await initAuthDatabase()
				this.isDbInitialized = true
			})()
		}
		return this.initPromise
	}

	/**
	 * Upserts agent metadata status in PostgreSQL.
	 */
	public async upsertAgentStatus(
		agentId: string,
		agentName: string,
		status: AgentStatus,
		phoneNumber?: string,
	): Promise<void> {
		try {
			await this.initDatabase()
			await sql`
				INSERT INTO public.agents (id, name, phone_number, status, updated_at)
				VALUES (${agentId}, ${agentName}, ${phoneNumber ?? null}, ${status}, CURRENT_TIMESTAMP)
				ON CONFLICT (id)
				DO UPDATE SET
					name = EXCLUDED.name,
					phone_number = COALESCE(EXCLUDED.phone_number, public.agents.phone_number),
					status = EXCLUDED.status,
					updated_at = CURRENT_TIMESTAMP;
			`
			this.agentCache.del(agentId)
		} catch (error) {
			logger.error(
				"/repositories/agent.repository.ts",
				`Failed to update agent status in DB for ${agentId}: ${error}`,
			)
		}
	}

	/**
	 * Updates agent configuration and behavior settings.
	 */
	public async updateAgent(
		agentId: string,
		data: {
			prefix?: string
			welcomeMessage?: string | null
			goodbyeMessage?: string | null
			autoRead?: boolean
			typingIndicator?: boolean
			interactiveButtonsEnabled?: boolean
			panelUpdateMode?: "hybrid" | "new"
			cooldownEnabled?: boolean
			cooldownWindowMinutes?: number
			cooldownQuota?: number
			cooldownWarningThreshold?: number
			cooldownBlacklistThreshold?: number
			antiCallEnabled?: boolean
			antiCallAutoBlacklist?: boolean
			autoReadStatus?: boolean
			autoReactStatusEmoji?: string | null
			aiAutoReplyEnabled?: boolean
			aiAutoReplyDmEnabled?: boolean
			aiReplyMode?: AiReplyMode
			aiReactionStickerEnabled?: boolean
			aiSplitMessagesEnabled?: boolean
			aiCooldownSeconds?: number
			aiTimezone?: string
		},
	): Promise<AgentDbRecord | null> {
		await this.initDatabase()
		const current = await this.findAgentById(agentId)
		if (!current) return null

		const prefix =
			data.prefix !== undefined ? data.prefix : current.prefix || "."
		const welcome =
			data.welcomeMessage !== undefined
				? data.welcomeMessage
				: current.welcomeMessage
		const goodbye =
			data.goodbyeMessage !== undefined
				? data.goodbyeMessage
				: current.goodbyeMessage
		const autoRead =
			data.autoRead !== undefined ? data.autoRead : (current.autoRead ?? false)
		const typing =
			data.typingIndicator !== undefined
				? data.typingIndicator
				: (current.typingIndicator ?? true)
		const interactiveButtonsEnabled =
			data.interactiveButtonsEnabled !== undefined
				? data.interactiveButtonsEnabled
				: (current.interactiveButtonsEnabled ?? true)
		const panelUpdateMode: "hybrid" | "new" =
			data.panelUpdateMode !== undefined
				? data.panelUpdateMode === "new"
					? "new"
					: "hybrid"
				: current.panelUpdateMode === "new"
					? "new"
					: "hybrid"
		const cooldownEnabled =
			data.cooldownEnabled !== undefined
				? data.cooldownEnabled
				: (current.cooldownEnabled ?? true)
		const cooldownWindowMinutes =
			data.cooldownWindowMinutes !== undefined
				? data.cooldownWindowMinutes
				: (current.cooldownWindowMinutes ?? 5)
		const cooldownQuota =
			data.cooldownQuota !== undefined
				? data.cooldownQuota
				: (current.cooldownQuota ?? 3)
		const cooldownWarningThreshold =
			data.cooldownWarningThreshold !== undefined
				? data.cooldownWarningThreshold
				: (current.cooldownWarningThreshold ?? 5)
		const cooldownBlacklistThreshold =
			data.cooldownBlacklistThreshold !== undefined
				? data.cooldownBlacklistThreshold
				: (current.cooldownBlacklistThreshold ?? 5)
		const antiCallEnabled =
			data.antiCallEnabled !== undefined
				? data.antiCallEnabled
				: (current.antiCallEnabled ?? false)
		const antiCallAutoBlacklist =
			data.antiCallAutoBlacklist !== undefined
				? data.antiCallAutoBlacklist
				: (current.antiCallAutoBlacklist ?? false)
		const autoReadStatus =
			data.autoReadStatus !== undefined
				? data.autoReadStatus
				: (current.autoReadStatus ?? false)
		const autoReactStatusEmoji =
			data.autoReactStatusEmoji !== undefined
				? data.autoReactStatusEmoji?.trim() || null
				: (current.autoReactStatusEmoji ?? null)
		const aiAutoReplyEnabled =
			data.aiAutoReplyEnabled !== undefined
				? data.aiAutoReplyEnabled
				: (current.aiAutoReplyEnabled ?? false)
		const aiAutoReplyDmEnabled =
			data.aiAutoReplyDmEnabled !== undefined
				? data.aiAutoReplyDmEnabled
				: (current.aiAutoReplyDmEnabled ?? false)
		const aiReplyMode: AiReplyMode =
			data.aiReplyMode !== undefined
				? data.aiReplyMode === "normal"
					? "normal"
					: "concise"
				: current.aiReplyMode === "normal"
					? "normal"
					: "concise"
		const aiReactionStickerEnabled =
			data.aiReactionStickerEnabled !== undefined
				? data.aiReactionStickerEnabled
				: (current.aiReactionStickerEnabled ?? false)
		const aiSplitMessagesEnabled =
			data.aiSplitMessagesEnabled !== undefined
				? data.aiSplitMessagesEnabled
				: (current.aiSplitMessagesEnabled ?? true)
		const aiCooldownSeconds =
			data.aiCooldownSeconds !== undefined
				? Math.max(0, Math.min(60, Math.floor(data.aiCooldownSeconds)))
				: (current.aiCooldownSeconds ?? 4)
		const aiTimezone =
			data.aiTimezone !== undefined
				? data.aiTimezone.trim() || "Asia/Jakarta"
				: current.aiTimezone || "Asia/Jakarta"

		const rows = await sql`
			UPDATE public.agents
			SET
				prefix = ${prefix},
				welcome_message = ${welcome ?? null},
				goodbye_message = ${goodbye ?? null},
				auto_read = ${autoRead},
				typing_indicator = ${typing},
				interactive_buttons_enabled = ${interactiveButtonsEnabled},
				panel_update_mode = ${panelUpdateMode},
				cooldown_enabled = ${cooldownEnabled},
				cooldown_window_minutes = ${cooldownWindowMinutes},
				cooldown_quota = ${cooldownQuota},
				cooldown_warning_threshold = ${cooldownWarningThreshold},
				cooldown_blacklist_threshold = ${cooldownBlacklistThreshold},
				anti_call_enabled = ${antiCallEnabled},
				anti_call_auto_blacklist = ${antiCallAutoBlacklist},
				auto_read_status = ${autoReadStatus},
				auto_react_status_emoji = ${autoReactStatusEmoji},
				ai_auto_reply_enabled = ${aiAutoReplyEnabled},
				ai_auto_reply_dm_enabled = ${aiAutoReplyDmEnabled},
				ai_reply_mode = ${aiReplyMode},
				ai_reaction_sticker_enabled = ${aiReactionStickerEnabled},
				ai_split_messages_enabled = ${aiSplitMessagesEnabled},
				ai_cooldown_seconds = ${aiCooldownSeconds},
				ai_timezone = ${aiTimezone},
				updated_at = CURRENT_TIMESTAMP
			WHERE id = ${agentId}
			RETURNING
				id,
				name,
				phone_number as "phoneNumber",
				status,
				prefix,
				welcome_message as "welcomeMessage",
				goodbye_message as "goodbyeMessage",
				auto_read as "autoRead",
				typing_indicator as "typingIndicator",
				interactive_buttons_enabled as "interactiveButtonsEnabled",
				panel_update_mode as "panelUpdateMode",
				cooldown_enabled as "cooldownEnabled",
				cooldown_window_minutes as "cooldownWindowMinutes",
				cooldown_quota as "cooldownQuota",
				cooldown_warning_threshold as "cooldownWarningThreshold",
				cooldown_blacklist_threshold as "cooldownBlacklistThreshold",
				anti_call_enabled as "antiCallEnabled",
				anti_call_auto_blacklist as "antiCallAutoBlacklist",
				auto_read_status as "autoReadStatus",
				auto_react_status_emoji as "autoReactStatusEmoji",
				COALESCE(ai_auto_reply_enabled, false) as "aiAutoReplyEnabled",
				COALESCE(ai_auto_reply_dm_enabled, false) as "aiAutoReplyDmEnabled",
				COALESCE(ai_reply_mode, 'concise') as "aiReplyMode",
				COALESCE(ai_reaction_sticker_enabled, false) as "aiReactionStickerEnabled",
				COALESCE(ai_split_messages_enabled, true) as "aiSplitMessagesEnabled",
				COALESCE(ai_cooldown_seconds, 4) as "aiCooldownSeconds",
				COALESCE(ai_timezone, 'Asia/Jakarta') as "aiTimezone",
				created_at as "createdAt",
				updated_at as "updatedAt"
		`
		this.agentCache.del(agentId)
		const updated = (rows[0] as unknown as AgentDbRecord) || null
		if (updated) {
			this.agentCache.set(agentId, updated)
		}
		return updated
	}

	/**
	 * Deletes agent record and purges all associated multi-tenant tables from PostgreSQL.
	 */
	public async deleteAgentRecord(agentIdOrName: string): Promise<void> {
		try {
			await this.initDatabase()
			const agent = await this.findAgentById(agentIdOrName)
			const targetId = agent ? agent.id : agentIdOrName

			await sql`DELETE FROM public.chats WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.messages WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.interactive_messages WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.agent_owners WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.agent_blacklists WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.agent_autodeletes WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.agent_group_settings WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.agent_command_toggles WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.agent_group_commands WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.agent_bluearchive_settings WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.sensei_profiles WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.sensei_students WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.sensei_inventory WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.sensei_raid_records WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.sensei_bonds WHERE agent_id = ${targetId}`
			await sql`DELETE FROM auth.credentials WHERE agent_id = ${targetId}`
			await sql`DELETE FROM auth.keys WHERE agent_id = ${targetId}`
			await sql`DELETE FROM public.agents WHERE id = ${targetId} OR name = ${agentIdOrName}`
			this.agentCache.del(targetId)
			this.agentCache.del(agentIdOrName)

			logger.system(
				"/repositories/agent.repository.ts",
				`Purged all associated database records for agent ${targetId}`,
			)
		} catch (error) {
			logger.error(
				"/repositories/agent.repository.ts",
				`Failed to delete agent record from DB for ${agentIdOrName}: ${error}`,
			)
		}
	}

	/**
	 * Retrieves all agents from PostgreSQL.
	 */
	public async findAllAgents(): Promise<AgentDbRecord[]> {
		await this.initDatabase()
		const rows = await sql`
			SELECT 
				id, 
				name, 
				phone_number as "phoneNumber", 
				status, 
				prefix,
				welcome_message as "welcomeMessage",
				goodbye_message as "goodbyeMessage",
				auto_read as "autoRead",
				typing_indicator as "typingIndicator",
				interactive_buttons_enabled as "interactiveButtonsEnabled",
				panel_update_mode as "panelUpdateMode",
				cooldown_enabled as "cooldownEnabled",
				cooldown_window_minutes as "cooldownWindowMinutes",
				cooldown_quota as "cooldownQuota",
				cooldown_warning_threshold as "cooldownWarningThreshold",
				cooldown_blacklist_threshold as "cooldownBlacklistThreshold",
				anti_call_enabled as "antiCallEnabled",
				anti_call_auto_blacklist as "antiCallAutoBlacklist",
				auto_read_status as "autoReadStatus",
				auto_react_status_emoji as "autoReactStatusEmoji",
				COALESCE(ai_auto_reply_enabled, false) as "aiAutoReplyEnabled",
				COALESCE(ai_auto_reply_dm_enabled, false) as "aiAutoReplyDmEnabled",
				COALESCE(ai_reply_mode, 'concise') as "aiReplyMode",
				COALESCE(ai_reaction_sticker_enabled, false) as "aiReactionStickerEnabled",
				COALESCE(ai_split_messages_enabled, true) as "aiSplitMessagesEnabled",
				COALESCE(ai_cooldown_seconds, 4) as "aiCooldownSeconds",
				COALESCE(ai_timezone, 'Asia/Jakarta') as "aiTimezone",
				created_at as "createdAt", 
				updated_at as "updatedAt"
			FROM public.agents
			ORDER BY created_at DESC
		`
		return rows as unknown as AgentDbRecord[]
	}

	/**
	 * Retrieves single agent by ID from PostgreSQL.
	 */
	public async findAgentById(agentId: string): Promise<AgentDbRecord | null> {
		await this.initDatabase()
		const rows = await sql`
			SELECT 
				id, 
				name, 
				phone_number as "phoneNumber", 
				status, 
				prefix,
				welcome_message as "welcomeMessage",
				goodbye_message as "goodbyeMessage",
				auto_read as "autoRead",
				typing_indicator as "typingIndicator",
				interactive_buttons_enabled as "interactiveButtonsEnabled",
				panel_update_mode as "panelUpdateMode",
				cooldown_enabled as "cooldownEnabled",
				cooldown_window_minutes as "cooldownWindowMinutes",
				cooldown_quota as "cooldownQuota",
				cooldown_warning_threshold as "cooldownWarningThreshold",
				cooldown_blacklist_threshold as "cooldownBlacklistThreshold",
				anti_call_enabled as "antiCallEnabled",
				anti_call_auto_blacklist as "antiCallAutoBlacklist",
				auto_read_status as "autoReadStatus",
				auto_react_status_emoji as "autoReactStatusEmoji",
				COALESCE(ai_auto_reply_enabled, false) as "aiAutoReplyEnabled",
				COALESCE(ai_auto_reply_dm_enabled, false) as "aiAutoReplyDmEnabled",
				COALESCE(ai_reply_mode, 'concise') as "aiReplyMode",
				COALESCE(ai_reaction_sticker_enabled, false) as "aiReactionStickerEnabled",
				COALESCE(ai_split_messages_enabled, true) as "aiSplitMessagesEnabled",
				COALESCE(ai_cooldown_seconds, 4) as "aiCooldownSeconds",
				COALESCE(ai_timezone, 'Asia/Jakarta') as "aiTimezone",
				created_at as "createdAt", 
				updated_at as "updatedAt"
			FROM public.agents
			WHERE id = ${agentId}
		`
		if (rows.length === 0) return null
		const record = rows[0] as unknown as AgentDbRecord
		this.agentCache.set(agentId, record)
		return record
	}

	/**
	 * Returns cached agent configuration with short TTL for zero-latency message/socket handlers.
	 */
	public async findAgentByIdCached(
		agentId: string,
	): Promise<AgentDbRecord | null> {
		const cached = this.agentCache.get<AgentDbRecord>(agentId)
		if (cached) return cached
		return await this.findAgentById(agentId)
	}
}

export const agentRepository = AgentRepository.getInstance()
