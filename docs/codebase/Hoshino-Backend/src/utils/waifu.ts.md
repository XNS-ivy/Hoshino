---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/utils/waifu.ts`

**Source**: [waifu.ts](../../../../../Hoshino-Backend/src/utils/waifu.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 158
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `nekos` | `export` | [L6-L19](../../../../../Hoshino-Backend/src/utils/waifu.ts#L6-L19) | `export const nekos = new NekosAPI()` |
| `WaifuImage` | `interface` | [L8-L19](../../../../../Hoshino-Backend/src/utils/waifu.ts#L8-L19) | `export interface WaifuImage {` |
| `ALL_TAGS` | `function` | [L21-L42](../../../../../Hoshino-Backend/src/utils/waifu.ts#L21-L42) | `export const ALL_TAGS: TagNames[] = Object.keys(Tags).filter((k) =>` |
| `NSFW_TAGS` | `export` | [L25-L42](../../../../../Hoshino-Backend/src/utils/waifu.ts#L25-L42) | `export const NSFW_TAGS: TagNames[] = [` |
| `resolveTag` | `function` | [L49-L55](../../../../../Hoshino-Backend/src/utils/waifu.ts#L49-L55) | `export function resolveTag(input: string): TagNames \| undefined {` |
| `getImageUrl` | `function` | [L57-L59](../../../../../Hoshino-Backend/src/utils/waifu.ts#L57-L59) | `export function getImageUrl(img: WaifuImage): string {` |
| `downloadAndConvertImage` | `function` | [L61-L71](../../../../../Hoshino-Backend/src/utils/waifu.ts#L61-L71) | `export async function downloadAndConvertImage(url: string): Promise<Buffer> {` |
| `tagToSlug` | `function` | [L75-L77](../../../../../Hoshino-Backend/src/utils/waifu.ts#L75-L77) | `export function tagToSlug(tag: TagNames \| string): string {` |
| `fetchRandomImageFromApi` | `function` | [L79-L82](../../../../../Hoshino-Backend/src/utils/waifu.ts#L79-L82) | `export async function fetchRandomImageFromApi(options: {` |
| `getRandomWaifu` | `function` | [L109-L112](../../../../../Hoshino-Backend/src/utils/waifu.ts#L109-L112) | `export async function getRandomWaifu(options: {` |
| `buildWaifuCaption` | `function` | [L128-L155](../../../../../Hoshino-Backend/src/utils/waifu.ts#L128-L155) | `export function buildWaifuCaption(` |
