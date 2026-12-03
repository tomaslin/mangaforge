---
name: muse-scope
scope: MUSE
description: Forward-streaming multi-agent orchestration for comics (MUSE): continuity state envelope, single-job panels, ledgers carried across cuts, bounded review, and non-blocking display.
---

# Scope: MUSE (orchestrated pipeline)

Writer → director → artist handoffs lose state and stall on critic loops. The aim is **forward streaming with a state envelope** and a **bounded** review, not an unbounded critic loop and not zero review.

## 1. State envelope (carried with every panel request)

```
act: <n> -> palette chord + shadow hue + accent
page/panel: <id> -> costume wear stage, active props (id, owner, hand, state)
location: <id> -> layout, compass, light source, hook
axis: <A screen-left, B screen-right>; travel vector: <e.g. left-to-right>
reading mode: LTR | RTL | scroll
render mode: native | composite
refs: <model sheets/location sheets with roles>
```
Missing fields are **inherited from the ledgers**, never invented. If a ledger is missing, create it, log it, continue.

## 2. Single-job panels

Each panel changes one primary thing (action, reveal, reaction, handoff, line). If the Director agent proposes more, split the panel.

## 3. Bounded review

- Review agent runs the self-check (SKILL.md section 6) once per candidate.
- Maximum repairs per panel = tier budget. Critical defects trigger repair; Major only if cheap.
- The review is advisory for display: artwork is always shown with a defect note; the user may ask for more passes.

## 4. Handoff contract

Writer outputs `beats` and `lines.json`; Director outputs `shot list` and `layout.json` (archetype IDs); Artist outputs panel images + prompts; Letterer outputs balloons (script) and `lines.json` is not modified; Packager outputs PDF/CBZ and cover set. Each agent reads, never rewrites, the previous agent's file except by logged change request.

## 5. Streaming and files

Write outputs atomically (`pNN.png` then update the manifest) and surface pages as they finish. Keep a manifest with page → file → version → defect notes.
