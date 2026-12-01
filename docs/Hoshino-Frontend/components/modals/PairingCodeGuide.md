---
tags: [memory, frontend, components, modals, auth, pairing]
aliases: [PairingCodeGuide]
updated: 2026-12-01
---

# `PairingCodeGuide`

> **Source Code**: [PairingCodeGuide.tsx](../../../../Hoshino-Frontend/src/components/modals/PairingCodeGuide.tsx) (68 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Displays an 8-digit WhatsApp phone-number pairing code with a clipboard copy button and step-by-step phone instructions inside [[Hoshino-Frontend/components/modals/AuthModal|AuthModal]].

## Props & Behavior
- `PairingCodeGuideProps`: `{ pairingCode: string }`
- Copies `pairingCode` via `navigator.clipboard.writeText(pairingCode)` and displays temporary `copied` checkmark state for `2000ms`.
