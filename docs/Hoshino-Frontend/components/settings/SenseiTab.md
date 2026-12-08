---
tags: [memory, frontend, components, settings, bluearchive, sensei]
aliases: [SenseiTab]
updated: 2026-12-09
---

# `SenseiTab`

> **Source Code**: [SenseiTab.tsx](../../../../Hoshino-Frontend/src/components/settings/SenseiTab.tsx) (591 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Administrative Blue Archive player dashboard for inspecting registered Sensei profiles, granting/setting Pyroxenes via [[Hoshino-Frontend/components/settings/SenseiGrantPanel|SenseiGrantPanel]], viewing students & MomoTalk bonds and claiming Elephs via nested [[Hoshino-Frontend/components/settings/SenseiDetailModal|SenseiDetailModal]], and resetting individual Senseis. Shared helpers live in [[Hoshino-Frontend/components/settings/senseiHelpers|senseiHelpers]].

## Props & API Operations
- `SenseiTabProps`: `{ agentId: string; profiles: SenseiProfileItem[]; contacts?: ContactItem[]; loading: boolean; onRefresh: () => void; onShowToast: (type: "success" | "error", message: string) => void }`
- `handleGrantPyroxenes(userJid, amount, isSet?)`: Calls `PATCH /api/agents/:id/sensei/:userJid/pyroxenes` with `{ setAmount }` or `{ amount }` and refreshes selected inspection view.
- `inspectSensei(userJid)`: Calls `GET /api/agents/:id/sensei/:userJid` to load `profile`, `students`, `bonds`, and `elephSummary`.
- `handleClaimEleph(userJid, filter?)`: Calls `POST /api/agents/:id/sensei/:userJid/claim-eleph`.
- `handleDeleteSensei(userJid, name)`: Calls `DELETE /api/agents/:id/sensei/:userJid` after confirmation.
- Supports quick-grant targeting `"existing"` profile, saved `"contact"`, or `"custom"` JID/phone with live digit-normalized preview matching (`targetProfile`).
