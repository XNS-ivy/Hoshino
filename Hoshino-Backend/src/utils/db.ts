import { isAndroidContainerMode } from "@utils/androidShim"
import { createConfiguredSqlClient } from "@utils/dbAdapter"
import type { SQL as BunSqlType } from "bun"

const host = process.env.POSTGRES_HOST || "localhost"
const port = process.env.POSTGRES_PORT || "5432"
const db = process.env.POSTGRES_DB || "hoshino"
const user = process.env.POSTGRES_SQL_USERNAME || "hoshino"
const password = process.env.POSTGRES_SQL_PASSWORD || "12345678"

const configuredClient = createConfiguredSqlClient(
	`postgres://${user}:${password}@${host}:${port}/${db}`,
)

export const sql: BunSqlType = configuredClient as unknown as BunSqlType

/**
 * Gracefully flushes and closes the active SQL engine (critical for PGlite WAL durability on Android stop/OTA swap).
 */
export async function closeDatabase(): Promise<void> {
	await configuredClient.close()
}

/**
 * Initializes the `auth` schema and required tables for Baileys multi-instance authentication and command management.
 */
export async function initAuthDatabase(): Promise<void> {
	try {
		// 1. Create schema 'auth' if it doesn't exist
		await sql`CREATE SCHEMA IF NOT EXISTS auth;`

		// 2. Create credentials table
		await sql`
			CREATE TABLE IF NOT EXISTS auth.credentials (
				agent_id VARCHAR(255) PRIMARY KEY,
				creds JSONB NOT NULL,
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
			);
		`

		// 3. Create signal keys table
		await sql`
			CREATE TABLE IF NOT EXISTS auth.keys (
				agent_id VARCHAR(255) NOT NULL,
				key_id VARCHAR(255) NOT NULL,
				value JSONB NOT NULL,
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, key_id)
			);
		`

		// 4. Create index for fast key queries per agent
		await sql`CREATE INDEX IF NOT EXISTS idx_auth_keys_agent_id ON auth.keys(agent_id);`

		// 4b. Create auth.runtime_metadata table (e.g. last-known-good WA Web version)
		await sql`
			CREATE TABLE IF NOT EXISTS auth.runtime_metadata (
				key VARCHAR(100) PRIMARY KEY,
				value JSONB NOT NULL,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
			);
		`

		// 5. Create public.agents metadata table
		await sql`
			CREATE TABLE IF NOT EXISTS public.agents (
				id VARCHAR(255) PRIMARY KEY,
				name VARCHAR(255) NOT NULL,
				phone_number VARCHAR(50),
				status VARCHAR(50) DEFAULT 'disconnected',
				prefix VARCHAR(10) DEFAULT '.',
				welcome_message TEXT,
				goodbye_message TEXT,
				auto_read BOOLEAN DEFAULT false,
				typing_indicator BOOLEAN DEFAULT true,
				interactive_buttons_enabled BOOLEAN DEFAULT true,
				panel_update_mode VARCHAR(16) DEFAULT 'hybrid',
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
			);
		`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS prefix VARCHAR(10) DEFAULT '.';`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS welcome_message TEXT;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS goodbye_message TEXT;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS auto_read BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS typing_indicator BOOLEAN DEFAULT true;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS interactive_buttons_enabled BOOLEAN DEFAULT true;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS panel_update_mode VARCHAR(16) DEFAULT 'hybrid';`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS cooldown_enabled BOOLEAN DEFAULT true;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS cooldown_window_minutes INT DEFAULT 5;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS cooldown_quota INT DEFAULT 3;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS cooldown_warning_threshold INT DEFAULT 5;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS cooldown_blacklist_threshold INT DEFAULT 5;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS anti_call_enabled BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS anti_call_auto_blacklist BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS auto_read_status BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS auto_react_status_emoji VARCHAR(16);`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS ai_auto_reply_enabled BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS ai_auto_reply_dm_enabled BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS ai_reply_mode VARCHAR(16) DEFAULT 'concise';`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS ai_reaction_sticker_enabled BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS ai_split_messages_enabled BOOLEAN DEFAULT true;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS ai_cooldown_seconds INT DEFAULT 4;`
		await sql`ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS ai_timezone VARCHAR(64) DEFAULT 'Asia/Jakarta';`

		// 6. Create public.chats table
		await sql`
			CREATE TABLE IF NOT EXISTS public.chats (
				agent_id VARCHAR(255) NOT NULL,
				jid VARCHAR(255) NOT NULL,
				name VARCHAR(255),
				unread_count INT DEFAULT 0,
				is_archived BOOLEAN DEFAULT false,
				is_pinned BOOLEAN DEFAULT false,
				pinned_at TIMESTAMPTZ,
				mute_until BIGINT,
				last_message_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, jid)
			);
		`
		await sql`ALTER TABLE public.chats ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.chats ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.chats ADD COLUMN IF NOT EXISTS pinned_at TIMESTAMPTZ;`
		await sql`ALTER TABLE public.chats ADD COLUMN IF NOT EXISTS mute_until BIGINT;`

		// 7. Create public.messages table
		await sql`
			CREATE TABLE IF NOT EXISTS public.messages (
				id VARCHAR(255) NOT NULL,
				agent_id VARCHAR(255) NOT NULL,
				jid VARCHAR(255) NOT NULL,
				from_me BOOLEAN DEFAULT false,
				sender VARCHAR(255),
				push_name VARCHAR(255),
				message_type VARCHAR(50) NOT NULL,
				content JSONB NOT NULL,
				status VARCHAR(50) DEFAULT 'received',
				timestamp TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, id)
			);
		`

		// 8. Create index for fast message querying per chat
		await sql`CREATE INDEX IF NOT EXISTS idx_messages_agent_jid ON public.messages(agent_id, jid, timestamp DESC);`

		// 9. Create public.agent_owners table
		await sql`
			CREATE TABLE IF NOT EXISTS public.agent_owners (
				agent_id VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				role VARCHAR(50) DEFAULT 'owner',
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, user_jid)
			);
		`

		// 10. Create public.agent_blacklists table
		await sql`
			CREATE TABLE IF NOT EXISTS public.agent_blacklists (
				agent_id VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				reason TEXT,
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, user_jid)
			);
		`

		// 11. Create public.agent_autodeletes table (scoped per group or global '*')
		await sql`
			CREATE TABLE IF NOT EXISTS public.agent_autodeletes (
				agent_id VARCHAR(255) NOT NULL,
				jid VARCHAR(255) NOT NULL DEFAULT '*',
				user_jid VARCHAR(255) NOT NULL,
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, jid, user_jid)
			);
		`

		// 11b. Ensure jid column and composite PK exist on public.agent_autodeletes
		await sql`
			DO $$
			BEGIN
				IF NOT EXISTS (
					SELECT 1 FROM information_schema.columns 
					WHERE table_schema = 'public' AND table_name = 'agent_autodeletes' AND column_name = 'jid'
				) THEN
					ALTER TABLE public.agent_autodeletes ADD COLUMN jid VARCHAR(255) NOT NULL DEFAULT '*';
					ALTER TABLE public.agent_autodeletes DROP CONSTRAINT IF EXISTS agent_autodeletes_pkey;
					ALTER TABLE public.agent_autodeletes ADD PRIMARY KEY (agent_id, jid, user_jid);
				END IF;
			END $$;
		`

		// 12. Create public.agent_group_settings table
		await sql`
			CREATE TABLE IF NOT EXISTS public.agent_group_settings (
				agent_id VARCHAR(255) NOT NULL,
				jid VARCHAR(255) NOT NULL,
				bot_enabled BOOLEAN DEFAULT true,
				welcome_enabled BOOLEAN DEFAULT false,
				goodbye_enabled BOOLEAN DEFAULT false,
				anti_link_enabled BOOLEAN DEFAULT false,
				anti_delete_enabled BOOLEAN DEFAULT false,
				anti_viewonce_enabled BOOLEAN DEFAULT false,
				custom_prefix VARCHAR(10),
				cooldown_enabled BOOLEAN DEFAULT true,
				cooldown_window_minutes INT,
				cooldown_quota INT,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, jid)
			);
		`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS cooldown_enabled BOOLEAN DEFAULT true;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS cooldown_window_minutes INT;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS cooldown_quota INT;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS anti_link_enabled BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS anti_delete_enabled BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS anti_viewonce_enabled BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS anti_toxic_enabled BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS toxic_words TEXT[] DEFAULT '{}';`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS welcome_template TEXT;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS goodbye_template TEXT;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS ai_auto_reply_enabled BOOLEAN DEFAULT false;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS ai_reply_mode VARCHAR(16);`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS ai_disabled_cmd_snapshot JSONB;`
		await sql`ALTER TABLE public.agent_group_settings ADD COLUMN IF NOT EXISTS birthday_announce_enabled BOOLEAN DEFAULT false;`

		// 13. Create public.agent_command_toggles table
		await sql`
			CREATE TABLE IF NOT EXISTS public.agent_command_toggles (
				agent_id VARCHAR(255) NOT NULL,
				command_name VARCHAR(100) NOT NULL,
				status VARCHAR(50) DEFAULT 'enabled',
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, command_name)
			);
		`

		// 14. Create public.agent_group_commands table
		await sql`
			CREATE TABLE IF NOT EXISTS public.agent_group_commands (
				agent_id VARCHAR(255) NOT NULL,
				jid VARCHAR(255) NOT NULL,
				command_name VARCHAR(100) NOT NULL,
				status VARCHAR(50) DEFAULT 'enabled',
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, jid, command_name)
			);
		`

		// 15. Create public.sensei_profiles table (Gacha, Credits, Squad & PvP Economy)
		await sql`
			CREATE TABLE IF NOT EXISTS public.sensei_profiles (
				agent_id VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				pyroxenes INT DEFAULT 1200,
				credits BIGINT DEFAULT 500000,
				spark_points INT DEFAULT 0,
				total_pulls INT DEFAULT 0,
				last_daily TIMESTAMPTZ,
				raid_tickets INT DEFAULT 3,
				bounty_tickets INT DEFAULT 3,
				last_ticket_reset TIMESTAMPTZ,
				pvp_wins INT DEFAULT 0,
				pvp_losses INT DEFAULT 0,
				squad_strikers INT[] DEFAULT '{}',
				squad_specials INT[] DEFAULT '{}',
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, user_jid)
			);
		`
		await sql`ALTER TABLE public.sensei_profiles ADD COLUMN IF NOT EXISTS credits BIGINT DEFAULT 500000;`
		await sql`ALTER TABLE public.sensei_profiles ADD COLUMN IF NOT EXISTS raid_tickets INT DEFAULT 3;`
		await sql`ALTER TABLE public.sensei_profiles ADD COLUMN IF NOT EXISTS bounty_tickets INT DEFAULT 3;`
		await sql`ALTER TABLE public.sensei_profiles ADD COLUMN IF NOT EXISTS last_ticket_reset TIMESTAMPTZ;`
		await sql`ALTER TABLE public.sensei_profiles ADD COLUMN IF NOT EXISTS pvp_wins INT DEFAULT 0;`
		await sql`ALTER TABLE public.sensei_profiles ADD COLUMN IF NOT EXISTS pvp_losses INT DEFAULT 0;`
		await sql`ALTER TABLE public.sensei_profiles ADD COLUMN IF NOT EXISTS squad_strikers INT[] DEFAULT '{}';`
		await sql`ALTER TABLE public.sensei_profiles ADD COLUMN IF NOT EXISTS squad_specials INT[] DEFAULT '{}';`

		// 16. Create public.sensei_students table (Sensei Student Collection & Progression)
		await sql`
			CREATE TABLE IF NOT EXISTS public.sensei_students (
				agent_id VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				student_id INT NOT NULL,
				student_name VARCHAR(255) NOT NULL,
				star_grade INT NOT NULL,
				count INT DEFAULT 1,
				level INT DEFAULT 1,
				exp INT DEFAULT 0,
				ex_skill_level INT DEFAULT 1,
				normal_skill_level INT DEFAULT 1,
				passive_skill_level INT DEFAULT 1,
				sub_skill_level INT DEFAULT 1,
				equip_slot1_tier INT DEFAULT 1,
				equip_slot2_tier INT DEFAULT 1,
				equip_slot3_tier INT DEFAULT 1,
				weapon_star INT DEFAULT 0,
				first_obtained_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, user_jid, student_id)
			);
		`
		await sql`ALTER TABLE public.sensei_students ADD COLUMN IF NOT EXISTS level INT DEFAULT 1;`
		await sql`ALTER TABLE public.sensei_students ADD COLUMN IF NOT EXISTS exp INT DEFAULT 0;`
		await sql`ALTER TABLE public.sensei_students ADD COLUMN IF NOT EXISTS ex_skill_level INT DEFAULT 1;`
		await sql`ALTER TABLE public.sensei_students ADD COLUMN IF NOT EXISTS normal_skill_level INT DEFAULT 1;`
		await sql`ALTER TABLE public.sensei_students ADD COLUMN IF NOT EXISTS passive_skill_level INT DEFAULT 1;`
		await sql`ALTER TABLE public.sensei_students ADD COLUMN IF NOT EXISTS sub_skill_level INT DEFAULT 1;`
		await sql`ALTER TABLE public.sensei_students ADD COLUMN IF NOT EXISTS equip_slot1_tier INT DEFAULT 1;`
		await sql`ALTER TABLE public.sensei_students ADD COLUMN IF NOT EXISTS equip_slot2_tier INT DEFAULT 1;`
		await sql`ALTER TABLE public.sensei_students ADD COLUMN IF NOT EXISTS equip_slot3_tier INT DEFAULT 1;`
		await sql`ALTER TABLE public.sensei_students ADD COLUMN IF NOT EXISTS weapon_star INT DEFAULT 0;`

		// 16b. Create public.sensei_inventory table (SchaleDB Upgrade Materials & Blueprints)
		await sql`
			CREATE TABLE IF NOT EXISTS public.sensei_inventory (
				agent_id VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				item_id INT NOT NULL,
				item_name VARCHAR(255) NOT NULL,
				category VARCHAR(100) NOT NULL DEFAULT 'Material',
				rarity VARCHAR(20) DEFAULT 'N',
				count INT DEFAULT 0,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, user_jid, item_id)
			);
		`

		// 16c. Create public.sensei_raid_records table (Total Assault & Weekly Boss Progress)
		await sql`
			CREATE TABLE IF NOT EXISTS public.sensei_raid_records (
				agent_id VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				boss_id INT NOT NULL,
				boss_name VARCHAR(255) NOT NULL,
				difficulty VARCHAR(50) NOT NULL,
				best_score BIGINT DEFAULT 0,
				total_damage BIGINT DEFAULT 0,
				clears INT DEFAULT 0,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, user_jid, boss_id, difficulty)
			);
		`

		// 17. Create public.sensei_bonds table (MomoTalk & Affection System)
		await sql`
			CREATE TABLE IF NOT EXISTS public.sensei_bonds (
				agent_id VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				student_id INT NOT NULL,
				student_name VARCHAR(255) NOT NULL,
				bond_level INT DEFAULT 1,
				bond_exp INT DEFAULT 0,
				total_talks INT DEFAULT 0,
				last_talk TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, user_jid, student_id)
			);
		`

		// 18. Create public.database_settings table (Storage & Retention Management)
		await sql`
			CREATE TABLE IF NOT EXISTS public.database_settings (
				id VARCHAR(50) PRIMARY KEY DEFAULT 'default',
				auto_prune_enabled BOOLEAN DEFAULT true,
				retention_days INT DEFAULT 7,
				max_messages_per_chat INT DEFAULT 500,
				clean_media_bloat BOOLEAN DEFAULT true,
				last_pruned_at TIMESTAMPTZ,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
			);
		`
		await sql`
			INSERT INTO public.database_settings (id, auto_prune_enabled, retention_days, max_messages_per_chat, clean_media_bloat)
			VALUES ('default', true, 7, 500, true)
			ON CONFLICT (id) DO NOTHING;
		`

		// 19. Create public.agent_bluearchive_settings table (Blue Archive Economy & Rules)
		await sql`
			CREATE TABLE IF NOT EXISTS public.agent_bluearchive_settings (
				agent_id VARCHAR(255) PRIMARY KEY,
				gacha_3star_rate NUMERIC(5,2) DEFAULT 3.00,
				gacha_2star_rate NUMERIC(5,2) DEFAULT 18.50,
				gacha_1star_rate NUMERIC(5,2) DEFAULT 78.50,
				gacha_single_cost INT DEFAULT 120,
				gacha_ten_cost INT DEFAULT 1200,
				spark_cost INT DEFAULT 200,
				daily_pyroxenes INT DEFAULT 1200,
				daily_credits INT DEFAULT 250000,
				daily_reset_hour INT DEFAULT 6,
				daily_raid_tickets INT DEFAULT 3,
				daily_bounty_tickets INT DEFAULT 3,
				duel_enabled BOOLEAN DEFAULT true,
				duel_min_bet INT DEFAULT 10,
				duel_max_bet INT DEFAULT 5000000,
				duel_fee_percent NUMERIC(4,2) DEFAULT 0.00,
				raid_tickets_max INT DEFAULT 3,
				bounty_tickets_max INT DEFAULT 3,
				raid_credit_multiplier NUMERIC(4,2) DEFAULT 1.00,
				bounty_drop_multiplier NUMERIC(4,2) DEFAULT 1.00,
				bond_xp_multiplier NUMERIC(4,2) DEFAULT 1.00,
				relationship_reward_pyroxenes INT DEFAULT 20,
				birthday_reward_pyroxenes INT DEFAULT 600,
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
			);
		`
		await sql`ALTER TABLE public.agent_bluearchive_settings ADD COLUMN IF NOT EXISTS birthday_reward_pyroxenes INT DEFAULT 600;`

		// 20. Create Crashlytics tables (self-hosted crash grouping & telemetry)
		await sql`
			CREATE TABLE IF NOT EXISTS public.crash_issues (
				id SERIAL PRIMARY KEY,
				fingerprint VARCHAR(64) UNIQUE NOT NULL,
				platform VARCHAR(20) NOT NULL DEFAULT 'backend',
				severity VARCHAR(20) NOT NULL DEFAULT 'error',
				status VARCHAR(20) NOT NULL DEFAULT 'open',
				error_name VARCHAR(255) NOT NULL,
				message TEXT NOT NULL,
				source VARCHAR(255) NOT NULL,
				agent_id VARCHAR(255),
				occurrence_count INT NOT NULL DEFAULT 1,
				first_seen_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				last_seen_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				resolved_at TIMESTAMPTZ,
				sample_stack TEXT,
				sample_metadata JSONB DEFAULT '{}'::jsonb
			);
		`
		await sql`CREATE INDEX IF NOT EXISTS idx_crash_issues_status_last_seen ON public.crash_issues(status, last_seen_at DESC);`

		await sql`
			CREATE TABLE IF NOT EXISTS public.crash_events (
				id SERIAL PRIMARY KEY,
				issue_id INT NOT NULL REFERENCES public.crash_issues(id) ON DELETE CASCADE,
				platform VARCHAR(20) NOT NULL DEFAULT 'backend',
				severity VARCHAR(20) NOT NULL DEFAULT 'error',
				error_name VARCHAR(255) NOT NULL,
				message TEXT NOT NULL,
				stack TEXT,
				source VARCHAR(255) NOT NULL,
				agent_id VARCHAR(255),
				metadata JSONB DEFAULT '{}'::jsonb,
				breadcrumbs JSONB DEFAULT '[]'::jsonb,
				occurred_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
			);
		`
		await sql`CREATE INDEX IF NOT EXISTS idx_crash_events_issue_occurred ON public.crash_events(issue_id, occurred_at DESC);`
		await sql`CREATE INDEX IF NOT EXISTS idx_crash_events_occurred_at ON public.crash_events(occurred_at DESC);`

		// 21. Create Self-Hosted Analytics tables (Firebase Analytics alternative)
		await sql`
			CREATE TABLE IF NOT EXISTS public.analytics_apps (
				app_id VARCHAR(100) PRIMARY KEY,
				name VARCHAR(255) NOT NULL,
				platform VARCHAR(30) NOT NULL DEFAULT 'external',
				api_key VARCHAR(128) UNIQUE NOT NULL,
				is_active BOOLEAN NOT NULL DEFAULT true,
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
			);
		`
		await sql`
			INSERT INTO public.analytics_apps (app_id, name, platform, api_key, is_active)
			VALUES ('hoshino-internal', 'Hoshino Platform (Internal)', 'internal', 'hsh_internal_default', true)
			ON CONFLICT (app_id) DO NOTHING;
		`

		await sql`
			CREATE TABLE IF NOT EXISTS public.analytics_events (
				id BIGSERIAL PRIMARY KEY,
				app_id VARCHAR(100) NOT NULL DEFAULT 'hoshino-internal',
				event_name VARCHAR(120) NOT NULL,
				category VARCHAR(50) NOT NULL DEFAULT 'custom',
				platform VARCHAR(30) NOT NULL DEFAULT 'backend',
				agent_id VARCHAR(255),
				user_id VARCHAR(255),
				session_id VARCHAR(120),
				chat_jid VARCHAR(255),
				duration_ms DOUBLE PRECISION,
				value DOUBLE PRECISION,
				params JSONB NOT NULL DEFAULT '{}'::jsonb,
				device_info JSONB NOT NULL DEFAULT '{}'::jsonb,
				occurred_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
			);
		`
		await sql`CREATE INDEX IF NOT EXISTS idx_analytics_events_occurred_at ON public.analytics_events(occurred_at DESC);`
		await sql`CREATE INDEX IF NOT EXISTS idx_analytics_events_app_time ON public.analytics_events(app_id, occurred_at DESC);`
		await sql`CREATE INDEX IF NOT EXISTS idx_analytics_events_name_time ON public.analytics_events(event_name, occurred_at DESC);`
		await sql`CREATE INDEX IF NOT EXISTS idx_analytics_events_agent_time ON public.analytics_events(agent_id, occurred_at DESC);`
		await sql`CREATE INDEX IF NOT EXISTS idx_analytics_events_platform_time ON public.analytics_events(platform, occurred_at DESC);`
		await sql`CREATE INDEX IF NOT EXISTS idx_analytics_events_user_time ON public.analytics_events(user_id, occurred_at DESC);`
		await sql`CREATE INDEX IF NOT EXISTS idx_analytics_events_category_time ON public.analytics_events(category, occurred_at DESC);`

		await sql`
			CREATE TABLE IF NOT EXISTS public.analytics_users (
				app_id VARCHAR(100) NOT NULL DEFAULT 'hoshino-internal',
				platform VARCHAR(30) NOT NULL,
				user_id VARCHAR(255) NOT NULL,
				display_name VARCHAR(255),
				last_agent_id VARCHAR(255),
				first_seen_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
				last_seen_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
				total_events BIGINT NOT NULL DEFAULT 1,
				total_sessions INT NOT NULL DEFAULT 1,
				user_properties JSONB NOT NULL DEFAULT '{}'::jsonb,
				PRIMARY KEY (app_id, platform, user_id)
			);
		`
		await sql`CREATE INDEX IF NOT EXISTS idx_analytics_users_last_seen ON public.analytics_users(last_seen_at DESC);`
		await sql`CREATE INDEX IF NOT EXISTS idx_analytics_users_first_seen ON public.analytics_users(first_seen_at DESC);`

		// 21b. Extend database_settings with analytics retention columns
		await sql`ALTER TABLE public.database_settings ADD COLUMN IF NOT EXISTS auto_prune_analytics_enabled BOOLEAN DEFAULT true;`
		await sql`ALTER TABLE public.database_settings ADD COLUMN IF NOT EXISTS analytics_retention_days INT DEFAULT 30;`

		// 22. Create public.interactive_messages table (Persistent Poll & Event state + messageSecret)
		await sql`
			CREATE TABLE IF NOT EXISTS public.interactive_messages (
				agent_id VARCHAR(255) NOT NULL,
				jid VARCHAR(255) NOT NULL,
				message_id VARCHAR(255) NOT NULL,
				kind VARCHAR(20) NOT NULL,
				creator_jid VARCHAR(255) NOT NULL,
				title TEXT,
				message_json JSONB NOT NULL,
				updates_json JSONB NOT NULL DEFAULT '[]'::jsonb,
				created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, jid, message_id)
			);
		`
		await sql`CREATE INDEX IF NOT EXISTS idx_interactive_messages_lookup ON public.interactive_messages(agent_id, jid, kind, created_at DESC);`

		// 23. Create public.agent_reminders table (Persistent scheduled WhatsApp reminders)
		await sql`
			CREATE TABLE IF NOT EXISTS public.agent_reminders (
				id SERIAL PRIMARY KEY,
				agent_id VARCHAR(255) NOT NULL,
				chat_jid VARCHAR(255) NOT NULL,
				creator_jid VARCHAR(255) NOT NULL,
				message TEXT NOT NULL,
				remind_at TIMESTAMPTZ NOT NULL,
				status VARCHAR(20) NOT NULL DEFAULT 'pending',
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				sent_at TIMESTAMPTZ
			);
		`
		await sql`CREATE INDEX IF NOT EXISTS idx_agent_reminders_due ON public.agent_reminders(status, remind_at);`
		await sql`CREATE INDEX IF NOT EXISTS idx_agent_reminders_agent_chat ON public.agent_reminders(agent_id, chat_jid, status);`

		// 24. Create public.agent_afk table (Persistent per-agent AFK status across user identities)
		await sql`
			CREATE TABLE IF NOT EXISTS public.agent_afk (
				agent_id VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				reason TEXT,
				since TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, user_jid)
			);
		`

		// 25. Create public.agent_group_notes table (Per-group persistent FAQ / notes store)
		await sql`
			CREATE TABLE IF NOT EXISTS public.agent_group_notes (
				agent_id VARCHAR(255) NOT NULL,
				jid VARCHAR(255) NOT NULL,
				note_key VARCHAR(80) NOT NULL,
				content TEXT NOT NULL,
				updated_by VARCHAR(255),
				created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, jid, note_key)
			);
		`

		// 26. Create public.group_warnings table (Per-group moderation warning strikes)
		await sql`
			CREATE TABLE IF NOT EXISTS public.group_warnings (
				agent_id VARCHAR(255) NOT NULL,
				group_jid VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				warn_count INT NOT NULL DEFAULT 1,
				reasons JSONB NOT NULL DEFAULT '[]'::jsonb,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, group_jid, user_jid)
			);
		`
		await sql`CREATE INDEX IF NOT EXISTS idx_group_warnings_lookup ON public.group_warnings(agent_id, group_jid, warn_count DESC);`

		// 27. Create public.sensei_quiz_daily table (Daily 3x/day Blue Archive quiz limit)
		await sql`
			CREATE TABLE IF NOT EXISTS public.sensei_quiz_daily (
				agent_id VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				day_key VARCHAR(10) NOT NULL,
				plays_used INT NOT NULL DEFAULT 0,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, user_jid, day_key)
			);
		`

		// 28. Create public.student_birthday_announcements table (Prevents duplicate slot broadcasts across restarts)
		await sql`
			CREATE TABLE IF NOT EXISTS public.student_birthday_announcements (
				agent_id VARCHAR(255) NOT NULL,
				group_jid VARCHAR(255) NOT NULL,
				day_key VARCHAR(10) NOT NULL,
				slot_hour INT NOT NULL,
				character_keys TEXT[] NOT NULL DEFAULT '{}',
				message_id VARCHAR(255),
				sent_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, group_jid, day_key, slot_hour)
			);
		`

		// 29. Create public.student_birthday_claims table (Atomic 1x/day claim per user per birthday student across all slots/groups)
		await sql`
			CREATE TABLE IF NOT EXISTS public.student_birthday_claims (
				agent_id VARCHAR(255) NOT NULL,
				user_jid VARCHAR(255) NOT NULL,
				character_key VARCHAR(128) NOT NULL,
				day_key VARCHAR(10) NOT NULL,
				group_jid VARCHAR(255),
				matched_student_id INT,
				reward_pyroxenes INT NOT NULL,
				claim_source VARCHAR(16) NOT NULL,
				claimed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
				PRIMARY KEY (agent_id, user_jid, character_key, day_key)
			);
		`
		await sql`CREATE INDEX IF NOT EXISTS idx_birthday_claims_day ON public.student_birthday_claims(agent_id, day_key, character_key);`

		// 30. Create public.ai_providers table (Multi-provider encrypted API key vault, OTA-safe in PGlite/PostgreSQL)
		await sql`
			CREATE TABLE IF NOT EXISTS public.ai_providers (
				id VARCHAR(64) PRIMARY KEY,
				provider_type VARCHAR(32) NOT NULL,
				display_name VARCHAR(120) NOT NULL,
				base_url TEXT,
				encrypted_api_key TEXT,
				key_hint VARCHAR(32),
				enabled BOOLEAN NOT NULL DEFAULT true,
				priority INT NOT NULL DEFAULT 100,
				selected_model VARCHAR(200),
				fallback_model VARCHAR(200),
				supports_vision BOOLEAN NOT NULL DEFAULT false,
				supports_audio BOOLEAN NOT NULL DEFAULT false,
				allow_private_url BOOLEAN NOT NULL DEFAULT false,
				last_models_cache JSONB NOT NULL DEFAULT '[]'::jsonb,
				last_models_fetched_at TIMESTAMPTZ,
				last_test_status VARCHAR(24),
				last_test_latency_ms INT,
				last_test_summary JSONB,
				last_tested_at TIMESTAMPTZ,
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
			);
		`

		// 31. Create public.ai_routing_settings table (Per-capability default provider & model selection)
		await sql`
			CREATE TABLE IF NOT EXISTS public.ai_routing_settings (
				scope_id VARCHAR(255) PRIMARY KEY,
				chat_provider_id VARCHAR(64),
				chat_model VARCHAR(200),
				vision_provider_id VARCHAR(64),
				vision_model VARCHAR(200),
				audio_provider_id VARCHAR(64),
				audio_model VARCHAR(200),
				utility_provider_id VARCHAR(64),
				utility_model VARCHAR(200),
				updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
			);
		`

		// Safe idempotent migration: replace deprecated Gemini 2.5 Flash default with active 3.5 Flash-Lite
		await sql`
			UPDATE public.ai_providers
			SET selected_model = 'gemini-3.5-flash-lite', updated_at = CURRENT_TIMESTAMP
			WHERE id = 'gemini' AND selected_model = 'gemini-2.5-flash';
		`
		// Disable unconfigured local_llm on non-Android servers without LOCAL_LLM_URL to prevent ECONNREFUSED spam
		if (!isAndroidContainerMode() && !process.env.LOCAL_LLM_URL?.trim()) {
			await sql`
				UPDATE public.ai_providers
				SET enabled = false, updated_at = CURRENT_TIMESTAMP
				WHERE id = 'local_llm' AND base_url IS NULL AND enabled = true;
			`
		}

		logger.system(
			"/utils/db.ts",
			"PostgreSQL auth schema, agents, chats, messages, interactive_messages, reminders, afk, group_notes, gacha, momotalk, database_settings, crashlytics, and analytics tables initialized successfully",
		)
	} catch (error) {
		logger.error("/utils/db.ts", `Failed to initialize auth schema: ${error}`)
		throw error
	}
}
