---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt`

**Source**: [OfflineLogTriageAnalyzer.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 205
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `TriageRemediationAction` | `class` | [L9-L15](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt#L9-L15) | `enum class TriageRemediationAction {` |
| `OfflineTriageReport` | `class` | [L17-L27](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt#L17-L27) | `data class OfflineTriageReport(` |
| `OfflineLogTriageAnalyzer` | `object` | [L34-L204](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt#L34-L204) | Idea 4 Offline Kotlin Log Triage Engine ('SEC-AND-05'). Executes cleanly even when ':container' (Node.js / WebUI) failed to boot by combining deterministic fault signature matching with optional on-device 'llama.cpp' reasoning. |
| `analyze` | `fun` | [L36-L77](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt#L36-L77) | `suspend fun analyze(` |
| `classifyDeterministic` | `fun` | [L82-L192](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt#L82-L192) | Pure deterministic fault classifier (runs offline with zero native dependencies). |
| `evidenceMatching` | `fun` | [L89-L101](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt#L89-L101) | `fun evidenceMatching(vararg needles: String): List<String> {` |
| `buildRedactedExcerpt` | `fun` | [L194-L203](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/llm/OfflineLogTriageAnalyzer.kt#L194-L203) | `fun buildRedactedExcerpt(logs: List<ContainerLogEntry>, statusMessage: String): String {` |
