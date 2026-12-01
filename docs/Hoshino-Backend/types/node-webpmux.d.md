---
tags: [memory, backend, types, webp, sticker]
aliases: [node-webpmux Ambient Declaration]
updated: 2026-12-01
---

# `node-webpmux.d.ts`

> **Source Code**: [node-webpmux.d.ts](../../../Hoshino-Backend/src/types/node-webpmux.d.ts) (20 lines)
> **Directory MOC**: [[Hoshino-Backend/types/README|Backend Types MOC]]

## Role & Architectural Scope
Ambient TypeScript module declaration for `"node-webpmux"` used when reading, muxing, and embedding WhatsApp EXIF sticker metadata in [[Hoshino-Backend/utils/sticker|Sticker Utility]].

## Declared Module Exports (`declare module "node-webpmux"`)
- `class Image`:
  - Fields: `width: number`, `height: number`, `exif: Buffer | null`
  - Methods: `load(data: Buffer | string): Promise<void>`, `save(path: string | null): Promise<Buffer>`, `demux(path: string, options?: { frame?: number }): Promise<void>`, `replaceFrame(index: number, path: string): Promise<void>`
  - Static helper: `Image.generateFrame(options: { path?: string; buffer?: Buffer }): unknown`
- Constants: `TYPE_LOSSY: number`, `TYPE_LOSSLESS: number`, `TYPE_EXTENDED: number`.
