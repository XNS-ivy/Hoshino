---
tags: [memory, backend, utils, security, ai, vault]
aliases: [secretBox, AI Key Vault Encryption]
updated: 2027-01-01
---

# `secretBox.ts` — AES-256-GCM Secret Vault Helper

> **Source**: [secretBox.ts](../../../Hoshino-Backend/src/utils/secretBox.ts)
> **Parent MOC**: [[Hoshino-Backend/utils/README|utils/README]] · **Task**: [[tasks/solved/TASK-058-multi-provider-ai-and-model-tester|TASK-058]]

## Role & Exports
Encrypts/decrypts multi-provider AI API keys stored in PostgreSQL/PGlite (`v1:<iv>:<tag>:<cipher>`). Uses `HOSHINO_SETTINGS_KEY` when set or persists an auto-generated 32-byte key in `${HOSHINO_DATA_DIR || "./data"}/.hoshino_vault_key` (outside Android OTA Slot A/B).
- `encryptSecret(plaintext: string): string`
- `decryptSecret(payload?: string | null): string | null`
- `maskApiKey(raw?: string | null): string | null`
