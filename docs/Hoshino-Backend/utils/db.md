---
tags: [memory, backend, utils, postgres, database, schema]
aliases: [db.ts, initAuthDatabase, PostgreSQL Schema]
updated: 2026-12-11
---

# 🗄️ PostgreSQL Connection & Schema Initializer (`db.ts`)

**Source Code**: [Hoshino-Backend/src/utils/db.ts](../../../Hoshino-Backend/src/utils/db.ts)

> [!NOTE]
> Exports the native Bun PostgreSQL `sql` connection pool and the idempotent `initAuthDatabase()` schema initializer covering WhatsApp E2EE credentials, agent configuration, messages, Blue Archive game tables, self-hosted Crashlytics, and self-hosted Analytics.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/dbAdapter|dbAdapter]], [[Hoshino-Backend/utils/logger|logger]]
- **External**: `bun` (`SQL` lazy) / `@electric-sql/pglite` (`NodeFS` WASM)

---

## 📦 Exports

### `sql` & `closeDatabase()`
Configured via `createConfiguredSqlClient(...)` in [[Hoshino-Backend/utils/dbAdapter|dbAdapter]] (using native `Bun.SQL` on desktop/VPS servers and persistent `@electric-sql/pglite` `NodeFS` when `HOSHINO_CONTAINER=1`, `HOSHINO_DB_MODE=pglite`, or running inside Node.js). `closeDatabase()` flushes WAL state on process shutdown and Android OTA slot switches.

### `initAuthDatabase(): Promise<void>`
Executed idempotently by [[Hoshino-Backend/modules/baileys/socket|socketManager.initDatabase()]]. Logs success via `logger.system("/utils/db.ts", ...)`; logs and rethrows on SQL/connectivity error.

#### Schemas, Tables & Columns Created / Migrated
1. **`auth` Schema**:
   - `auth.credentials` (`agent_id`, `creds`, `updated_at`)
   - `auth.keys` (`agent_id`, `key_id`, `value`, `updated_at`)
   - `auth.runtime_metadata` (`key`, `value`, `updated_at`) — stores last-known-good `wa_web_version` for [[Hoshino-Backend/modules/baileys/utils/waVersion|waVersion.ts]].
2. **Core Agent & Messaging Tables (`public`)**:
   - `public.agents` (extended with `interactive_buttons_enabled` default `true`, `panel_update_mode` default `'hybrid'`, `anti_call_enabled`, `anti_call_auto_blacklist`, `auto_read_status`, `auto_react_status_emoji`), `public.chats` (extended with `is_archived`, `is_pinned`, `pinned_at`, `mute_until`), `public.messages`
   - `public.interactive_messages` (`agent_id`, `jid`, `message_id`, `kind`, `creator_jid`, `title`, `message_json`, `updates_json`, `PRIMARY KEY (agent_id, jid, message_id)`) — stores Poll/Event payloads (`BufferJSON` `messageSecret`) and decrypted votes/RSVPs (`idx_interactive_messages_lookup`).
   - `public.agent_owners`, `public.agent_blacklists`, `public.agent_autodeletes`
   - `public.agent_group_settings` (includes `bot_enabled`, `welcome_enabled`, `goodbye_enabled`, `anti_link_enabled`, `anti_viewonce_enabled`, `custom_prefix`, `cooldown_enabled`, `cooldown_window_minutes`, `cooldown_quota`), `public.agent_command_toggles`, `public.agent_group_commands`
3. **Blue Archive Game Tables (`public`)**:
   - `public.sensei_profiles` (`pyroxenes`, `credits`, `spark_points`, `total_pulls`, `raid_tickets`, `bounty_tickets`, `pvp_wins`, `pvp_losses`, `squad_strikers`, `squad_specials`)
   - `public.sensei_students` (`level`, `exp`, `ex_skill_level`, `normal_skill_level`, `passive_skill_level`, `sub_skill_level`, `equip_slot1_tier`, `equip_slot2_tier`, `equip_slot3_tier`, `weapon_star`)
   - `public.sensei_inventory` (`item_id`, `item_name`, `category`, `rarity`, `count`)
   - `public.sensei_raid_records` (`boss_id`, `boss_name`, `difficulty`, `best_score`, `total_damage`, `clears`)
   - `public.sensei_bonds` (MomoTalk bond ranks & EXP)
   - `public.agent_bluearchive_settings` (isolated per-agent gacha rates, pull costs, daily bonuses, duel config, multipliers)
4. **Database Settings, Crashlytics & Analytics (`public`)**:
   - `public.database_settings` (extended with `auto_prune_analytics_enabled` default `true`, `analytics_retention_days` default `30`)
   - `public.crash_issues` & `public.crash_events`
   - `public.analytics_apps` (seeded with default `'hoshino-internal'`, API key `'hsh_internal_default'`), `public.analytics_events` (`id BIGSERIAL`, `app_id`, `event_name`, `category`, `platform`, `agent_id`, `user_id`, `session_id`, `chat_jid`, `duration_ms`, `value`, `params JSONB`, `device_info JSONB`, `occurred_at`), `public.analytics_users` (`PRIMARY KEY (app_id, platform, user_id)`, `user_properties JSONB`, `total_events`, `total_sessions`)
5. **Indexes**:
   - Query indexes across `auth.keys`, `public.messages`, `public.crash_issues`, `public.crash_events`, and 8 time/facet indexes on `public.analytics_events` (`occurred_at`, `app_id`, `event_name`, `agent_id`, `platform`, `user_id`, `category`) and `public.analytics_users` (`last_seen_at`, `first_seen_at`).
