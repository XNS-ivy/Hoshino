---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts`

**Source**: [stickerMediaHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 662
- **Symbols**: 14

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ResolvedStickerTarget` | `interface` | [L21-L26](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L21-L26) | `export interface ResolvedStickerTarget {` |
| `ResolvedSourceMedia` | `interface` | [L28-L33](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L28-L33) | `export interface ResolvedSourceMedia {` |
| `ResolvedLookupTarget` | `interface` | [L35-L39](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L35-L39) | `export interface ResolvedLookupTarget {` |
| `streamToBuffer` | `function` | [L41-L49](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L41-L49) | `async function streamToBuffer(` |
| `downloadEmbeddedStickerAudio` | `function` | [L51-L82](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L51-L82) | `async function downloadEmbeddedStickerAudio(` |
| `extractStickerFromProto` | `function` | [L84-L102](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L84-L102) | `function extractStickerFromProto(` |
| `resolveQuotedSticker` | `function` | [L107-L177](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L107-L177) | Resolves a replied WhatsApp sticker buffer along with any cached or embedded Sound Sticker audio track. |
| `resolveSourceMedia` | `function` | [L182-L272](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L182-L272) | Downloads media attached to the current message or the quoted reply matching allowed media types. |
| `normalizeLookupPhone` | `function` | [L277-L290](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L277-L290) | Normalizes a free-form phone input (including Indonesian '08...' local prefixes) into E.164 digits without '+'. |
| `resolveLookupTargetJid` | `function` | [L295-L347](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L295-L347) | Resolves a lookup target JID (and optional '@s.whatsapp.net' PN JID) from mentions, quoted reply, phone arg, or self. |
| `parseNewsletterTarget` | `function` | [L352-L354](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L352-L354) | Extracts invite code or '@newsletter' JID target from a WhatsApp Channel link or raw identifier. |
| `formatNewsletterSummary` | `function` | [L381-L384](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L381-L384) | Normalizes both flat 'NewsletterMetadata' and nested 'NewsletterCreateResponse' payloads into display text. |
| `formatUserBioSummary` | `function` | [L461-L469](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L461-L469) | Formats WhatsApp About/Bio ('fetchStatus') and optional Business Profile details cleanly. |
| `resolveAiMediaAttachments` | `function` | [L538-L543](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L538-L543) | Resolves direct or quoted image, sticker, audio/voice-note, PDF/text document, or short video into Gemini multimodal inline attachments or clean UTF-8 document text context. |
