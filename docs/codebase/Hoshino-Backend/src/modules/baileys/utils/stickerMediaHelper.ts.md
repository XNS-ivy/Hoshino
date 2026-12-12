---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts`

**Source**: [stickerMediaHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 672
- **Symbols**: 14

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ResolvedStickerTarget` | `interface` | [L22-L27](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L22-L27) | `export interface ResolvedStickerTarget {` |
| `ResolvedSourceMedia` | `interface` | [L29-L34](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L29-L34) | `export interface ResolvedSourceMedia {` |
| `ResolvedLookupTarget` | `interface` | [L36-L40](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L36-L40) | `export interface ResolvedLookupTarget {` |
| `streamToBuffer` | `function` | [L42-L50](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L42-L50) | `async function streamToBuffer(` |
| `downloadEmbeddedStickerAudio` | `function` | [L52-L83](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L52-L83) | `async function downloadEmbeddedStickerAudio(` |
| `extractStickerFromProto` | `function` | [L85-L109](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L85-L109) | `function extractStickerFromProto(` |
| `resolveQuotedSticker` | `function` | [L114-L187](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L114-L187) | Resolves a replied WhatsApp sticker buffer along with any cached or embedded Sound Sticker audio track. |
| `resolveSourceMedia` | `function` | [L192-L282](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L192-L282) | Downloads media attached to the current message or the quoted reply matching allowed media types. |
| `normalizeLookupPhone` | `function` | [L287-L300](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L287-L300) | Normalizes a free-form phone input (including Indonesian '08...' local prefixes) into E.164 digits without '+'. |
| `resolveLookupTargetJid` | `function` | [L305-L357](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L305-L357) | Resolves a lookup target JID (and optional '@s.whatsapp.net' PN JID) from mentions, quoted reply, phone arg, or self. |
| `parseNewsletterTarget` | `function` | [L362-L364](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L362-L364) | Extracts invite code or '@newsletter' JID target from a WhatsApp Channel link or raw identifier. |
| `formatNewsletterSummary` | `function` | [L391-L394](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L391-L394) | Normalizes both flat 'NewsletterMetadata' and nested 'NewsletterCreateResponse' payloads into display text. |
| `formatUserBioSummary` | `function` | [L471-L479](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L471-L479) | Formats WhatsApp About/Bio ('fetchStatus') and optional Business Profile details cleanly. |
| `resolveAiMediaAttachments` | `function` | [L548-L553](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts#L548-L553) | Resolves direct or quoted image, sticker, audio/voice-note, PDF/text document, or short video into Gemini multimodal inline attachments or clean UTF-8 document text context. |
