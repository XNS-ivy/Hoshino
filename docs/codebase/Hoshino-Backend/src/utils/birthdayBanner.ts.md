---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/utils/birthdayBanner.ts`

**Source**: [birthdayBanner.ts](../../../../../Hoshino-Backend/src/utils/birthdayBanner.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 328
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `escapeXml` | `function` | [L9-L16](../../../../../Hoshino-Backend/src/utils/birthdayBanner.ts#L9-L16) | `function escapeXml(raw: string): string {` |
| `getInitials` | `function` | [L18-L23](../../../../../Hoshino-Backend/src/utils/birthdayBanner.ts#L18-L23) | `function getInitials(name: string): string {` |
| `buildFallbackPortraitSvg` | `function` | [L25-L45](../../../../../Hoshino-Backend/src/utils/birthdayBanner.ts#L25-L45) | `function buildFallbackPortraitSvg(` |
| `fetchCharacterPortrait` | `function` | [L47-L62](../../../../../Hoshino-Backend/src/utils/birthdayBanner.ts#L47-L62) | `async function fetchCharacterPortrait(` |
| `buildSingleBannerOverlaySvg` | `function` | [L64-L131](../../../../../Hoshino-Backend/src/utils/birthdayBanner.ts#L64-L131) | `function buildSingleBannerOverlaySvg(` |
| `buildMultiBannerOverlaySvg` | `function` | [L133-L139](../../../../../Hoshino-Backend/src/utils/birthdayBanner.ts#L133-L139) | `function buildMultiBannerOverlaySvg(params: {` |
| `generateBirthdayBanner` | `function` | [L231-L234](../../../../../Hoshino-Backend/src/utils/birthdayBanner.ts#L231-L234) | Generates a single dynamic birthday announcement banner image for 1, 2, or 3+ students. - 1 student: '1200×630' editorial card with sharp parallelogram overlay - 2 students: '1280×630' combined dual-panel card (e.g., Hina & Kisaki) - 3+ students: widened horiz |
