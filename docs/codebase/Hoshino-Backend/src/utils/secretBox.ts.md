---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/utils/secretBox.ts`

**Source**: [secretBox.ts](../../../../../Hoshino-Backend/src/utils/secretBox.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 117
- **Symbols**: 4

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `resolveMasterKey` | `function` | [L25-L61](../../../../../Hoshino-Backend/src/utils/secretBox.ts#L25-L61) | Resolves the 32-byte AES-256-GCM master key for encrypting stored AI provider API keys. Priority: 'HOSHINO_SETTINGS_KEY' env var -> persistent auto-generated key in 'HOSHINO_DATA_DIR' (stored outside Android OTA Slot A/B so keys survive app updates). |
| `encryptSecret` | `function` | [L66-L76](../../../../../Hoshino-Backend/src/utils/secretBox.ts#L66-L76) | Encrypts a plaintext API key using AES-256-GCM ('v1:<ivHex>:<tagHex>:<cipherHex>'). |
| `decryptSecret` | `function` | [L82-L105](../../../../../Hoshino-Backend/src/utils/secretBox.ts#L82-L105) | Decrypts an AES-256-GCM payload created by 'encryptSecret()'. Returns 'null' if the payload is malformed or cannot be verified with the active key. |
| `maskApiKey` | `function` | [L110-L116](../../../../../Hoshino-Backend/src/utils/secretBox.ts#L110-L116) | Produces a safe masked display preview for API keys (never reveals the secret body). |
