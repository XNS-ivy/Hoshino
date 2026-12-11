---
tags: [memory, frontend, components, modals, auth, pairing]
aliases: [PairingCodeGuide]
updated: 2026-12-11
---

# `PairingCodeGuide`

> **Source Code**: [PairingCodeGuide.tsx](../../../../Hoshino-Frontend/src/components/modals/PairingCodeGuide.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Displays an 8-digit WhatsApp phone-number pairing code with a clipboard copy button and step-by-step phone instructions inside [[Hoshino-Frontend/components/modals/AuthModal|AuthModal]].

## Props & Behavior
- `PairingCodeGuideProps`: `{ pairingCode: string }`
- Copies `pairingCode` via `copyTextToClipboard(pairingCode)` from [[Hoshino-Frontend/utils/clipboard|clipboard.ts]] so copying succeeds on both HTTPS/`localhost` and plain HTTP LAN origins (`http://<LAN-IP>:3041`) without throwing `TypeError`.
- Tracks `copyState: "idle" | "copied" | "failed"` (cleaning up pending timers on unmount), showing `"Copied to clipboard"` (`2000ms`) on success or a non-crashing `.modal-alert--amber` manual-copy prompt (`3500ms`) if clipboard access is blocked.
