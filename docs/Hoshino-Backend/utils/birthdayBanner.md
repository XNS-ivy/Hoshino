---
tags: [memory, backend, utils, sharp, bluearchive, birthday]
aliases: [birthdayBanner, Birthday Banner Generator]
updated: 2027-01-01
---

# `birthdayBanner.ts` — Dynamic Sharp Birthday Banner Compositor

> **Source**: [birthdayBanner.ts](../../../Hoshino-Backend/src/utils/birthdayBanner.ts)
> **Parent MOC**: [[Hoshino-Backend/utils/README|utils/README]] · **Task**: [[tasks/solved/TASK-057-student-birthday-announcements|TASK-057]]

## Role & Architectural Scope
Generates a single sharp-angled birthday announcement JPEG image using [[Hoshino-Backend/utils/imageProcessor|imageProcessor.ts]] (`sharp` on VPS/desktop, automatic `jimp` + `@resvg/resvg-wasm` fallback on Android `nodejs-mobile`):
- **1 student**: `1200×630` editorial card with student portrait, Sakura diagonal accent bar, date badge, and `+Pyroxenes` badge.
- **2 students**: `1280×630` combined dual-panel banner with slanted divider (e.g., Hina & Kisaki, Hanako & Saya).
- **3+ students**: widened horizontal multi-panel strip (`panelWidth × N`, capped around `2400px`) with angled dividers and individual nameplates.
- Gracefully renders a monogram SVG panel if remote SchaleDB artwork fetch fails.

## Key Exports
- `generateBirthdayBanner({ characters, rewardPyroxenes }): Promise<Buffer | null>`
