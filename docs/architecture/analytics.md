---
tags: [memory, architecture, analytics, telemetry, postgres, backend, frontend]
aliases: [Hoshino Analytics Architecture, Analytics Blueprint, Analytics Verification]
updated: 2026-12-02
---

# 📊 Self-Hosted Hoshino Analytics — Architecture & Verification

> **Parent Hub**: [[architecture/README|Architecture Blueprints]] · **Service**: [[Hoshino-Backend/services/analytics|AnalyticsService]] · **Routes**: [[Hoshino-Backend/routes/analytics|Analytics Routes]] · **Frontend**: [[Hoshino-Frontend/components/analytics/README|Analytics UI MOC]]

> [!NOTE]
> Self-hosted, PostgreSQL-backed telemetry and product analytics suite modeled after **Firebase Analytics (GA4)** with zero external SaaS dependencies, matching Hoshino's dark-glassmorphism design system and self-hosted Crashlytics architecture.

---

## 🏗️ End-to-End Architecture

```mermaid
flowchart LR
    subgraph Sources ["Event Producers (Auto + Custom)"]
        WA["WhatsApp Handlers<br/>(Messages, Groups, Connections)"]
        CMD["CommandLoader<br/>(Latency, Success, Anti-Spam)"]
        BA["Blue Archive Repos<br/>(Gacha, Raid, Duel, Daily, Bond)"]
        HTTP["Elysia HTTP Hooks<br/>(API Route & Latency)"]
        WEB["Frontend SDK<br/>(page_view, session_start, engagement)"]
        EXT["External Apps / Bots<br/>(Measurement Protocol + API Key)"]
    end

    subgraph Engine ["Hoshino Analytics Service (Bun + Elysia)"]
        INGEST["POST /api/analytics/collect"]
        BUF["Non-Blocking Batch Buffer<br/>(Flush 2s / 40 events) + Live Ring Buffer"]
        QUERY["Analytics Query Engine<br/>(Overview, Realtime 30m, Events, Commands, Retention)"]
    end

    subgraph Storage ["PostgreSQL"]
        T_APPS[("analytics_apps")]
        T_EVENTS[("analytics_events")]
        T_USERS[("analytics_users")]
        MAINT["DatabaseMaintenance<br/>(Auto-Prune 30d)"]
    end

    subgraph UI ["Hoshino Web Console (React + Vite)"]
        MODAL["Navbar AnalyticsModal"]
        PAGE["Full Page /analytics"]
        DASH["AnalyticsDashboard (5 Tabs)"]
    end

    WA & CMD & BA & HTTP --> BUF
    WEB & EXT --> INGEST --> BUF
    BUF --> T_EVENTS & T_USERS
    INGEST --> T_APPS
    MAINT -.-> T_EVENTS
    QUERY --> T_EVENTS & T_USERS & T_APPS
    MODAL & PAGE --> DASH --> QUERY
```

---

## 🎯 Key Design Decisions

1. **Dual UI Entry Point**: Accessible via the **Analytics** button in [[Hoshino-Frontend/components/dashboard/Navbar|Navbar.tsx]] (opening [[Hoshino-Frontend/components/modals/AnalyticsModal|AnalyticsModal]] with a live 30-min active user pill) and a full-page route at `/analytics` ([[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage]]).
2. **All-In Automatic Telemetry**: Instruments WhatsApp messages/groups/connections, Command execution + P95 latency + anti-spam funnel, Blue Archive game economy, HTTP API endpoints, and Web Console SPA lifecycle (`session_start`, `page_view`, `ui_click`, `user_engagement`).
3. **Polling Noise Suppression**: HTTP API hooks in [[Hoshino-Backend/index|index.ts]] skip `/api/analytics/*`, `/api/crashlytics/summary`, `/`, `/favicon.ico`, and `OPTIONS` preflight requests, normalizing dynamic path parameters (`/api/agents/:id/chats/:jid/messages`).
4. **Non-Blocking Ingestion & Storage Hygiene**: Backend ingestion uses an in-memory queue (flushing every `2s` or `40` events, bounded at `2,000`) plus a `100`-item live ring buffer so WhatsApp traffic never waits on per-message SQL writes. Raw events default to a **30-day rolling retention** pruned automatically by [[Hoshino-Backend/services/databaseMaintenance|DatabaseMaintenanceService]] (`database_settings`).
5. **External Measurement Protocol Security**: External apps authenticate with generated `hsh_anl_...` keys via `x-analytics-key` header or `?apiKey=` query param (`sendBeacon`-friendly, supporting `text/plain` payloads). Internal Web Console traffic defaults to `hoshino-internal`.
6. **Zero New NPM Dependencies**: All visualizations (dual time-series chart, 30m pulse bars, 7×24 heatmap, cohort retention grid, anti-spam funnel) are built with custom SVG + CSS matching Hoshino's dark-glassmorphism theme.

---

## 🗄️ PostgreSQL Schema Blueprint (`src/utils/db.ts`)

Source definition: [Hoshino-Backend/src/utils/db.ts](../../Hoshino-Backend/src/utils/db.ts) (documented per-table in [[Hoshino-Backend/utils/db|db.ts]]).

```sql
-- 1. Registered analytics apps & Measurement Protocol API keys
CREATE TABLE IF NOT EXISTS public.analytics_apps (
    app_id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    platform VARCHAR(30) NOT NULL DEFAULT 'external',
    api_key VARCHAR(128) UNIQUE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Seed built-in internal app namespace
INSERT INTO public.analytics_apps (app_id, name, platform, api_key, is_active)
VALUES ('hoshino-internal', 'Hoshino Platform (Internal)', 'internal', 'hsh_internal_default', true)
ON CONFLICT (app_id) DO NOTHING;

-- 2. Raw Firebase-style analytics event stream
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

CREATE INDEX IF NOT EXISTS idx_analytics_events_occurred_at ON public.analytics_events(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_app_time ON public.analytics_events(app_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_name_time ON public.analytics_events(event_name, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_agent_time ON public.analytics_events(agent_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_platform_time ON public.analytics_events(platform, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_time ON public.analytics_events(user_id, occurred_at DESC);

-- 3. Persistent user ledger & Firebase-style User Properties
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

CREATE INDEX IF NOT EXISTS idx_analytics_users_last_seen ON public.analytics_users(last_seen_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_users_first_seen ON public.analytics_users(first_seen_at DESC);

-- 4. Retention columns on database_settings
ALTER TABLE public.database_settings ADD COLUMN IF NOT EXISTS auto_prune_analytics_enabled BOOLEAN DEFAULT true;
ALTER TABLE public.database_settings ADD COLUMN IF NOT EXISTS analytics_retention_days INT DEFAULT 30;
```

---

## 🔌 Instrumented Producers & UI Modules

- **Backend Core**: [[Hoshino-Backend/services/analytics|AnalyticsService]], [[Hoshino-Backend/routes/analytics|Analytics Routes]], [[Hoshino-Backend/repositories/database.repository|database.repository]], [[Hoshino-Backend/services/databaseMaintenance|DatabaseMaintenanceService]], [[Hoshino-Backend/index|index.ts]]
- **WhatsApp & Commands**: [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler]] (`message_received` / `message_sent`), [[Hoshino-Backend/services/commandLoader|CommandLoader]] (`command_executed` / `command_failed` / `command_timeout` / `command_rate_limited` / `command_spam_warning` / `user_auto_blacklisted`), [[Hoshino-Backend/modules/baileys/handlers/group.handler|group.handler]] (`group_member_join` / `group_member_leave`), [[Hoshino-Backend/modules/baileys/handlers/connection.handler|connection.handler]] (`agent_connected` / `agent_disconnected` / `agent_qr_generated` / `agent_pairing_code_generated`)
- **Blue Archive Economy**: [[Hoshino-Backend/repositories/gacha.repository|gacha.repository]] (`ba_daily_claim`, `ba_gacha_pull`, `ba_spark_redeem`, `ba_eleph_claim`, `ba_student_upgrade`, `ba_raid_battle`, `ba_pvp_duel`), [[Hoshino-Backend/repositories/momo.repository|momo.repository]] (`ba_momotalk_bond`)
- **Frontend SDK & UI**: [[Hoshino-Frontend/services/analyticsTracker|analyticsTracker.ts]], [[Hoshino-Frontend/services/api|api.ts]], [[Hoshino-Frontend/types|types.ts]], [[Hoshino-Frontend/App|App.tsx]] (`RouteAnalyticsTracker`), [[Hoshino-Frontend/main|main.tsx]], [[Hoshino-Frontend/components/analytics/README|Analytics Components]], [[Hoshino-Frontend/components/modals/AnalyticsModal|AnalyticsModal]], [[Hoshino-Frontend/components/modals/DatabaseModal|DatabaseModal]], [[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage]]

---

## ✅ Baseline Verification Record (`TASK-001`, 2026-12-01)

| Check | Scope | Result |
| :--- | :--- | :--- |
| `bun run typecheck` | `Hoshino-Backend` | Passed (`0` errors) |
| `bunx biome lint .` | `Hoshino-Backend` (89 files) | Passed (`0` warnings, `0` errors) |
| `bun run typecheck` | `Hoshino-Frontend` | Passed (`0` errors) |
| `bun run lint` (`oxlint`) | `Hoshino-Frontend` (53 files) | Passed (`0` errors) |
| `bun run build` (`tsc -b && vite build`) | `Hoshino-Frontend` | Passed (`dist/` built cleanly in `320ms`) |
| Live PostgreSQL E2E Test | Schema init, `database_settings`, external app CRUD, `401` invalid key, `403` disabled key, `202` `sendBeacon` `text/plain` batch collect, `/user-properties`, `/overview` (`24h`/`7d`), `/realtime`, `/events`, `/events/:name`, `/commands`, `/bluearchive`, `/users`, `/http`, `/export?format=csv`, `/clear` | All Passed (verified aggregations & cleanup) |
