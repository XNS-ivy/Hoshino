---
id: TASK-058
status: solved
tags: [task, solved, backend, frontend, android, ai, security, vault, playground]
aliases: [TASK-058, Multi-Provider AI Vault, AI Model Tester, All-Provider API Key Flow, AI Playground]
created: 2027-01-01
updated: 2027-01-01
---

# ✅ `TASK-058`: Multi-Provider AI API Key Vault, Live Model Fetcher, Benchmark & Chatbot Playground (`v2.10.0`)

> **Status**: ✅ Solved (Awaiting User Runtime Verification & Release)
> **Target SemVer**: **`MINOR` (`v2.10.0`)** — new cross-platform AI capability (Server/VPS + Android `LOCAL_CONTAINER`)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope

Replace the static `.env`-only `GEMINI_API_KEY` coupling in [[Hoshino-Backend/utils/ai|ai.ts]] with a **unified, OTA-safe, multi-provider AI configuration & diagnostics system** controlled directly from the Web Console (`AI Providers` modal next to `Cookies` / `Database` / `Crashlytics` / `Analytics` in [[Hoshino-Frontend/components/dashboard/Navbar|Navbar.tsx]]):

1. **All-Provider API Key Vault (DB-First + `.env` Fallback)**:
   - Works identically on **Server/VPS (PostgreSQL)** and **Android `LOCAL_CONTAINER` (PGlite)** — stored inside `pgdata` so keys **never wipe on Layer-2 Slot A/B OTA updates**.
   - Supports **8 provider types** via lightweight native `fetch` REST adapters (zero heavy SDKs, 100% `nodejs-mobile v18.20.4` non-ICU compatible):
     - `gemini` — Google Gemini (`GEMINI_API_KEY`, native `generativelanguage.googleapis.com` + full multimodal image/audio/OCR/STT)
     - `openai` — OpenAI (`OPENAI_API_KEY`, `https://api.openai.com/v1`)
     - `anthropic` — Anthropic Claude (`ANTHROPIC_API_KEY`, `https://api.anthropic.com/v1/messages`)
     - `openrouter` — OpenRouter (`OPENROUTER_API_KEY`, `https://openrouter.ai/api/v1`)
     - `groq` — Groq (`GROQ_API_KEY`, `https://api.groq.com/openai/v1`)
     - `deepseek` — DeepSeek (`DEEPSEEK_API_KEY`, `https://api.deepseek.com/v1`)
     - `custom` — Any OpenAI-compatible endpoint (Together, Mistral, Ollama, LM Studio, self-hosted proxy — SSRF-guarded via [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]])
     - `local_llm` — Built-in on-device `llama.cpp` loopback (`LOCAL_LLM_URL`, already integrated in [[Hoshino-Backend/utils/localLlm|localLlm.ts]])
2. **Live Model Fetcher (Web Console)**:
   - Fetches real available models from each provider's catalog endpoint (`GET /v1beta/models` for Gemini, `GET /v1/models` for OpenAI/OpenRouter/Groq/DeepSeek/Custom/Local LLM, `GET /v1/models` with version header for Anthropic).
   - Displays searchable dropdown with inferred capability tags (`text`, `vision`, `audio`, `reasoning`, `contextLength`, `free/paid` where provided by OpenRouter).
   - Persists **Primary Model**, **Fallback Model**, and **Per-Capability Routing** (`chat`, `vision_ocr`, `audio_stt`, `summary_triage`).
3. **Live Connection & Response Quality Tester**:
   - **Single Provider Probe**: measures `latencyMs` (total + optional TTFT on stream), HTTP status, `promptTokens`/`completionTokens`, finish reason (`stop` vs `length` truncated), and runs **automated quality checks**:
     - `Connectivity & Auth` (valid key & reachable endpoint)
     - `Basic Instruction Following` (short factual prompt)
     - `Indonesian Quality Check` (natural Bahasa Indonesia response test)
     - `JSON / Structured Output Check` (validates strict JSON parsing required by [[Hoshino-Backend/utils/ai|parseHoshinoAgentResponse]])
     - `Hoshino Persona Check` (optional tone & `"Uhe~"`/`"Sensei"` coherence check)
     - `Speed Tier` (`Fast < 1.5s`, `Normal 1.5-4s`, `Slow > 4s`)
   - **Side-by-Side Compare / Benchmark Mode**: sends the exact same prompt to 2+ configured providers/models simultaneously and compares latency, token count, finish status, JSON validity, and full response text in the Web Console.
4. **Automatic Failover Chain & Secret Hygiene**:
   - If the active primary provider fails (`401`, `429` rate limit, `5xx`, timeout), automatically falls through the ordered fallback list (e.g., `gemini -> groq -> openrouter -> local_llm`).
   - Vision/audio tasks (`.ocr`, `.stt`, image attachments in `.ai`/`.hoshino`) automatically pick a capable provider instead of failing on text-only models.
   - API keys are **masked on every `GET`**, **encrypted at rest** (AES-256-GCM), and **redacted across logs/Crashlytics** in [[Hoshino-Backend/utils/logger|logger.ts]].

---

## 🧩 Related Modules

- **Backend**:
  - [[Hoshino-Backend/utils/ai|ai.ts]] ([source](../../../Hoshino-Backend/src/utils/ai.ts)) — existing REST Gemini client & exported AI entrypoints
  - [[Hoshino-Backend/utils/localLlm|localLlm.ts]] ([source](../../../Hoshino-Backend/src/utils/localLlm.ts)) — Android on-device `llama.cpp` client
  - [[Hoshino-Backend/utils/logger|logger.ts]] ([source](../../../Hoshino-Backend/src/utils/logger.ts)) — `redactSensitiveText()` (extend patterns for `sk-`, `sk-ant-`, `sk-or-`, `gsk_`)
  - [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]] ([source](../../../Hoshino-Backend/src/utils/networkGuard.ts)) — SSRF guard for custom `baseUrl`
  - [[Hoshino-Backend/utils/db|db.ts]] ([source](../../../Hoshino-Backend/src/utils/db.ts)) — schema init (PostgreSQL & PGlite)
  - [[Hoshino-Backend/routes/cookies|cookies.ts]] ([source](../../../Hoshino-Backend/src/routes/cookies.ts)) — reference pattern for global config CRUD router
  - [[Hoshino-Backend/index|index.ts]] ([source](../../../Hoshino-Backend/src/index.ts)) — mount `/api/ai` route + `normalizeApiRoute()`
- **Frontend**:
  - [[Hoshino-Frontend/components/dashboard/Navbar|Navbar.tsx]] ([source](../../../Hoshino-Frontend/src/components/dashboard/Navbar.tsx)) — launch global `AIProvidersModal`
  - [[Hoshino-Frontend/components/modals/README|modals/README]] — mirror `CookiesModal` sharp-parallelogram modal layout
  - [[Hoshino-Frontend/services/api|api.ts]] ([source](../../../Hoshino-Frontend/src/services/api.ts)) — typed REST client methods
  - [[Hoshino-Frontend/types|types.ts]] ([source](../../../Hoshino-Frontend/src/types.ts)) — shared AI provider & benchmark types
- **Android**:
  - [[android/container/ContainerFilesystemLayout|ContainerFilesystemLayout.kt]] ([source](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt)) — `HOSHINO_DATA_DIR` & `LOCAL_LLM_URL` env injection

---

## 🧠 Architecture & Implementation Plan

### End-to-End Flow

```mermaid
flowchart TD
    UI["Web Console: AI Providers Modal\n(Navbar -> Add Key / Fetch Models / Test & Benchmark)"] --> API["/api/ai/* Elysia Routes"]
    API --> VAULT["AiConfigRepository + AES-256-GCM Secret Helper\n(PostgreSQL on VPS / PGlite on Android)"]
    ENV[".env Fallback\n(GEMINI_API_KEY, OPENAI_API_KEY, etc.)"] -. "Fallback when DB empty" .-> ROUTER
    VAULT --> ROUTER["AiRouterService\n(Resolve Active Provider + Fallback Chain)"]
    ROUTER --> GEM["Gemini Adapter\n(Text + Vision + Audio)"]
    ROUTER --> OAI["OpenAI-Compatible Adapter\n(OpenAI / OpenRouter / Groq / DeepSeek / Custom / Local LLM)"]
    ROUTER --> ANT["Anthropic Adapter\n(Messages API)"]
    API --> PROBE["AiDiagnosticsService\n1) Live Fetch Models\n2) Latency + JSON + ID + Persona Quality Probe\n3) Side-by-Side Compare"]
    PROBE --> GEM
    PROBE --> OAI
    PROBE --> ANT
```

### 1. Database Schema (`Hoshino-Backend/src/utils/db.ts`)
1. **`public.ai_providers`** (global multi-provider vault, survives Android OTA swaps):
   ```sql
   CREATE TABLE IF NOT EXISTS public.ai_providers (
     id VARCHAR(64) PRIMARY KEY,               -- 'gemini' | 'openai' | 'anthropic' | 'openrouter' | 'groq' | 'deepseek' | 'local_llm' | 'custom:<slug>'
     provider_type VARCHAR(32) NOT NULL,       -- adapter kind
     display_name VARCHAR(120) NOT NULL,
     base_url TEXT,                            -- required for 'custom' / optional override
     encrypted_api_key TEXT,                   -- AES-256-GCM payload (`v1:iv:tag:cipher`)
     key_hint VARCHAR(32),                     -- masked preview e.g. 'AIza...4x9Q'
     enabled BOOLEAN NOT NULL DEFAULT true,
     priority INT NOT NULL DEFAULT 100,        -- lower = higher fallback priority
     selected_model VARCHAR(200),
     fallback_model VARCHAR(200),
     supports_vision BOOLEAN NOT NULL DEFAULT false,
     supports_audio BOOLEAN NOT NULL DEFAULT false,
     allow_private_url BOOLEAN NOT NULL DEFAULT false, -- opt-in for LAN Ollama/LM Studio
     last_models_cache JSONB DEFAULT '[]'::jsonb,
     last_models_fetched_at TIMESTAMPTZ,
     last_test_status VARCHAR(24),             -- 'pass' | 'warn' | 'fail'
     last_test_latency_ms INT,
     last_test_summary JSONB,
     last_tested_at TIMESTAMPTZ,
     updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
   );
   ```
2. **`public.ai_routing_settings`** (per-capability default provider/model, optional per-agent override later):
   ```sql
   CREATE TABLE IF NOT EXISTS public.ai_routing_settings (
     scope_id VARCHAR(255) PRIMARY KEY,        -- 'global' (extensible to agent ID)
     chat_provider_id VARCHAR(64),
     chat_model VARCHAR(200),
     vision_provider_id VARCHAR(64),
     vision_model VARCHAR(200),
     audio_provider_id VARCHAR(64),
     audio_model VARCHAR(200),
     utility_provider_id VARCHAR(64),          -- .summary, .translate, crash triage
     utility_model VARCHAR(200),
     updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
   );
   ```

### 2. Secret Encryption & Key Resolution (`Hoshino-Backend/src/utils/secretBox.ts`)
- Encrypts stored API keys with Node/Bun `crypto` (`aes-256-gcm`).
- Encryption key resolution:
  1. `process.env.HOSHINO_SETTINGS_KEY` (recommended on VPS).
  2. Auto-generated 32-byte key saved once to `${HOSHINO_DATA_DIR || "./data"}/.hoshino_vault_key` (`0600` mode, outside OTA Slot A/B so Android keys survive updates!).
- `maskApiKey(raw)` returns first 4 + `...` + last 4 chars (or `***` if shorter than 10 chars). Plaintext is **never** returned in API responses or logs.
- **Extend `redactSensitiveText()`** in [[Hoshino-Backend/utils/logger|logger.ts]] to redact `AIza...`, `sk-...`, `sk-ant-...`, `sk-or-...`, `gsk_...`, and `x-api-key` / `Authorization: Bearer` tokens.

### 3. Unified Provider Adapters (`Hoshino-Backend/src/utils/aiProviders/`)
Split cleanly (`<= ~300` lines each):
- `types.ts` — `AiProviderType`, `AiModelInfo`, `AiCompletionRequest`, `AiCompletionResult`, `AiQualityReport`.
- `geminiAdapter.ts` — native REST (`generateContent` + `GET /v1beta/models`), preserving full existing Gemini multimodal & safety settings.
- `openAiCompatAdapter.ts` — shared adapter for `openai`, `openrouter`, `groq`, `deepseek`, `custom`, and `local_llm` (`POST /chat/completions` + `GET /models`), mapping image data URLs cleanly when `supportsVision` is true.
- `anthropicAdapter.ts` — Anthropic Messages API (`POST /v1/messages`, `x-api-key`, `anthropic-version: 2023-06-01`, `GET /v1/models`).
- `catalog.ts` — default provider metadata, base URLs, env var names (`GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `OPENROUTER_API_KEY`, `GROQ_API_KEY`, `DEEPSEEK_API_KEY`), and heuristic capability detection (`vision`/`audio`/`reasoning` flags by model ID when API omits them).

### 4. Routing & Failover (`Hoshino-Backend/src/services/aiRouter.ts`)
- Resolves credential priority per provider: **DB encrypted key** → **matching `.env` variable** → unavailable.
- Resolves capability route (`chat`, `vision`, `audio`, `utility`):
  1. Configured primary provider/model from `public.ai_routing_settings` (if enabled & key present).
  2. Ordered remaining enabled providers by `priority ASC` matching required capability (`vision` / `audio`).
  3. On Android with `local_llm` reachable, allows `utility` tasks (`.summary`, crash triage) to run completely offline without a cloud API key!
- Tracks short cooldown/circuit-breaker per failing `(providerId, model)` (e.g., 60s skip after `401`, 30s after `429`) so WhatsApp chats stay snappy when one provider hits quota.

### 5. Live Model Fetch & Quality Probe (`Hoshino-Backend/src/services/aiDiagnostics.ts`)
- `fetchProviderModels(providerId)` — calls live provider model list endpoint (or tests unsaved draft key/baseUrl before saving!), caches into `last_models_cache`, returns normalized `AiModelInfo[]`.
- `runProviderQualityProbe(providerId, options)`:
  - Runs selectable probe suites:
    - **`quick`**: single fast round-trip (`"Reply with OK and 1 short greeting in Indonesian."`) — measures latency & auth.
    - **`quality`**: runs 3 lightweight checks in sequence:
      1. *Indonesian Naturalness* — checks non-empty Indonesian reply & finish reason `stop` (not truncated).
      2. *Structured JSON* — requests `{"ok":true,"student":"Hoshino","school":"Abydos"}` and validates strict `JSON.parse()` + keys (same contract needed by autonomous bot command execution).
      3. *Hoshino Persona* — short `"Sensei, pagi!"` test measuring coherence, tone, and speed.
    - **`custom`**: runs any user-entered prompt.
  - Returns `{ status: "pass" | "warn" | "fail", score: 0..100, speedTier, latencyMs, ttftMs?, usage, finishReason, checks[], previewText, error? }`.
- `compareProviders(targets[], prompt)` — executes `Promise.allSettled` across 2–4 selected `(providerId, model)` pairs so users can compare quality & speed side by side.

### 6. REST API (`Hoshino-Backend/src/routes/ai.ts`)
Mounted at `/api/ai` (and registered in `normalizeApiRoute()` in `src/index.ts`):
- `GET /api/ai/providers` — list all built-in + custom providers with masked `keyHint`, `source` (`db` | `env` | `none`), enabled state, cached model count, and last test summary.
- `PUT /api/ai/providers/:id` — upsert provider config (API key optional on update so toggling model doesn't clear saved key).
- `POST /api/ai/providers/custom` — create custom OpenAI-compatible provider.
- `DELETE /api/ai/providers/:id` — remove custom provider or clear saved DB key (reverts to `.env` fallback if present).
- `POST /api/ai/providers/:id/models` — live fetch models (accepts optional unsaved `apiKey` / `baseUrl` override for pre-save testing).
- `POST /api/ai/providers/:id/test` — run `quick` / `quality` / `custom` probe with score card & latency metrics.
- `POST /api/ai/compare` — side-by-side benchmark of 2–4 provider/model pairs.
- `GET /api/ai/routing` & `PUT /api/ai/routing` — read/update default routing per capability (`chat`, `vision`, `audio`, `utility`) and fallback order.

### 7. Frontend Web Console (`Hoshino-Frontend/src/components/modals/`)
Decompose cleanly matching Hoshino's Sakura Pink Sharp Parallelogram System (dark/light tokens, zero Tailwind):
- `AIProvidersModal.tsx` — shell with `SharpTabs`:
  1. **Providers & Keys** (`AiProviderCard.tsx`) — add/edit/clear masked API keys, enable toggle, priority order, `Fetch Models` button, searchable model selector, `Test` pill showing last status & latency.
  2. **Routing & Fallback** (`AiRoutingTab.tsx`) — dropdown assignments for `Chat (.ai/.hoshino)`, `Vision/OCR`, `Audio/STT`, and `Utility (.summary/triage)` with drag/up-down fallback ordering & Android Local LLM badge.
  3. **Quality & Benchmark** (`AiBenchmarkTab.tsx`) — run `Quick` / `Quality Suite` (JSON + Indonesian + Persona score cards) or `Side-by-Side Compare` across multiple providers/models on the same prompt, displaying speed tier, tokens, finish reason, and response preview.
- Launch from [[Hoshino-Frontend/components/dashboard/Navbar|Navbar.tsx]] (`AI Keys` / `AI Studio` icon button beside `Cookies`).

---

## 🛡️ Edge Cases & Guardrails

1. **Android `LOCAL_CONTAINER` & OTA Durability**: All keys live in PGlite (`pgdata`) and vault key lives in `HOSHINO_DATA_DIR`, completely outside `slot_a`/`slot_b` OTA folders. Zero heavy SDKs; pure `fetch` + `crypto` compatible with `nodejs-mobile v18.20.4`.
2. **SSRF Protection**: Custom `baseUrl` validated through [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]]; loopback (`127.0.0.1`) allowed **only** for `local_llm` or explicit `allowPrivateUrl: true` (for local Ollama/LM Studio).
3. **API Key Leak Prevention**: Keys never returned in `GET`, never logged raw, redacted in Crashlytics/logger, and masked in UI inputs (`placeholder="Saved: AIza...9x2K"`).
4. **Text-Only Primary Safety**: Sending an image/audio attachment (`.ocr`, `.stt`, vision `.ai`) skips text-only providers automatically and warns cleanly if zero multimodal providers are configured.
5. **Quota / Rate Limit Resilience**: `429` or `5xx` immediately fails over to the next priority provider instead of dropping the user's WhatsApp reply.
6. **Backward Compatibility**: Existing `.env` `GEMINI_API_KEY` continues working out-of-the-box with zero DB setup required.

---

## 🧪 Verification Plan

- **Backend Unit Tests (`Hoshino-Backend/tests/aiProviders.test.ts`)**:
  - AES-256-GCM encrypt/decrypt round-trip & key masking.
  - Extended `redactSensitiveText()` covering Gemini, OpenAI, Anthropic, OpenRouter, and Groq keys.
  - Adapter request/response mapping & model-catalog normalization (`gemini`, `openai`, `openrouter`, `groq`, `deepseek`, `anthropic`, `local_llm`).
  - Failover routing priority (`401`/`429` -> next provider, vision/audio capability filtering).
  - Quality probe scorer (`JSON valid`, `finishReason: length` warning, `speedTier`).
- **Static & Runtime Gates**:
  - Backend: `bun run typecheck`, `bunx biome lint .`, `bun test`, `bun run build:android` (non-ICU Node 18 gate).
  - Frontend: `bun run typecheck`, `bun run lint`, `bun run build`.
  - Release target: **`ota-v2.10.0`** (`MINOR` per SemVer policy; `prerelease: true` if unverified via ADB).

---

## ✅ Verification Summary (`2027-01-01`)

- **Backend Typecheck (`bun run typecheck`)**: Passed (`0` errors).
- **Backend Lint (`bunx biome lint` across all 13 new/modified files)**: Passed (`0` warnings/errors).
- **Backend Tests (`bun test`)**: **180 pass, 0 fail** (`1,071 expect()` calls across 28 files, including `tests/aiProviders.test.ts`).
- **Android Layer-2 OTA Bundle (`bun run build:android -- --version "2.10.0"`)**: Passed (`commandsBundled: 112`, `frontendIncluded: true`, `sha256: ceebc6438fb9e17841c4aab64a5fb90ffcefb1eafa7d687a1cb08d17c6f5465e`).
- **Frontend (`bun run typecheck`, `bun run lint`, `bun run build`)**: Passed (`0` warnings, `0` errors; `vite build` completed in `429ms`).
- **Interactive Chatbot Panel Added**: 4th tab **`Playground`** (`AiPlaygroundTab.tsx`) with multi-turn bubbles, `Auto Router` / explicit provider+model override, Hoshino Concise / Hoshino Normal / General / Custom system prompt, temperature slider, latency/speed/token/mood/action badges, Copy & Clear controls.
