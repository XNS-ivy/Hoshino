---
tags: [memory, frontend, components, modals, auth]
aliases: [AuthModal]
updated: 2026-12-01
---

# `AuthModal`

> **Source Code**: [AuthModal.tsx](../../../../Hoshino-Frontend/src/components/modals/AuthModal.tsx) (107 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Displays live WhatsApp linking credentials or socket preparation progress for a selected `Agent`.

## Props & Behavior
- `AuthModalProps`: `{ agent: Agent | null; onClose: () => void }` (returns `null` when `agent === null`).
- Branching render states:
  1. `agent.pairingCode` present → renders [[Hoshino-Frontend/components/modals/PairingCodeGuide|PairingCodeGuide]].
  2. `agent.qrCode` present (without `pairingCode`) → renders [[Hoshino-Frontend/components/modals/QRCodeGuide|QRCodeGuide]].
  3. Neither present → shows `"Already Connected!"` if `agent.status === "connected"`, otherwise `"Preparing Socket..."`.
