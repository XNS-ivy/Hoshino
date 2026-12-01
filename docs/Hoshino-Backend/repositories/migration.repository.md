---
tags: [memory, backend, repository, database, migration, postgres]
aliases: [MigrationRepository, Cross-Agent DB Migration]
updated: 2026-12-01
---

# 🔄 Migration Repository (`src/repositories/migration.repository.ts`)

**Source Code**: [Hoshino-Backend/src/repositories/migration.repository.ts](../../../Hoshino-Backend/src/repositories/migration.repository.ts)

> [!NOTE]
> Provides atomic cross-agent PostgreSQL data migration between Hoshino WhatsApp agent instances (copying or moving settings, Blue Archive RPG progress, and chat/message history) while strictly preserving target Baileys `auth.credentials` / `auth.keys` and master ownership.

---

## 📦 Exports & Interfaces

- **`MigrationConflictMode`**: `"overwrite" | "merge"`
- **`MigrationTransferMode`**: `"copy" | "move"`
- **`MigrationCategories`**: `{ settings: boolean; blueArchive: boolean; chats: boolean }`
- **`MigrationCategoryCounts`**: Per-table row breakdown grouped under `settings` (`agentConfig`, `blueArchiveSettings`, `owners`, `blacklists`, `autodeletes`, `groupSettings`, `commandToggles`, `groupCommands`), `blueArchive` (`profiles`, `students`, `inventory`, `raidRecords`, `bonds`), `chats` (`chats`, `messages`), plus `totalRows`.
- **`MigrationPreview`**: Side-by-side preview of `{ sourceAgent, targetAgent }` with status and `MigrationCategoryCounts`.
- **`MigrateAgentOptions`**: `{ sourceAgentId, targetAgentId, categories, conflictMode, transferMode }`
- **`MigrateAgentResult`**: Execution summary (`durationMs`, `migratedCounts`, `totalRowsMigrated`, `deletedSourceAgent`).
- **`migrationRepository`**: Singleton instance of `MigrationRepository`.

---

## 🛠️ Comprehensive Function / Method List

### 1. `getAgentDataCounts(agentId: string): Promise<MigrationCategoryCounts>`
- **Internal Logic**: Runs 14 parallel `COUNT(*)` queries across all agent-scoped PostgreSQL tables (`agent_bluearchive_settings`, `agent_owners`, `agent_blacklists`, `agent_autodeletes`, `agent_group_settings`, `agent_command_toggles`, `agent_group_commands`, `sensei_profiles`, `sensei_students`, `sensei_inventory`, `sensei_raid_records`, `sensei_bonds`, `chats`, `messages`) and computes category totals.

### 2. `getMigrationPreview(sourceAgentId: string, targetAgentId: string): Promise<MigrationPreview>`
- **Internal Logic**: Validates that both agents exist in `public.agents` and that `sourceAgentId !== targetAgentId`, then returns side-by-side `getAgentDataCounts()` for pre-flight UI confirmation.
- **Error Handling**: Throws descriptive errors when source/target IDs match or either agent is missing.

### 3. `migrateAgentData(options: MigrateAgentOptions): Promise<MigrateAgentResult>`
- **Internal Logic**:
  1. Executes all selected categories inside a single atomic `sql.begin(async (tx) => { ... })` PostgreSQL transaction.
  2. **Safety Guarantee**: Never touches `auth.credentials` or `auth.keys` so neither agent's WhatsApp E2EE session breaks, and protects target `role = 'master'` rows in `public.agent_owners`.
  3. **Conflict Modes**:
     - `"overwrite"`: Clears target rows in the selected category before inserting source records.
     - `"merge"`: Uses `ON CONFLICT` clauses to preserve existing target records (e.g., `GREATEST` / additive merges for Blue Archive Sensei progression, `DO NOTHING` or `COALESCE` for settings/chats).
  4. **Transfer Modes**:
     - `"copy"`: Retains all source records intact.
     - `"move"`: Deletes migrated source rows after transferring them into the target agent.
- **Cross-References**: Exposed via [[Hoshino-Backend/routes/database|Database Routes (`/api/database/migrate*`)]] and consumed by [[Hoshino-Frontend/components/modals/MigrateAgentModal|MigrateAgentModal]].
