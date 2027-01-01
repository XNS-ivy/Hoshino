---
tags: [memory, backend, repository, ai, postgresql]
aliases: [AiConfigRepository, aiConfig.repository]
updated: 2027-01-01
---

# `aiConfig.repository.ts` — Multi-Provider AI Vault & Routing Repository

> **Source**: [aiConfig.repository.ts](../../../Hoshino-Backend/src/repositories/aiConfig.repository.ts)
> **Parent MOC**: [[Hoshino-Backend/repositories/README|repositories/README]] · **Task**: [[tasks/solved/TASK-058-multi-provider-ai-and-model-tester|TASK-058]]

Owns SQL persistence for `public.ai_providers` and `public.ai_routing_settings` across both PostgreSQL (VPS) and PGlite (Android). Always resolves credentials `DB encrypted -> .env fallback` and returns secret-safe `AiProviderPublicView` objects with masked `keyHint`.
