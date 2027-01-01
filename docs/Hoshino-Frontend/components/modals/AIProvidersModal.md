---
tags: [memory, frontend, modal, ai, playground]
aliases: [AIProvidersModal, AI Studio Modal, AiPlaygroundTab]
updated: 2027-01-01
---

# `AIProvidersModal.tsx` — AI Studio, Benchmark & Live Chatbot Playground

> **Source**: [AIProvidersModal.tsx](../../../../Hoshino-Frontend/src/components/modals/AIProvidersModal.tsx)
> **Subcomponents**: [AiProviderCard.tsx](../../../../Hoshino-Frontend/src/components/modals/ai/AiProviderCard.tsx) · [AiRoutingTab.tsx](../../../../Hoshino-Frontend/src/components/modals/ai/AiRoutingTab.tsx) · [AiBenchmarkTab.tsx](../../../../Hoshino-Frontend/src/components/modals/ai/AiBenchmarkTab.tsx) · [AiPlaygroundTab.tsx](../../../../Hoshino-Frontend/src/components/modals/ai/AiPlaygroundTab.tsx)
> **Parent MOC**: [[Hoshino-Frontend/components/modals/README|modals/README]] · **Task**: [[tasks/solved/TASK-058-multi-provider-ai-and-model-tester|TASK-058]]

Launched from [[Hoshino-Frontend/components/dashboard/Navbar|Navbar.tsx]] (`AI Studio`). Provides 4 `SharpTabs`:
1. **Providers**: encrypted masked API key CRUD, priority, custom OpenAI-compatible endpoints, `Fetch Models`, quick test.
2. **Routing**: per-capability provider/model selection (`chat`, `vision`, `audio`, `utility`) + active failover order.
3. **Benchmark**: single-provider Quality Suite (Indonesian, JSON, Hoshino Persona) & side-by-side compare (up to 4 models).
4. **Playground**: interactive multi-turn chatbot tester with provider/model selector (or `Auto Router`), persona/mode switcher, temperature slider, latency/tokens/mood/action metadata, Copy & Clear controls.
