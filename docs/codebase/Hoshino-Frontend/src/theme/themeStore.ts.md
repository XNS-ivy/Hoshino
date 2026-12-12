---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-12
---

# `Hoshino-Frontend/src/theme/themeStore.ts`

**Source**: [themeStore.ts](../../../../../Hoshino-Frontend/src/theme/themeStore.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 71
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ThemeMode` | `type` | [L2-L5](../../../../../Hoshino-Frontend/src/theme/themeStore.ts#L2-L5) | Theme mode contract aligned with 'Hoshino Tokens' Dark/Light collections. |
| `listeners` | `function` | [L5-L21](../../../../../Hoshino-Frontend/src/theme/themeStore.ts#L5-L21) | `const listeners = new Set<() => void>()` |
| `readInitialTheme` | `function` | [L7-L21](../../../../../Hoshino-Frontend/src/theme/themeStore.ts#L7-L21) | `function readInitialTheme(): ThemeMode {` |
| `applyThemeToDocument` | `function` | [L25-L36](../../../../../Hoshino-Frontend/src/theme/themeStore.ts#L25-L36) | `function applyThemeToDocument(theme: ThemeMode): void {` |
| `getTheme` | `function` | [L38-L40](../../../../../Hoshino-Frontend/src/theme/themeStore.ts#L38-L40) | `export function getTheme(): ThemeMode {` |
| `setTheme` | `function` | [L42-L49](../../../../../Hoshino-Frontend/src/theme/themeStore.ts#L42-L49) | `export function setTheme(next: ThemeMode): void {` |
| `toggleTheme` | `function` | [L51-L55](../../../../../Hoshino-Frontend/src/theme/themeStore.ts#L51-L55) | `export function toggleTheme(): ThemeMode {` |
| `subscribeTheme` | `function` | [L57-L62](../../../../../Hoshino-Frontend/src/theme/themeStore.ts#L57-L62) | `export function subscribeTheme(listener: () => void): () => void {` |
| `isEditableEventTarget` | `function` | [L64-L70](../../../../../Hoshino-Frontend/src/theme/themeStore.ts#L64-L70) | `export function isEditableEventTarget(target: EventTarget \| null): boolean {` |
