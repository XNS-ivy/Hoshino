---
tags: [memory, frontend, theme, dark-light]
aliases: [Frontend Theme Store MOC]
updated: 2026-12-09
---

# 🎨 Frontend Theme Store (`src/theme/`)

> **Source Directory**: [Hoshino-Frontend/src/theme](../../../Hoshino-Frontend/src/theme/)
> **Parent Index**: [[Hoshino-Frontend/README|Frontend Root MOC]] · **CSS Tokens**: [tokens.css](../../../Hoshino-Frontend/src/styles/tokens.css)

| File | Responsibility | Source |
| :--- | :--- | :--- |
| `themeStore.ts` | Persisted `hoshino.theme` (`dark` \| `light`) external store updating `document.documentElement.dataset.theme` plus editable-target keyboard guard | [themeStore.ts](../../../Hoshino-Frontend/src/theme/themeStore.ts) |
| `useTheme.ts` | `useTheme()` (`useSyncExternalStore`) hook and `useGlobalThemeShortcut()` binding `Shift+T` outside text inputs | [useTheme.ts](../../../Hoshino-Frontend/src/theme/useTheme.ts) |
