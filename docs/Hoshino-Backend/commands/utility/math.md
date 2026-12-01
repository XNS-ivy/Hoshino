---
tags: [memory, backend, commands, utility, math]
aliases: [math command, calc command, mathjs]
updated: 2026-12-01
---

# 🧮 `math` (`math.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/math.ts](../../../../Hoshino-Backend/src/commands/utility/math.ts)

> [!NOTE]
> Evaluates mathematical expressions via `mathjs` (`evaluate`, `round`) with Indonesian/human-friendly operator normalization.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `math`, `calc`, `mathjs`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `math <expression>`, `math help`, `calc 12 * 12`

## ⚙️ Execution Logic & Error Handling
- `help`: Lists `MATH_OPERATIONS` (`+`, `-`, `*`, `x`, `/`, `div`, `%`, `mod`, `^`, `sqrt()`, `akar()`, `cbrt()`, `nthRoot()`, trigonometry, logarithms, rounding, `!`, `abs()`, `gcd()`, `lcm()`, `max()`, `min()`, `mean()`, `pi`, `e`).
- Normalizes aliases (`x` -> `*`, `div` -> `/`, `mod` -> `%`, `akar` -> `sqrt`, `faktorial` -> `!`), evaluates via `evaluate()`, rejects `undefined`/`null`/`function` outputs, rounds non-integer numbers via `round(result, 10)`, and returns syntax error prompt on parse errors.
