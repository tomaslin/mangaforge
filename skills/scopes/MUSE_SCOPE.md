---
name: muse-scope
scope: MUSE
description: Real-time zero-barrier multi-agent comic orchestration (MUSE)—deterministic O(1) continuity envelopes, Single-Variable-Per-Panel law, Action Vector & Prop Handoff tracking, and non-blocking visual streaming without bureaucratic critic loops.
---

# Image Scope: MUSE (Real-Time Zero-Barrier Orchestration)

Traditional multi-agent pipelines waste minutes pinging between Writer → Director → Critic → Rejection Retry, killing creative flow and starving real-time visual preview. **MUSE replaces blocking rejection loops with a deterministic forward-streaming state envelope** that locks visual continuity *before* pixel synthesis begins.

---

## Diagnosed Orchestration Flaws & Forward-Streaming Fixes

### 1. Flaw: Bureaucratic Critic Ping-Pong & Missing-Field Stalls
- **Guard — Silent O(1) Continuity Envelope:** Generation NEVER blocks when a script omits optional fields. Missing fields compile cleanly from series state:
  - `actNumber` → **70/20/10 Gamut Mask + Zero-Grey Shadow Hue + Color Hold Tint**
  - `pageNumber` → **Costume Wear State** (dry wool → humid flush → monsoon soaked → inside-out collar + lipstick smudge) + **Active Held Props**
  - `locationId` → **Top-Down Spatial Maquette + 180° Camera Axis + Bespoke Visual Hook**

### 2. Flaw: Overloaded Multi-Action Panels ("AI Soup")
- **Flaw:** Orchestrators often ask a single panel to perform 3 actions, introduce 2 rooms, deliver 4 speech bubbles, and switch weapons—producing tangled anatomy and crossed tails.
- **Guard — Single-Variable-Per-Panel Law:** Every panel changes **one primary dramatic beat** (either *Action Keyframe*, *Prop Handoff*, *Lens Reveal*, or *Spoken Pivot*) while holding spatial orientation (`screenLeft/screenRight`), lighting gamut, and costume wear steady.

### 3. Flaw: Broken Action Vectors & Teleporting Weapons/Props Across Cuts
- **Guard — Action Vector & Prop Handoff Chain:** Carry explicit directional state across gutters:
  - `actionVector`: Track continuous motion (`L→R lunge`, `FG→BG stair climb`, `High→Low drop`) so the next panel connects physically rather than reversing screen direction accidentally.
  - `propLedger`: Serialize `[Prop: signature + owner + hand (L/R/holstered/table)]` cleanly into each frame prompt so objects never vanish or mirror hands.

### 4. Real-Time Anti-Duplicate Dialogue & Instant Display
- Run a sub-millisecond deterministic pre-compile sanitizer (`dedupePageDialogue`, cap `≤ 2 bubbles/panel`, strip `Speaker:` prefixes, reserve clean sky zones) BEFORE invoking the renderer.
- Stream rendered pages straight to atomic disk files (`<pageId>.<ext>?v=<timestamp>`) and surface immediately in Viewer/Designer galleries—keeping vision/craft diagnostics strictly **advisory and optional**.
