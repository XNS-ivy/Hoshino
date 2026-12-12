---
tags: [memory, backend, utils, image, sharp, jimp, wasm, android]
aliases: [ImageProcessor, imageProcessor.ts]
updated: 2026-12-11
---

# 🖼️ Portable Image Pipeline Adapter (`src/utils/imageProcessor.ts`)

> **Source Code**: [imageProcessor.ts](../../../Hoshino-Backend/src/utils/imageProcessor.ts)
> **Directory MOC**: [[Hoshino-Backend/utils/README|Backend Utilities MOC]]

## Role & Architectural Scope
Replaces direct top-level `import sharp from "sharp"` calls across 11 backend files with a lazy dual-backend `ImagePipeline`, routing desktop/VPS traffic through native `libvips` (`sharp`) while running cleanly inside Android `libnode.so` containers via `jimp` + `@resvg/resvg-wasm` + `ffmpeg`.

## Pipeline Capabilities (`processImage(input, options?)`)
- **Canvas & SVG Support**: Handles `{ create: ... }` blank images and SVG XML (`<svg`, `<?xml`) via WASM `Resvg` (`index_bg.wasm`), powering `.qc`, `.brat`, and MomoTalk cards on Android.
- **Pure-JS WebP Header Sniffer**: Parses RIFF `VP8`/`VP8L`/`VP8X`/`ANIM`/`ANMF` chunks for animated sticker `.metadata()` detection without `sharp`.
- **Transforms & Masks**: Implements `.resize({ fit: "cover" | "contain" | "inside" | "fill", withoutEnlargement })`, `.extract()`, `.blur()`, `.composite([{ blend: "dest-in" | "over" }])`, `.png()`, `.jpeg()`, `.webp()`, and `.gif()`.
