---
tags: [android, llm, triage, offline, diagnostics]
aliases: [OfflineLogTriageAnalyzer, OfflineTriageReport, TriageRemediationAction]
updated: 2026-12-11
---

# 🩺 `OfflineLogTriageAnalyzer.kt` — Hybrid Offline Container Log Triage

> **Source**: [OfflineLogTriageAnalyzer.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt)
> **UI Sheet**: `LocalLogTriageSheet.kt` ([[android/ui/README|Compose UI]])

## Role & Pipeline
Runs completely inside the UI process even when the `:container` Node.js runtime fails to boot:
1. **`classifyDeterministic(state)`**: Scans the last 80 log lines + status message + `ContainerDirectoriesSnapshot` + `OtaState` for `EADDRINUSE`, `ENOMEM`, `MISSING_LIBNODE`, `SLOT_BOOT_FAILURE`, `PGLITE_STORAGE_WARN`, or `HEALTH_CHECK_OK`, extracting matched log evidence and selecting primary/secondary `TriageRemediationAction`s (`SWITCH_PORT`, `FORCE_CLEAN_RESTART`, `ROLLBACK_SLOT`, `UNLOAD_LLM_AND_RESTART`, `OPEN_OTA_HUB`).
2. **`buildRedactedExcerpt()`**: Scrubs phone numbers (`[PHONE]`) and emails (`[EMAIL]`) cleanly up to `1600` chars.
3. **`analyze(context, state, preferLocalLlm)`**: When a local GGUF model & compiled `llama.cpp` JNI are available, enriches the diagnosis summary via [[android/llm/LlamaEngine|LlamaEngine]] before rendering inside `LocalLogTriageSheet`.
