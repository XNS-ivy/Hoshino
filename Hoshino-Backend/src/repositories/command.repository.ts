import { sql } from "@utils/db"

/**
 * Serializes a string array into a PostgreSQL `TEXT[]` literal (e.g., `{}` or `{"a","b"}`).
 * Bun.SQL serializes bare empty JS arrays as `""`, which PostgreSQL rejects as malformed.
 */
export function toPgTextArrayLiteral(values: readonly string[]): string {
	if (values.length === 0) return "{}"
	const escaped = values.map((item) => {
		const safe = String(item).replace(/\\/g, "\\\\").replace(/"/g, '\\"')
		return `"${safe}"`
	})
	return `{${escaped.join(",")}}`
}

export type AiCmdSnapshotState = "enabled" | "disabled" | "absent"
export type AiCmdSnapshot = Record<string, AiCmdSnapshotState>

export const AI_PRIMARY_COMMANDS = ["ai", "hoshino"] as const
export const AI_AUTO_DISABLED_COMMANDS = [
	"ai",
	"ask",
	"gemini",
	"gpt",
	"hoshino",
	"ojisan",
	"oji-san",
	"takanashi",
] as const

export interface GroupSettings {
	agentId: string
	jid: string
	subject?: string | null
	botEnabled: boolean
	welcomeEnabled: boolean
	goodbyeEnabled: boolean
	antiLinkEnabled?: boolean
	antiToxicEnabled?: boolean
	antiDeleteEnabled?: boolean
	toxicWords?: string[]
	welcomeTemplate?: string | null
	goodbyeTemplate?: string | null
	customPrefix?: string | null
	cooldownEnabled?: boolean
	cooldownWindowMinutes?: number | null
	cooldownQuota?: number | null
	aiAutoReplyEnabled?: boolean
	aiReplyMode?: "concise" | "normal" | null
	aiDisabledCmdSnapshot?: AiCmdSnapshot | null
	birthdayAnnounceEnabled?: boolean
	customizedCommandsCount?: number
}

export interface GroupCommandRecord {
	commandName: string
	status: "enabled" | "disabled"
	updatedAt: Date
}

export interface OwnerRecord {
	agentId: string
	userJid: string
	role: string
	createdAt: Date
}

export interface BlacklistRecord {
	agentId: string
	userJid: string
	reason: string | null
	createdAt: Date
}

export interface AutoDeleteRecord {
	agentId: string
	jid: string
	userJid: string
	createdAt: Date
	groupSubject?: string | null
}

export interface CommandToggleRecord {
	commandName: string
	status: "enabled" | "disabled"
}

export class CommandRepository {
	private static instance: CommandRepository

	private constructor() {}

	public static getInstance(): CommandRepository {
		if (!CommandRepository.instance) {
			CommandRepository.instance = new CommandRepository()
		}
		return CommandRepository.instance
	}

	/**
	 * Normalizes JID string to prevent comparison mismatches (removes leading '@', device IDs, agent suffixes, and normalizes domain).
	 */
	public normalizeJid(jid: string): string {
		const raw = jid.trim().replace(/^@+/, "")
		if (!raw) return ""
		const atIdx = raw.indexOf("@")
		if (atIdx === -1) {
			const digits =
				raw
					.split(":")[0]
					?.split("_")[0]
					?.replace(/[^0-9]/g, "") || ""
			return digits ? `${digits}@s.whatsapp.net` : ""
		}
		const rawDomain = raw
			.slice(atIdx + 1)
			.toLowerCase()
			.trim()
		if (
			rawDomain === "g.us" ||
			rawDomain === "broadcast" ||
			rawDomain === "newsletter"
		) {
			return `${raw.slice(0, atIdx)}@${rawDomain}`
		}
		// Strip device suffix (e.g. "628xx:12@s.whatsapp.net") and companion agent suffix (e.g. "1022xx_1:5@lid")
		const user = raw.slice(0, atIdx).split(":")[0]?.split("_")[0]?.trim() || ""
		if (!user || !rawDomain) return ""
		const domain =
			rawDomain === "c.us" || rawDomain === "hosted"
				? "s.whatsapp.net"
				: rawDomain === "hosted.lid"
					? "lid"
					: rawDomain
		return `${user}@${domain}`
	}

	/**
	 * Normalizes one or more JID strings into a deduplicated array of clean user JIDs.
	 */
	public normalizeJidList(
		jids: string | (string | undefined | null)[],
	): string[] {
		const rawList = Array.isArray(jids) ? jids : [jids]
		return Array.from(
			new Set(
				rawList
					.filter(
						(j): j is string => typeof j === "string" && j.trim().length > 0,
					)
					.map((j) => this.normalizeJid(j))
					.filter(
						(j) =>
							j.length > 0 && !j.endsWith("@g.us") && j !== "status@broadcast",
					),
			),
		)
	}

	/**
	 * Expands normalized user JIDs so numeric user IDs include both `@s.whatsapp.net` and `@lid` variants.
	 * Prevents domain mismatch when a bare `@digits` mention is normalized without knowing whether the digits are a LID or PN.
	 */
	public expandUserJidVariants(
		jids: string | (string | undefined | null)[],
	): string[] {
		const baseList = this.normalizeJidList(jids)
		const expanded = new Set<string>(baseList)
		for (const jid of baseList) {
			const digits = jid.split("@")[0]?.replace(/[^0-9]/g, "") || ""
			if (digits.length >= 6) {
				expanded.add(`${digits}@s.whatsapp.net`)
				expanded.add(`${digits}@lid`)
			}
		}
		return Array.from(expanded)
	}

	/**
	 * Gets the owner role ("master" | "owner" | null) for an agent user JID (or list of candidate JIDs).
	 */
	public async getOwnerRole(
		agentId: string,
		userJid: string | string[],
	): Promise<"master" | "owner" | null> {
		const cleanJids = this.normalizeJidList(userJid)
		if (cleanJids.length === 0) return null
		const rows = await sql`
			SELECT role FROM public.agent_owners
			WHERE agent_id = ${agentId} AND user_jid IN ${sql(cleanJids)}
		`
		if (rows.length === 0) return null
		const hasMaster = (rows as { role: string }[]).some(
			(r) => r.role?.toLowerCase() === "master",
		)
		return hasMaster ? "master" : "owner"
	}

	/**
	 * Checks if a user JID (or any candidate JID) has owner or master role for an agent.
	 */
	public async isOwner(
		agentId: string,
		userJid: string | string[],
	): Promise<boolean> {
		const role = await this.getOwnerRole(agentId, userJid)
		return role !== null
	}

	/**
	 * Fetches all owners for an agent.
	 */
	public async getOwners(agentId: string): Promise<OwnerRecord[]> {
		const rows = await sql`
			SELECT agent_id as "agentId", user_jid as "userJid", role, created_at as "createdAt"
			FROM public.agent_owners
			WHERE agent_id = ${agentId}
			ORDER BY created_at ASC
		`
		return rows as unknown as OwnerRecord[]
	}

	/**
	 * Adds an owner for an agent.
	 */
	public async addOwner(
		agentId: string,
		userJid: string,
		role = "owner",
	): Promise<void> {
		const cleanJid = this.normalizeJid(userJid)
		await sql`
			INSERT INTO public.agent_owners (agent_id, user_jid, role)
			VALUES (${agentId}, ${cleanJid}, ${role})
			ON CONFLICT (agent_id, user_jid) DO UPDATE SET role = EXCLUDED.role;
		`
	}

	/**
	 * Removes an owner for an agent.
	 */
	public async removeOwner(
		agentId: string,
		userJid: string | string[],
	): Promise<void> {
		const cleanJids = this.normalizeJidList(userJid)
		if (cleanJids.length === 0) return
		await sql`
			DELETE FROM public.agent_owners
			WHERE agent_id = ${agentId} AND user_jid IN ${sql(cleanJids)};
		`
	}

	/**
	 * Checks if a user JID (or any candidate JID in a list) is blacklisted for an agent.
	 */
	public async isBlacklisted(
		agentId: string,
		userJid: string | string[],
	): Promise<boolean> {
		const cleanJids = this.expandUserJidVariants(userJid)
		if (cleanJids.length === 0) return false
		const rows = await sql`
			SELECT user_jid FROM public.agent_blacklists
			WHERE agent_id = ${agentId} AND user_jid IN ${sql(cleanJids)}
			LIMIT 1
		`
		return rows.length > 0
	}

	/**
	 * Fetches all blacklisted users for an agent.
	 */
	public async getBlacklist(agentId: string): Promise<BlacklistRecord[]> {
		const rows = await sql`
			SELECT agent_id as "agentId", user_jid as "userJid", reason, created_at as "createdAt"
			FROM public.agent_blacklists
			WHERE agent_id = ${agentId}
			ORDER BY created_at DESC
		`
		return rows as unknown as BlacklistRecord[]
	}

	/**
	 * Adds a user (or multiple linked identities of a user) to the blacklist for an agent.
	 */
	public async addBlacklist(
		agentId: string,
		userJid: string | string[],
		reason?: string,
	): Promise<void> {
		const cleanJids = this.normalizeJidList(userJid)
		for (const cleanJid of cleanJids) {
			await sql`
				INSERT INTO public.agent_blacklists (agent_id, user_jid, reason)
				VALUES (${agentId}, ${cleanJid}, ${reason || null})
				ON CONFLICT (agent_id, user_jid) DO UPDATE SET reason = COALESCE(EXCLUDED.reason, public.agent_blacklists.reason);
			`
		}
	}

	/**
	 * Removes a user (or multiple linked identities of a user) from the blacklist for an agent.
	 */
	public async removeBlacklist(
		agentId: string,
		userJid: string | string[],
	): Promise<void> {
		const cleanJids = this.expandUserJidVariants(userJid)
		if (cleanJids.length === 0) return
		await sql`
			DELETE FROM public.agent_blacklists
			WHERE agent_id = ${agentId} AND user_jid IN ${sql(cleanJids)};
		`
	}

	/**
	 * Checks if a user JID (or any candidate JID in a list) is marked for auto-delete in a group chat for an agent.
	 * Matches specific groupJid or global wildcard ('*').
	 */
	public async isAutoDelete(
		agentId: string,
		groupJid: string,
		userJid: string | string[],
	): Promise<boolean> {
		const cleanJids = this.expandUserJidVariants(userJid)
		if (cleanJids.length === 0) return false
		const rows = await sql`
			SELECT user_jid FROM public.agent_autodeletes
			WHERE agent_id = ${agentId}
			  AND user_jid IN ${sql(cleanJids)}
			  AND (jid = ${groupJid} OR jid = '*')
			LIMIT 1
		`
		return rows.length > 0
	}

	/**
	 * Fetches auto-delete records for an agent, optionally filtered by groupJid.
	 */
	public async getAutoDeleteList(
		agentId: string,
		groupJid?: string,
	): Promise<AutoDeleteRecord[]> {
		if (groupJid) {
			const rows = await sql`
				SELECT a.agent_id as "agentId", a.jid, a.user_jid as "userJid", a.created_at as "createdAt", c.name as "groupSubject"
				FROM public.agent_autodeletes a
				LEFT JOIN public.chats c ON c.agent_id = a.agent_id AND c.jid = a.jid
				WHERE a.agent_id = ${agentId} AND a.jid = ${groupJid}
				ORDER BY a.created_at DESC
			`
			return rows as unknown as AutoDeleteRecord[]
		}

		const rows = await sql`
			SELECT a.agent_id as "agentId", a.jid, a.user_jid as "userJid", a.created_at as "createdAt", c.name as "groupSubject"
			FROM public.agent_autodeletes a
			LEFT JOIN public.chats c ON c.agent_id = a.agent_id AND c.jid = a.jid
			WHERE a.agent_id = ${agentId}
			ORDER BY a.created_at DESC
		`
		return rows as unknown as AutoDeleteRecord[]
	}

	/**
	 * Adds a user (or multiple linked identities of a user) to auto-delete list for an agent in a specific group (or global wildcard '*').
	 */
	public async addAutoDelete(
		agentId: string,
		userJid: string | string[],
		groupJid = "*",
	): Promise<void> {
		const cleanJids = this.normalizeJidList(userJid)
		for (const cleanJid of cleanJids) {
			await sql`
				INSERT INTO public.agent_autodeletes (agent_id, jid, user_jid)
				VALUES (${agentId}, ${groupJid}, ${cleanJid})
				ON CONFLICT (agent_id, jid, user_jid) DO NOTHING;
			`
		}
	}

	/**
	 * Removes a user (or multiple linked identities of a user) from auto-delete list for an agent in a specific group (or all groups if groupJid omitted).
	 */
	public async removeAutoDelete(
		agentId: string,
		userJid: string | string[],
		groupJid?: string,
	): Promise<void> {
		const cleanJids = this.expandUserJidVariants(userJid)
		if (cleanJids.length === 0) return
		if (groupJid) {
			await sql`
				DELETE FROM public.agent_autodeletes
				WHERE agent_id = ${agentId} AND jid = ${groupJid} AND user_jid IN ${sql(cleanJids)};
			`
		} else {
			await sql`
				DELETE FROM public.agent_autodeletes
				WHERE agent_id = ${agentId} AND user_jid IN ${sql(cleanJids)};
			`
		}
	}

	/**
	 * Fetches group settings per agent and group JID.
	 */
	public async getGroupSettings(
		agentId: string,
		groupJid: string,
	): Promise<GroupSettings> {
		const rows = await sql`
			SELECT 
				agent_id as "agentId", 
				jid, 
				bot_enabled as "botEnabled", 
				welcome_enabled as "welcomeEnabled", 
				goodbye_enabled as "goodbyeEnabled", 
				COALESCE(anti_link_enabled, false) as "antiLinkEnabled",
				COALESCE(anti_toxic_enabled, false) as "antiToxicEnabled",
				COALESCE(anti_delete_enabled, false) as "antiDeleteEnabled",
				COALESCE(toxic_words, '{}'::text[]) as "toxicWords",
				welcome_template as "welcomeTemplate",
				goodbye_template as "goodbyeTemplate",
				custom_prefix as "customPrefix",
				COALESCE(cooldown_enabled, true) as "cooldownEnabled",
				cooldown_window_minutes as "cooldownWindowMinutes",
				cooldown_quota as "cooldownQuota",
				COALESCE(ai_auto_reply_enabled, false) as "aiAutoReplyEnabled",
				ai_reply_mode as "aiReplyMode",
				ai_disabled_cmd_snapshot as "aiDisabledCmdSnapshot",
				COALESCE(birthday_announce_enabled, false) as "birthdayAnnounceEnabled"
			FROM public.agent_group_settings
			WHERE agent_id = ${agentId} AND jid = ${groupJid}
		`
		if (rows.length === 0) {
			return {
				agentId,
				jid: groupJid,
				botEnabled: false,
				welcomeEnabled: false,
				goodbyeEnabled: false,
				antiLinkEnabled: false,
				antiToxicEnabled: false,
				antiDeleteEnabled: false,
				toxicWords: [],
				welcomeTemplate: null,
				goodbyeTemplate: null,
				customPrefix: null,
				cooldownEnabled: true,
				cooldownWindowMinutes: null,
				cooldownQuota: null,
				aiAutoReplyEnabled: false,
				aiReplyMode: null,
				aiDisabledCmdSnapshot: null,
				birthdayAnnounceEnabled: false,
			}
		}
		return rows[0] as unknown as GroupSettings
	}

	/**
	 * Fetches all group settings and known group chats for an agent.
	 */
	public async getAllGroupSettings(agentId: string): Promise<GroupSettings[]> {
		const rows = await sql`
			WITH group_jids AS (
				SELECT jid, name as subject, updated_at FROM public.chats WHERE agent_id = ${agentId} AND jid LIKE '%@g.us'
				UNION
				SELECT jid, NULL as subject, updated_at FROM public.agent_group_settings WHERE agent_id = ${agentId} AND (jid LIKE '%@g.us' OR COALESCE(anti_delete_enabled, false) = true)
				UNION
				SELECT jid, NULL as subject, updated_at FROM public.agent_group_commands WHERE agent_id = ${agentId} AND jid LIKE '%@g.us'
			)
			SELECT DISTINCT ON (gj.jid)
				${agentId} as "agentId",
				gj.jid as "jid",
				COALESCE(c.name, gj.subject) as "subject",
				COALESCE(s.bot_enabled, false) as "botEnabled",
				COALESCE(s.welcome_enabled, false) as "welcomeEnabled",
				COALESCE(s.goodbye_enabled, false) as "goodbyeEnabled",
				COALESCE(s.anti_link_enabled, false) as "antiLinkEnabled",
				COALESCE(s.anti_toxic_enabled, false) as "antiToxicEnabled",
				COALESCE(s.anti_delete_enabled, false) as "antiDeleteEnabled",
				COALESCE(s.toxic_words, '{}'::text[]) as "toxicWords",
				s.welcome_template as "welcomeTemplate",
				s.goodbye_template as "goodbyeTemplate",
				s.custom_prefix as "customPrefix",
				COALESCE(s.cooldown_enabled, true) as "cooldownEnabled",
				s.cooldown_window_minutes as "cooldownWindowMinutes",
				s.cooldown_quota as "cooldownQuota",
				COALESCE(s.ai_auto_reply_enabled, false) as "aiAutoReplyEnabled",
				s.ai_reply_mode as "aiReplyMode",
				s.ai_disabled_cmd_snapshot as "aiDisabledCmdSnapshot",
				COALESCE(s.birthday_announce_enabled, false) as "birthdayAnnounceEnabled",
				COALESCE((
					SELECT COUNT(*)::int
					FROM public.agent_group_commands gc
					WHERE gc.agent_id = ${agentId} AND gc.jid = gj.jid
				), 0) as "customizedCommandsCount"
			FROM group_jids gj
			LEFT JOIN public.chats c ON c.agent_id = ${agentId} AND c.jid = gj.jid
			LEFT JOIN public.agent_group_settings s ON s.agent_id = ${agentId} AND s.jid = gj.jid
			ORDER BY gj.jid ASC, gj.updated_at DESC
		`
		return rows as unknown as GroupSettings[]
	}

	/**
	 * Updates group settings per agent and group JID.
	 */
	public async updateGroupSettings(
		agentId: string,
		groupJid: string,
		settings: Partial<GroupSettings>,
	): Promise<GroupSettings> {
		const current = await this.getGroupSettings(agentId, groupJid)
		const botEnabled = settings.botEnabled ?? current.botEnabled
		const welcomeEnabled = settings.welcomeEnabled ?? current.welcomeEnabled
		const goodbyeEnabled = settings.goodbyeEnabled ?? current.goodbyeEnabled
		const antiLinkEnabled =
			settings.antiLinkEnabled ?? current.antiLinkEnabled ?? false
		const antiToxicEnabled =
			settings.antiToxicEnabled ?? current.antiToxicEnabled ?? false
		const antiDeleteEnabled =
			settings.antiDeleteEnabled ?? current.antiDeleteEnabled ?? false
		const toxicWords =
			settings.toxicWords !== undefined
				? Array.from(
						new Set(
							settings.toxicWords
								.map((w) => w.trim().toLowerCase())
								.filter((w) => w.length >= 2 && w.length <= 64),
						),
					).slice(0, 100)
				: (current.toxicWords ?? [])
		const toxicWordsLiteral = toPgTextArrayLiteral(toxicWords)
		const welcomeTemplate =
			settings.welcomeTemplate !== undefined
				? settings.welcomeTemplate
				: (current.welcomeTemplate ?? null)
		const goodbyeTemplate =
			settings.goodbyeTemplate !== undefined
				? settings.goodbyeTemplate
				: (current.goodbyeTemplate ?? null)
		const customPrefix =
			settings.customPrefix !== undefined
				? settings.customPrefix
				: current.customPrefix
		const cooldownEnabled =
			settings.cooldownEnabled !== undefined
				? settings.cooldownEnabled
				: (current.cooldownEnabled ?? true)
		const cooldownWindowMinutes =
			settings.cooldownWindowMinutes !== undefined
				? settings.cooldownWindowMinutes
				: current.cooldownWindowMinutes
		const cooldownQuota =
			settings.cooldownQuota !== undefined
				? settings.cooldownQuota
				: current.cooldownQuota
		const aiAutoReplyEnabled =
			settings.aiAutoReplyEnabled !== undefined
				? settings.aiAutoReplyEnabled
				: (current.aiAutoReplyEnabled ?? false)
		const aiReplyMode: "concise" | "normal" | null =
			settings.aiReplyMode !== undefined
				? settings.aiReplyMode === "concise" ||
					settings.aiReplyMode === "normal"
					? settings.aiReplyMode
					: null
				: (current.aiReplyMode ?? null)
		const birthdayAnnounceEnabled =
			settings.birthdayAnnounceEnabled !== undefined
				? settings.birthdayAnnounceEnabled
				: (current.birthdayAnnounceEnabled ?? false)

		await sql`
			INSERT INTO public.agent_group_settings (
				agent_id, jid, bot_enabled, welcome_enabled, goodbye_enabled,
				anti_link_enabled, anti_toxic_enabled, anti_delete_enabled, toxic_words,
				welcome_template, goodbye_template, custom_prefix,
				cooldown_enabled, cooldown_window_minutes, cooldown_quota,
				ai_auto_reply_enabled, ai_reply_mode, birthday_announce_enabled, updated_at
			)
			VALUES (
				${agentId}, ${groupJid}, ${botEnabled}, ${welcomeEnabled}, ${goodbyeEnabled},
				${antiLinkEnabled}, ${antiToxicEnabled}, ${antiDeleteEnabled}, ${toxicWordsLiteral}::text[],
				${welcomeTemplate}, ${goodbyeTemplate}, ${customPrefix},
				${cooldownEnabled}, ${cooldownWindowMinutes ?? null}, ${cooldownQuota ?? null},
				${aiAutoReplyEnabled}, ${aiReplyMode}, ${birthdayAnnounceEnabled}, CURRENT_TIMESTAMP
			)
			ON CONFLICT (agent_id, jid)
			DO UPDATE SET
				bot_enabled = EXCLUDED.bot_enabled,
				welcome_enabled = EXCLUDED.welcome_enabled,
				goodbye_enabled = EXCLUDED.goodbye_enabled,
				anti_link_enabled = EXCLUDED.anti_link_enabled,
				anti_toxic_enabled = EXCLUDED.anti_toxic_enabled,
				anti_delete_enabled = EXCLUDED.anti_delete_enabled,
				toxic_words = EXCLUDED.toxic_words,
				welcome_template = EXCLUDED.welcome_template,
				goodbye_template = EXCLUDED.goodbye_template,
				custom_prefix = EXCLUDED.custom_prefix,
				cooldown_enabled = EXCLUDED.cooldown_enabled,
				cooldown_window_minutes = EXCLUDED.cooldown_window_minutes,
				cooldown_quota = EXCLUDED.cooldown_quota,
				ai_auto_reply_enabled = EXCLUDED.ai_auto_reply_enabled,
				ai_reply_mode = EXCLUDED.ai_reply_mode,
				birthday_announce_enabled = EXCLUDED.birthday_announce_enabled,
				updated_at = CURRENT_TIMESTAMP;
		`

		return {
			agentId,
			jid: groupJid,
			botEnabled,
			welcomeEnabled,
			goodbyeEnabled,
			antiLinkEnabled,
			antiToxicEnabled,
			antiDeleteEnabled,
			toxicWords,
			welcomeTemplate,
			goodbyeTemplate,
			customPrefix,
			cooldownEnabled,
			cooldownWindowMinutes,
			cooldownQuota,
			aiAutoReplyEnabled,
			aiReplyMode,
			aiDisabledCmdSnapshot: current.aiDisabledCmdSnapshot ?? null,
			birthdayAnnounceEnabled,
		}
	}

	/**
	 * Snapshots current per-group `.ai` and `.hoshino` (plus aliases) toggle states into
	 * `agent_group_settings.ai_disabled_cmd_snapshot` and disables primary commands so
	 * Full-Throttle AI owns non-command interactions without losing prior manual toggles.
	 * No-ops if a snapshot already exists to avoid overwriting original state.
	 */
	public async snapshotAndDisableAiCommands(
		agentId: string,
		groupJid: string,
	): Promise<boolean> {
		const existing = await this.getGroupSettings(agentId, groupJid)
		if (existing.aiDisabledCmdSnapshot) {
			return false
		}

		const targetNames = [...AI_AUTO_DISABLED_COMMANDS]
		const rows = await sql`
			SELECT command_name as "commandName", status
			FROM public.agent_group_commands
			WHERE agent_id = ${agentId}
			  AND jid = ${groupJid}
			  AND command_name IN ${sql(targetNames)}
		`
		const rowMap = new Map<string, "enabled" | "disabled">()
		for (const r of rows as unknown as {
			commandName: string
			status: string
		}[]) {
			if (r.status === "enabled" || r.status === "disabled") {
				rowMap.set(r.commandName.toLowerCase(), r.status)
			}
		}

		const snapshot: AiCmdSnapshot = {}
		for (const name of targetNames) {
			snapshot[name] = rowMap.get(name) ?? "absent"
		}

		await sql`
			INSERT INTO public.agent_group_settings (agent_id, jid, ai_disabled_cmd_snapshot, updated_at)
			VALUES (${agentId}, ${groupJid}, ${JSON.stringify(snapshot)}::jsonb, CURRENT_TIMESTAMP)
			ON CONFLICT (agent_id, jid)
			DO UPDATE SET
				ai_disabled_cmd_snapshot = EXCLUDED.ai_disabled_cmd_snapshot,
				updated_at = CURRENT_TIMESTAMP;
		`

		for (const primary of AI_PRIMARY_COMMANDS) {
			await sql`
				INSERT INTO public.agent_group_commands (agent_id, jid, command_name, status, updated_at)
				VALUES (${agentId}, ${groupJid}, ${primary}, 'disabled', CURRENT_TIMESTAMP)
				ON CONFLICT (agent_id, jid, command_name)
				DO UPDATE SET status = 'disabled', updated_at = CURRENT_TIMESTAMP;
			`
		}

		return true
	}

	/**
	 * Restores previously snapshotted per-group `.ai` and `.hoshino` toggle states
	 * and clears `ai_disabled_cmd_snapshot`. No-ops when no snapshot is stored.
	 */
	public async restoreAiCommandsSnapshot(
		agentId: string,
		groupJid: string,
	): Promise<boolean> {
		const existing = await this.getGroupSettings(agentId, groupJid)
		const rawSnapshot = existing.aiDisabledCmdSnapshot
		if (!rawSnapshot || typeof rawSnapshot !== "object") {
			return false
		}

		const snapshot: AiCmdSnapshot =
			typeof rawSnapshot === "string"
				? (JSON.parse(rawSnapshot) as AiCmdSnapshot)
				: rawSnapshot

		for (const [cmdName, state] of Object.entries(snapshot)) {
			const cleanName = cmdName.toLowerCase()
			if (state === "absent") {
				await sql`
					DELETE FROM public.agent_group_commands
					WHERE agent_id = ${agentId} AND jid = ${groupJid} AND command_name = ${cleanName};
				`
			} else if (state === "enabled" || state === "disabled") {
				await sql`
					INSERT INTO public.agent_group_commands (agent_id, jid, command_name, status, updated_at)
					VALUES (${agentId}, ${groupJid}, ${cleanName}, ${state}, CURRENT_TIMESTAMP)
					ON CONFLICT (agent_id, jid, command_name)
					DO UPDATE SET status = EXCLUDED.status, updated_at = CURRENT_TIMESTAMP;
				`
			}
		}

		await sql`
			UPDATE public.agent_group_settings
			SET ai_disabled_cmd_snapshot = NULL, updated_at = CURRENT_TIMESTAMP
			WHERE agent_id = ${agentId} AND jid = ${groupJid};
		`

		return true
	}

	/**
	 * Synchronizes `.ai`/`.hoshino` auto-disable snapshot for a single group based on
	 * effective Full-Throttle state (`agentMasterEnabled && group.botEnabled && group.aiAutoReplyEnabled`).
	 */
	public async syncGroupAiCommandOverrides(
		agentId: string,
		groupJid: string,
		agentMasterEnabled: boolean,
	): Promise<boolean> {
		if (!groupJid.endsWith("@g.us")) return false
		const group = await this.getGroupSettings(agentId, groupJid)
		const effective = Boolean(
			agentMasterEnabled && group.botEnabled && group.aiAutoReplyEnabled,
		)
		if (effective) {
			return await this.snapshotAndDisableAiCommands(agentId, groupJid)
		}
		return await this.restoreAiCommandsSnapshot(agentId, groupJid)
	}

	/**
	 * Synchronizes `.ai`/`.hoshino` auto-disable snapshots across all groups of an agent
	 * when the agent-level Full-Throttle master switch changes.
	 */
	public async syncAgentAiCommandOverrides(
		agentId: string,
		agentMasterEnabled: boolean,
	): Promise<number> {
		const rows = await sql`
			SELECT
				jid,
				COALESCE(bot_enabled, false) as "botEnabled",
				COALESCE(ai_auto_reply_enabled, false) as "aiAutoReplyEnabled",
				ai_disabled_cmd_snapshot as "aiDisabledCmdSnapshot"
			FROM public.agent_group_settings
			WHERE agent_id = ${agentId}
			  AND jid LIKE '%@g.us'
			  AND (ai_auto_reply_enabled = true OR ai_disabled_cmd_snapshot IS NOT NULL)
		`
		let changed = 0
		for (const row of rows as unknown as {
			jid: string
			botEnabled: boolean
			aiAutoReplyEnabled: boolean
			aiDisabledCmdSnapshot: unknown
		}[]) {
			const effective = Boolean(
				agentMasterEnabled && row.botEnabled && row.aiAutoReplyEnabled,
			)
			if (effective) {
				if (await this.snapshotAndDisableAiCommands(agentId, row.jid)) {
					changed++
				}
			} else if (await this.restoreAiCommandsSnapshot(agentId, row.jid)) {
				changed++
			}
		}
		return changed
	}

	/**
	 * Fetches all global command toggles for an agent.
	 */
	public async getAllCommandToggles(
		agentId: string,
	): Promise<CommandToggleRecord[]> {
		const rows = await sql`
			SELECT command_name as "commandName", status
			FROM public.agent_command_toggles
			WHERE agent_id = ${agentId}
		`
		return rows as unknown as CommandToggleRecord[]
	}

	/**
	 * Checks if a command (or any of its aliases) is globally enabled for an agent instance.
	 */
	public async isCommandEnabledGlobally(
		agentId: string,
		commandName: string | string[],
	): Promise<boolean> {
		const rawNames = Array.isArray(commandName) ? commandName : [commandName]
		const names = rawNames.map((n) => n.toLowerCase()).filter(Boolean)
		if (names.length === 0) return true

		const rows = await sql`
			SELECT status FROM public.agent_command_toggles
			WHERE agent_id = ${agentId} AND command_name IN ${sql(names)}
		`
		if (rows.length === 0) return true
		const hasDisabled = (rows as { status: string }[]).some(
			(r) => r.status === "disabled",
		)
		return !hasDisabled
	}

	/**
	 * Sets global command status for an agent instance with normalized lowercase name.
	 */
	public async setGlobalCommandStatus(
		agentId: string,
		commandName: string,
		status: "enabled" | "disabled",
	): Promise<void> {
		const normName = commandName.toLowerCase()
		await sql`
			INSERT INTO public.agent_command_toggles (agent_id, command_name, status, updated_at)
			VALUES (${agentId}, ${normName}, ${status}, CURRENT_TIMESTAMP)
			ON CONFLICT (agent_id, command_name)
			DO UPDATE SET status = EXCLUDED.status, updated_at = CURRENT_TIMESTAMP;
		`
	}

	/**
	 * Checks if a command (or any of its aliases) is enabled inside a specific group for an agent instance.
	 */
	public async isCommandEnabledInGroup(
		agentId: string,
		groupJid: string,
		commandName: string | string[],
	): Promise<boolean> {
		const rawNames = Array.isArray(commandName) ? commandName : [commandName]
		const names = rawNames.map((n) => n.toLowerCase()).filter(Boolean)
		if (names.length === 0) return false

		const rows = await sql`
			SELECT status FROM public.agent_group_commands
			WHERE agent_id = ${agentId} AND jid = ${groupJid} AND command_name IN ${sql(names)}
		`
		if (rows.length === 0) return false
		const hasDisabled = (rows as { status: string }[]).some(
			(r) => r.status === "disabled",
		)
		if (hasDisabled) return false
		return (rows as { status: string }[]).some((r) => r.status === "enabled")
	}

	/**
	 * Checks if a command is allowed inside a specific group for an agent instance,
	 * taking into account whether the command requires explicit admin registration
	 * and inspecting all aliases to prevent bypasses.
	 */
	public async isCommandAllowedInGroup(
		agentId: string,
		groupJid: string,
		commandName: string | string[],
		needAdminRegisterThisCommand = false,
	): Promise<boolean> {
		const rawNames = Array.isArray(commandName) ? commandName : [commandName]
		const names = rawNames.map((n) => n.toLowerCase()).filter(Boolean)
		if (names.length === 0) return !needAdminRegisterThisCommand

		const rows = await sql`
			SELECT status FROM public.agent_group_commands
			WHERE agent_id = ${agentId} AND jid = ${groupJid} AND command_name IN ${sql(names)}
		`
		if (rows.length === 0) {
			return !needAdminRegisterThisCommand
		}

		// Priority 1: If ANY matching alias record is explicitly disabled, execution is blocked
		const hasDisabled = (rows as { status: string }[]).some(
			(r) => r.status === "disabled",
		)
		if (hasDisabled) return false

		// Priority 2: If ANY matching alias record is enabled, execution is permitted
		const hasEnabled = (rows as { status: string }[]).some(
			(r) => r.status === "enabled",
		)
		if (hasEnabled) return true

		return !needAdminRegisterThisCommand
	}

	/**
	 * Retrieves all command overrides for a specific group.
	 */
	public async getGroupCommands(
		agentId: string,
		groupJid: string,
	): Promise<GroupCommandRecord[]> {
		const rows = await sql`
			SELECT command_name as "commandName", status, updated_at as "updatedAt"
			FROM public.agent_group_commands
			WHERE agent_id = ${agentId} AND jid = ${groupJid}
		`
		return rows as unknown as GroupCommandRecord[]
	}

	/**
	 * Registers/enables or disables a command inside a specific group with normalized lowercase name.
	 */
	public async setGroupCommandStatus(
		agentId: string,
		groupJid: string,
		commandName: string,
		status: "enabled" | "disabled",
	): Promise<void> {
		const normName = commandName.toLowerCase()
		await sql`
			INSERT INTO public.agent_group_commands (agent_id, jid, command_name, status, updated_at)
			VALUES (${agentId}, ${groupJid}, ${normName}, ${status}, CURRENT_TIMESTAMP)
			ON CONFLICT (agent_id, jid, command_name)
			DO UPDATE SET status = EXCLUDED.status, updated_at = CURRENT_TIMESTAMP;
		`
	}

	/**
	 * Resets/removes specific command override(s) for a group (falls back to default policy).
	 */
	public async resetGroupCommandStatus(
		agentId: string,
		groupJid: string,
		commandName: string | string[],
	): Promise<void> {
		const rawNames = Array.isArray(commandName) ? commandName : [commandName]
		const names = rawNames.map((n) => n.toLowerCase()).filter(Boolean)
		if (names.length === 0) return

		await sql`
			DELETE FROM public.agent_group_commands
			WHERE agent_id = ${agentId} AND jid = ${groupJid} AND command_name IN ${sql(names)}
		`
	}

	/**
	 * Resets all command overrides for a specific group back to defaults.
	 */
	public async resetAllGroupCommands(
		agentId: string,
		groupJid: string,
	): Promise<void> {
		await sql`
			DELETE FROM public.agent_group_commands
			WHERE agent_id = ${agentId} AND jid = ${groupJid}
		`
	}
}

export const commandRepository = CommandRepository.getInstance()
