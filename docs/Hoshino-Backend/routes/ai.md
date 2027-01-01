---
tags: [memory, backend, routes, ai, elysia]
aliases: [aiRoutes, /api/ai]
updated: 2027-01-01
---

# `ai.ts` — `/api/ai/*` Elysia REST Routes

> **Source**: [ai.ts](../../../Hoshino-Backend/src/routes/ai.ts)
> **Parent MOC**: [[Hoshino-Backend/routes/README|routes/README]] · **Task**: [[tasks/solved/TASK-058-multi-provider-ai-and-model-tester|TASK-058]]

Exposes:
- `GET /api/ai/providers` (masked keys only)
- `PUT /api/ai/providers/:id`
- `POST /api/ai/providers/custom`
- `DELETE /api/ai/providers/:id`
- `POST /api/ai/providers/:id/models`
- `POST /api/ai/providers/:id/test`
- `POST /api/ai/compare`
- `POST /api/ai/playground`
- `GET /api/ai/routing` & `PUT /api/ai/routing`
