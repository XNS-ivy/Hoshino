import { agentRepository } from "@repositories/agent.repository"
import { sql } from "@utils/db"
import { logger } from "@utils/logger"

export type MigrationConflictMode = "overwrite" | "merge"
export type MigrationTransferMode = "copy" | "move"

export interface MigrationCategories {
	settings: boolean
	blueArchive: boolean
	chats: boolean
}

export interface MigrationCategoryCounts {
	settings: {
		agentConfig: number
		blueArchiveSettings: number
		owners: number
		blacklists: number
		autodeletes: number
		groupSettings: number
		commandToggles: number
		groupCommands: number
		total: number
	}
	blueArchive: {
		profiles: number
		students: number
		inventory: number
		raidRecords: number
		bonds: number
		total: number
	}
	chats: {
		chats: number
		messages: number
		total: number
	}
	totalRows: number
}

export interface MigrationPreview {
	sourceAgent: {
		agentId: string
		name: string
		status: string
		counts: MigrationCategoryCounts
	}
	targetAgent: {
		agentId: string
		name: string
		status: string
		counts: MigrationCategoryCounts
	}
}

export interface MigrateAgentOptions {
	sourceAgentId: string
	targetAgentId: string
	categories: MigrationCategories
	conflictMode: MigrationConflictMode
	transferMode: MigrationTransferMode
}

export interface MigrateAgentResult {
	sourceAgentId: string
	targetAgentId: string
	conflictMode: MigrationConflictMode
	transferMode: MigrationTransferMode
	deletedSourceAgent: boolean
	durationMs: number
	migratedCounts: Record<string, number>
	totalRowsMigrated: number
}

export class MigrationRepository {
	private static instance: MigrationRepository

	private constructor() {}

	public static getInstance(): MigrationRepository {
		if (!MigrationRepository.instance) {
			MigrationRepository.instance = new MigrationRepository()
		}
		return MigrationRepository.instance
	}

	/**
	 * Counts agent-scoped records across all migratable tables for a given agent ID.
	 */
	public async getAgentDataCounts(
		agentId: string,
	): Promise<MigrationCategoryCounts> {
		await agentRepository.initDatabase()

		const [
			baSettingsRes,
			ownersRes,
			blacklistsRes,
			autodeletesRes,
			groupSettingsRes,
			commandTogglesRes,
			groupCommandsRes,
			profilesRes,
			studentsRes,
			inventoryRes,
			raidRecordsRes,
			bondsRes,
			chatsRes,
			messagesRes,
		] = await Promise.all([
			sql`SELECT COUNT(*)::int AS c FROM public.agent_bluearchive_settings WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.agent_owners WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.agent_blacklists WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.agent_autodeletes WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.agent_group_settings WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.agent_command_toggles WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.agent_group_commands WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.sensei_profiles WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.sensei_students WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.sensei_inventory WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.sensei_raid_records WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.sensei_bonds WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.chats WHERE agent_id = ${agentId}`,
			sql`SELECT COUNT(*)::int AS c FROM public.messages WHERE agent_id = ${agentId}`,
		])

		const blueArchiveSettings = Number(baSettingsRes[0]?.c || 0)
		const owners = Number(ownersRes[0]?.c || 0)
		const blacklists = Number(blacklistsRes[0]?.c || 0)
		const autodeletes = Number(autodeletesRes[0]?.c || 0)
		const groupSettings = Number(groupSettingsRes[0]?.c || 0)
		const commandToggles = Number(commandTogglesRes[0]?.c || 0)
		const groupCommands = Number(groupCommandsRes[0]?.c || 0)

		const profiles = Number(profilesRes[0]?.c || 0)
		const students = Number(studentsRes[0]?.c || 0)
		const inventory = Number(inventoryRes[0]?.c || 0)
		const raidRecords = Number(raidRecordsRes[0]?.c || 0)
		const bonds = Number(bondsRes[0]?.c || 0)

		const chats = Number(chatsRes[0]?.c || 0)
		const messages = Number(messagesRes[0]?.c || 0)

		const settingsTotal =
			1 +
			blueArchiveSettings +
			owners +
			blacklists +
			autodeletes +
			groupSettings +
			commandToggles +
			groupCommands
		const blueArchiveTotal =
			profiles + students + inventory + raidRecords + bonds
		const chatsTotal = chats + messages

		return {
			settings: {
				agentConfig: 1,
				blueArchiveSettings,
				owners,
				blacklists,
				autodeletes,
				groupSettings,
				commandToggles,
				groupCommands,
				total: settingsTotal,
			},
			blueArchive: {
				profiles,
				students,
				inventory,
				raidRecords,
				bonds,
				total: blueArchiveTotal,
			},
			chats: {
				chats,
				messages,
				total: chatsTotal,
			},
			totalRows: settingsTotal + blueArchiveTotal + chatsTotal,
		}
	}

	/**
	 * Generates a side-by-side preview of migratable data counts for source and target agents.
	 */
	public async getMigrationPreview(
		sourceAgentId: string,
		targetAgentId: string,
	): Promise<MigrationPreview> {
		await agentRepository.initDatabase()

		const [sourceAgent, targetAgent] = await Promise.all([
			agentRepository.findAgentById(sourceAgentId),
			agentRepository.findAgentById(targetAgentId),
		])

		if (!sourceAgent) {
			throw new Error(`Source agent '${sourceAgentId}' not found`)
		}
		if (!targetAgent) {
			throw new Error(`Target agent '${targetAgentId}' not found`)
		}

		const [sourceCounts, targetCounts] = await Promise.all([
			this.getAgentDataCounts(sourceAgentId),
			this.getAgentDataCounts(targetAgentId),
		])

		return {
			sourceAgent: {
				agentId: sourceAgent.id,
				name: sourceAgent.name,
				status: sourceAgent.status,
				counts: sourceCounts,
			},
			targetAgent: {
				agentId: targetAgent.id,
				name: targetAgent.name,
				status: targetAgent.status,
				counts: targetCounts,
			},
		}
	}

	/**
	 * Atomically migrates selected agent-scoped PostgreSQL data from sourceAgentId to targetAgentId.
	 * WhatsApp auth credentials (auth.credentials / auth.keys) are intentionally excluded so the
	 * target agent preserves its own active WhatsApp socket session.
	 */
	public async migrateAgentData(
		options: MigrateAgentOptions,
	): Promise<Omit<MigrateAgentResult, "deletedSourceAgent">> {
		await agentRepository.initDatabase()

		const {
			sourceAgentId,
			targetAgentId,
			categories,
			conflictMode,
			transferMode,
		} = options

		if (sourceAgentId === targetAgentId) {
			throw new Error("Source and target agents must be different")
		}
		if (!categories.settings && !categories.blueArchive && !categories.chats) {
			throw new Error("Select at least one data category to migrate")
		}

		const [sourceAgent, targetAgent] = await Promise.all([
			agentRepository.findAgentById(sourceAgentId),
			agentRepository.findAgentById(targetAgentId),
		])
		if (!sourceAgent) {
			throw new Error(`Source agent '${sourceAgentId}' not found`)
		}
		if (!targetAgent) {
			throw new Error(`Target agent '${targetAgentId}' not found`)
		}

		const start = Date.now()
		const migratedCounts: Record<string, number> = {}

		await sql.begin(async (tx) => {
			// ── 1. Settings & Permissions ──
			if (categories.settings) {
				// Copy agent behavior configuration (never touch id, name, phone_number, status)
				const cfgRes = await tx`
					UPDATE public.agents AS dst
					SET
						prefix = src.prefix,
						welcome_message = src.welcome_message,
						goodbye_message = src.goodbye_message,
						auto_read = src.auto_read,
						typing_indicator = src.typing_indicator,
						cooldown_enabled = src.cooldown_enabled,
						cooldown_window_minutes = src.cooldown_window_minutes,
						cooldown_quota = src.cooldown_quota,
						cooldown_warning_threshold = src.cooldown_warning_threshold,
						cooldown_blacklist_threshold = src.cooldown_blacklist_threshold,
						ai_auto_reply_enabled = src.ai_auto_reply_enabled,
						ai_auto_reply_dm_enabled = src.ai_auto_reply_dm_enabled,
						ai_reply_mode = src.ai_reply_mode,
						ai_reaction_sticker_enabled = src.ai_reaction_sticker_enabled,
						ai_split_messages_enabled = src.ai_split_messages_enabled,
						ai_cooldown_seconds = src.ai_cooldown_seconds,
						ai_timezone = src.ai_timezone,
						updated_at = CURRENT_TIMESTAMP
					FROM public.agents AS src
					WHERE src.id = ${sourceAgentId} AND dst.id = ${targetAgentId}
					RETURNING dst.id
				`
				migratedCounts.agent_config = cfgRes.length

				if (conflictMode === "overwrite") {
					await tx`DELETE FROM public.agent_bluearchive_settings WHERE agent_id = ${targetAgentId}`
					// Preserve target's own master owners (its own WhatsApp JID/LID)
					await tx`DELETE FROM public.agent_owners WHERE agent_id = ${targetAgentId} AND role <> 'master'`
					await tx`DELETE FROM public.agent_blacklists WHERE agent_id = ${targetAgentId}`
					await tx`DELETE FROM public.agent_autodeletes WHERE agent_id = ${targetAgentId}`
					await tx`DELETE FROM public.agent_group_settings WHERE agent_id = ${targetAgentId}`
					await tx`DELETE FROM public.agent_command_toggles WHERE agent_id = ${targetAgentId}`
					await tx`DELETE FROM public.agent_group_commands WHERE agent_id = ${targetAgentId}`
				}

				const baSettingsInserted = await tx`
					WITH ins AS (
						INSERT INTO public.agent_bluearchive_settings (
							agent_id, gacha_3star_rate, gacha_2star_rate, gacha_1star_rate,
							gacha_single_cost, gacha_ten_cost, spark_cost,
							daily_pyroxenes, daily_credits, daily_reset_hour,
							daily_raid_tickets, daily_bounty_tickets,
							duel_enabled, duel_min_bet, duel_max_bet, duel_fee_percent,
							raid_tickets_max, bounty_tickets_max,
							raid_credit_multiplier, bounty_drop_multiplier,
							bond_xp_multiplier, relationship_reward_pyroxenes,
							created_at, updated_at
						)
						SELECT
							${targetAgentId}, gacha_3star_rate, gacha_2star_rate, gacha_1star_rate,
							gacha_single_cost, gacha_ten_cost, spark_cost,
							daily_pyroxenes, daily_credits, daily_reset_hour,
							daily_raid_tickets, daily_bounty_tickets,
							duel_enabled, duel_min_bet, duel_max_bet, duel_fee_percent,
							raid_tickets_max, bounty_tickets_max,
							raid_credit_multiplier, bounty_drop_multiplier,
							bond_xp_multiplier, relationship_reward_pyroxenes,
							created_at, CURRENT_TIMESTAMP
						FROM public.agent_bluearchive_settings
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.agent_bluearchive_settings = Number(
					baSettingsInserted[0]?.c || 0,
				)

				const ownersInserted = await tx`
					WITH ins AS (
						INSERT INTO public.agent_owners (agent_id, user_jid, role, created_at)
						SELECT ${targetAgentId}, user_jid, role, created_at
						FROM public.agent_owners
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, user_jid) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.agent_owners = Number(ownersInserted[0]?.c || 0)

				const blacklistsInserted = await tx`
					WITH ins AS (
						INSERT INTO public.agent_blacklists (agent_id, user_jid, reason, created_at)
						SELECT ${targetAgentId}, user_jid, reason, created_at
						FROM public.agent_blacklists
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, user_jid) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.agent_blacklists = Number(blacklistsInserted[0]?.c || 0)

				const autodeletesInserted = await tx`
					WITH ins AS (
						INSERT INTO public.agent_autodeletes (agent_id, jid, user_jid, created_at)
						SELECT ${targetAgentId}, jid, user_jid, created_at
						FROM public.agent_autodeletes
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, jid, user_jid) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.agent_autodeletes = Number(
					autodeletesInserted[0]?.c || 0,
				)

				const groupSettingsInserted = await tx`
					WITH ins AS (
						INSERT INTO public.agent_group_settings (
							agent_id, jid, bot_enabled, welcome_enabled, goodbye_enabled,
							anti_link_enabled, anti_delete_enabled, anti_viewonce_enabled,
							custom_prefix, cooldown_enabled, cooldown_window_minutes,
							cooldown_quota, ai_auto_reply_enabled, ai_reply_mode,
							ai_disabled_cmd_snapshot, updated_at
						)
						SELECT
							${targetAgentId}, jid, bot_enabled, welcome_enabled, goodbye_enabled,
							anti_link_enabled, anti_delete_enabled, anti_viewonce_enabled,
							custom_prefix, cooldown_enabled, cooldown_window_minutes,
							cooldown_quota, ai_auto_reply_enabled, ai_reply_mode,
							ai_disabled_cmd_snapshot, updated_at
						FROM public.agent_group_settings
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, jid) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.agent_group_settings = Number(
					groupSettingsInserted[0]?.c || 0,
				)

				const commandTogglesInserted = await tx`
					WITH ins AS (
						INSERT INTO public.agent_command_toggles (agent_id, command_name, status, updated_at)
						SELECT ${targetAgentId}, command_name, status, updated_at
						FROM public.agent_command_toggles
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, command_name) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.agent_command_toggles = Number(
					commandTogglesInserted[0]?.c || 0,
				)

				const groupCommandsInserted = await tx`
					WITH ins AS (
						INSERT INTO public.agent_group_commands (agent_id, jid, command_name, status, updated_at)
						SELECT ${targetAgentId}, jid, command_name, status, updated_at
						FROM public.agent_group_commands
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, jid, command_name) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.agent_group_commands = Number(
					groupCommandsInserted[0]?.c || 0,
				)

				if (transferMode === "move") {
					await tx`DELETE FROM public.agent_bluearchive_settings WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.agent_owners WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.agent_blacklists WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.agent_autodeletes WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.agent_group_settings WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.agent_command_toggles WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.agent_group_commands WHERE agent_id = ${sourceAgentId}`
				}
			}

			// ── 2. Blue Archive / Sensei Game Data ──
			if (categories.blueArchive) {
				if (conflictMode === "overwrite") {
					await tx`DELETE FROM public.sensei_profiles WHERE agent_id = ${targetAgentId}`
					await tx`DELETE FROM public.sensei_students WHERE agent_id = ${targetAgentId}`
					await tx`DELETE FROM public.sensei_inventory WHERE agent_id = ${targetAgentId}`
					await tx`DELETE FROM public.sensei_raid_records WHERE agent_id = ${targetAgentId}`
					await tx`DELETE FROM public.sensei_bonds WHERE agent_id = ${targetAgentId}`
				}

				const profilesInserted = await tx`
					WITH ins AS (
						INSERT INTO public.sensei_profiles (
							agent_id, user_jid, pyroxenes, credits, spark_points, total_pulls,
							last_daily, raid_tickets, bounty_tickets, last_ticket_reset,
							pvp_wins, pvp_losses, squad_strikers, squad_specials,
							created_at, updated_at
						)
						SELECT
							${targetAgentId}, user_jid, pyroxenes, credits, spark_points, total_pulls,
							last_daily, raid_tickets, bounty_tickets, last_ticket_reset,
							pvp_wins, pvp_losses, squad_strikers, squad_specials,
							created_at, updated_at
						FROM public.sensei_profiles
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, user_jid) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.sensei_profiles = Number(profilesInserted[0]?.c || 0)

				const studentsInserted = await tx`
					WITH ins AS (
						INSERT INTO public.sensei_students (
							agent_id, user_jid, student_id, student_name, star_grade, count,
							level, exp, ex_skill_level, normal_skill_level,
							passive_skill_level, sub_skill_level,
							equip_slot1_tier, equip_slot2_tier, equip_slot3_tier,
							weapon_star, first_obtained_at
						)
						SELECT
							${targetAgentId}, user_jid, student_id, student_name, star_grade, count,
							level, exp, ex_skill_level, normal_skill_level,
							passive_skill_level, sub_skill_level,
							equip_slot1_tier, equip_slot2_tier, equip_slot3_tier,
							weapon_star, first_obtained_at
						FROM public.sensei_students
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, user_jid, student_id) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.sensei_students = Number(studentsInserted[0]?.c || 0)

				const inventoryInserted = await tx`
					WITH ins AS (
						INSERT INTO public.sensei_inventory (
							agent_id, user_jid, item_id, item_name, category, rarity, count, updated_at
						)
						SELECT
							${targetAgentId}, user_jid, item_id, item_name, category, rarity, count, updated_at
						FROM public.sensei_inventory
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, user_jid, item_id) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.sensei_inventory = Number(inventoryInserted[0]?.c || 0)

				const raidsInserted = await tx`
					WITH ins AS (
						INSERT INTO public.sensei_raid_records (
							agent_id, user_jid, boss_id, boss_name, difficulty,
							best_score, total_damage, clears, updated_at
						)
						SELECT
							${targetAgentId}, user_jid, boss_id, boss_name, difficulty,
							best_score, total_damage, clears, updated_at
						FROM public.sensei_raid_records
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, user_jid, boss_id, difficulty) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.sensei_raid_records = Number(raidsInserted[0]?.c || 0)

				const bondsInserted = await tx`
					WITH ins AS (
						INSERT INTO public.sensei_bonds (
							agent_id, user_jid, student_id, student_name,
							bond_level, bond_exp, total_talks, last_talk,
							created_at, updated_at
						)
						SELECT
							${targetAgentId}, user_jid, student_id, student_name,
							bond_level, bond_exp, total_talks, last_talk,
							created_at, updated_at
						FROM public.sensei_bonds
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, user_jid, student_id) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.sensei_bonds = Number(bondsInserted[0]?.c || 0)

				if (transferMode === "move") {
					await tx`DELETE FROM public.sensei_profiles WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.sensei_students WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.sensei_inventory WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.sensei_raid_records WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.sensei_bonds WHERE agent_id = ${sourceAgentId}`
				}
			}

			// ── 3. Chats & Messages History ──
			if (categories.chats) {
				if (conflictMode === "overwrite") {
					await tx`DELETE FROM public.messages WHERE agent_id = ${targetAgentId}`
					await tx`DELETE FROM public.chats WHERE agent_id = ${targetAgentId}`
				}

				const chatsInserted = await tx`
					WITH ins AS (
						INSERT INTO public.chats (
							agent_id, jid, name, unread_count, last_message_at, created_at, updated_at
						)
						SELECT
							${targetAgentId}, jid, name, unread_count, last_message_at, created_at, updated_at
						FROM public.chats
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, jid) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.chats = Number(chatsInserted[0]?.c || 0)

				const messagesInserted = await tx`
					WITH ins AS (
						INSERT INTO public.messages (
							id, agent_id, jid, from_me, sender, push_name,
							message_type, content, status, timestamp
						)
						SELECT
							id, ${targetAgentId}, jid, from_me, sender, push_name,
							message_type, content, status, timestamp
						FROM public.messages
						WHERE agent_id = ${sourceAgentId}
						ON CONFLICT (agent_id, id) DO NOTHING
						RETURNING 1
					)
					SELECT COUNT(*)::int AS c FROM ins
				`
				migratedCounts.messages = Number(messagesInserted[0]?.c || 0)

				if (transferMode === "move") {
					await tx`DELETE FROM public.messages WHERE agent_id = ${sourceAgentId}`
					await tx`DELETE FROM public.chats WHERE agent_id = ${sourceAgentId}`
				}
			}
		})

		const totalRowsMigrated = Object.values(migratedCounts).reduce(
			(sum, n) => sum + n,
			0,
		)
		const durationMs = Date.now() - start

		logger.system(
			"/repositories/migration.repository.ts",
			`Migrated ${totalRowsMigrated} record(s) from [${sourceAgentId}] -> [${targetAgentId}] (mode=${transferMode}, conflict=${conflictMode}) in ${durationMs}ms`,
		)

		return {
			sourceAgentId,
			targetAgentId,
			conflictMode,
			transferMode,
			durationMs,
			migratedCounts,
			totalRowsMigrated,
		}
	}
}

export const migrationRepository = MigrationRepository.getInstance()
