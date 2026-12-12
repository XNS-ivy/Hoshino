---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/imageProcessor.ts`

**Source**: [imageProcessor.ts](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 510
- **Symbols**: 25

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ImageMetadata` | `interface` | [L11-L17](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L11-L17) | `export interface ImageMetadata {` |
| `CreateImageOptions` | `interface` | [L19-L26](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L19-L26) | `export interface CreateImageOptions {` |
| `SharpInputOptions` | `interface` | [L28-L32](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L28-L32) | `export interface SharpInputOptions {` |
| `ResizeOptions` | `interface` | [L34-L41](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L34-L41) | `export interface ResizeOptions {` |
| `ExtractRegion` | `interface` | [L43-L48](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L43-L48) | `export interface ExtractRegion {` |
| `CompositeLayer` | `interface` | [L50-L55](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L50-L55) | `export interface CompositeLayer {` |
| `OpStep` | `type` | [L57-L58](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L57-L58) | `type OpStep =` |
| `SharpFactory` | `type` | [L67-L88](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L67-L88) | `type SharpFactory = typeof sharp` |
| `loadNativeSharp` | `function` | [L74-L88](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L74-L88) | `async function loadNativeSharp(): Promise<SharpFactory \| null> {` |
| `loadResvgCtor` | `function` | [L90-L126](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L90-L126) | `async function loadResvgCtor(): Promise<` |
| `isSvgBuffer` | `function` | [L128-L131](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L128-L131) | `function isSvgBuffer(buf: Buffer): boolean {` |
| `isWebpBuffer` | `function` | [L133-L139](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L133-L139) | `function isWebpBuffer(buf: Buffer): boolean {` |
| `sniffWebpMetadata` | `function` | [L141-L174](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L141-L174) | `function sniffWebpMetadata(buf: Buffer): ImageMetadata {` |
| `transcodeWithFfmpeg` | `function` | [L176-L202](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L176-L202) | `async function transcodeWithFfmpeg(` |
| `decodeToJimp` | `function` | [L204-L250](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L204-L250) | `async function decodeToJimp(` |
| `ImagePipeline` | `class` | [L256-L499](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L256-L499) | Fluent image transformation pipeline compatible with 'sharp(...)', automatically falling back to '@resvg/resvg-wasm' + 'jimp' + 'ffmpeg' inside Android 'libnode.so' containers. |
| `ImagePipeline.extract` | `method` | [L299-L302](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L299-L302) | `public extract(region: ExtractRegion): this {` |
| `ImagePipeline.blur` | `method` | [L304-L307](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L304-L307) | `public blur(sigma?: number): this {` |
| `ImagePipeline.composite` | `method` | [L309-L312](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L309-L312) | `public composite(layers: CompositeLayer[]): this {` |
| `ImagePipeline.png` | `method` | [L314-L318](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L314-L318) | `public png(options?: Record<string, unknown>): this {` |
| `ImagePipeline.jpeg` | `method` | [L320-L320](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L320-L320) | `public jpeg(options?: { quality?: number }): this {` |
| `ImagePipeline.gif` | `method` | [L334-L338](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L334-L338) | `public gif(options?: Record<string, unknown>): this {` |
| `ImagePipeline.metadata` | `method` | [L340-L378](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L340-L378) | `public async metadata(): Promise<ImageMetadata> {` |
| `ImagePipeline.toBuffer` | `method` | [L380-L498](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L380-L498) | `public async toBuffer(): Promise<Buffer> {` |
| `processImage` | `function` | [L504-L509](../../../../../Hoshino-Backend/src/utils/imageProcessor.ts#L504-L509) | Creates a portable image pipeline routed to 'sharp' on desktop/VPS servers and 'jimp' + 'resvg-wasm' + 'ffmpeg' on Android. |
