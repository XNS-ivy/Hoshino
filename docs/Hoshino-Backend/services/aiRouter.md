---
tags: [memory, backend, service, ai, router, diagnostics]
aliases: [aiRouter, aiDiagnostics, AI Studio Services]
updated: 2027-01-01
---

# `aiRouter.ts` & `aiDiagnostics.ts` — Multi-Provider Routing & Quality Tester

> **Sources**: [aiRouter.ts](../../../Hoshino-Backend/src/services/aiRouter.ts) · [aiDiagnostics.ts](../../../Hoshino-Backend/src/services/aiDiagnostics.ts)
> **Parent MOC**: [[Hoshino-Backend/services/README|services/README]] · **Task**: [[tasks/solved/TASK-058-multi-provider-ai-and-model-tester|TASK-058]]

- `aiRouter.ts`: Resolves dynamic Gemini key (`DB -> .env`), builds capability-filtered ordered failover chains (`chat`, `vision`, `audio`, `utility`), and enforces short per-model cooldowns on `401`/`403`/`429`/network errors.
- `aiDiagnostics.ts`: Live model catalog fetch, `quick` / `quality` (Indonesian + JSON + Hoshino Persona) / `custom` response quality probes, `compareAiProviders` side-by-side benchmark (2–4 models), and `runPlaygroundChat` multi-turn Web Console chatbot tester.
