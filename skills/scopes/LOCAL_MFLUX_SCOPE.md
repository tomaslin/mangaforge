---
name: local-mflux-scope
scope: LOCAL (MFLUX)
description: Hardened single-pass safeguards for local Apple-Silicon MFLUX / Z-Image-Turbo (S3-DiT) and FLUX pipelines—eliminating CFG=0 negative leakage, late-panel word-budget truncation, token saturation mud, text/bubble gibberish, and multi-panel character/prop drift.
---

# Image Scope: LOCAL (MFLUX / Z-Image-Turbo / FLUX.1-dev)

Local distilled DiT architectures (`Z-Image-Turbo`, `FLUX.1-schnell`, quantized `MFLUX` 4-bit/8-bit) behave fundamentally differently from chat-guided models. Failing to account for **`CFG = 0.0–1.0` mechanics, early-token attention decay, and multi-panel spatial collapse** produces grey mush, mutated hands, and truncated final panels.

---

## Diagnosed System Flaws & Mandatory Mitigations

### 1. The `CFG = 0` / `1.0` "Pink Elephant" Negative Prompt Trap
- **Flaw:** `Z-Image-Turbo` and low-CFG `FLUX` pipelines lack an unconditioned negative pass. Negative phrases (`"no grey shadows, not CalArts, zero UI, without beard"`) either vanish completely OR activate the banned tokens inside cross-attention—literally spawning grey blobs, extra UI boxes, or cartoon faces!
- **Guard:** Strip **100% of negations** (`no`, `zero`, `not`, `never`, `without`, `avoid`) from non-quoted prose and rewrite every rule affirmatively:
  - *Broken:* `"No neutral grey shadows, no flat digital anime"`
  - *Robust:* `"Deep midnight cobalt shadows cast by molten marigold lanterns, crimson puddle bounce glow beneath cheekbones, coarse Alberto Breccia dip-pen ink cross-hatching, Moebius watercolor wash"`

### 2. Early-Token Attention Decay (T5 / CLIP Order Rule)
- **Flaw:** `FLUX` and `S3-DiT` weigh the **first 60–90 tokens** heavily and suffer steep style decay if you describe room furniture before locking the art medium and palette.
- **Guard:** Always lock prompt order rigidly:
  1. `Medium + Style Lineage + Layout Grid` (first 25 words!)
  2. `70/20/10 Colored Shadow Palette + Lighting` (next 30 words!)
  3. `Immutable Character + Held Prop Anchor Tokens` (concise exact strings!)
  4. `Panel-by-Panel Peak Keyframe Actions`

### 3. Proportional Multi-Panel Budgeting (Zero Final-Panel Truncation!)
- **Flaw:** Naive `trimToWordBudget(fullText, 310)` slices raw text from the end—completely **deleting Panel 3 and Panel 4** on dense pages! Furthermore, asking 4-bit `MFLUX` to render a dense 4-panel grid with tiny faces and long speech bubbles triggers "stitched border collapse", scrambled proportions, and garbled pseudo-English text.
- **Guard (Proportional Compiler + Panel-Density Cap):**
  - Allocate word budget **proportionally across all panels** so Panel 4 receives the exact same descriptive clarity as Panel 1 (total prompt strictly **≤ 305 words**).
  - Keep **Page-Mode MFLUX** to **1–3 bold panels** with crisp gutter separation (`2x1` or `three horizontal tiers`) OR switch automatically to **Single-Panel Hero Keyframe Mode** (`896x1152` or `1344x768`, clean multiple-of-64 dimensions) when action/props get dense—compositing clean vector bubbles afterward!

### 4. Character, Weapon/Prop & Bubble Hallucination Guards
- **Prop/Hand Drift Guard:** Repeat each active weapon or prop's concise signature + hand (`"scarred right hand gripping chipped brass lantern"`) directly inside each panel where it appears.
- **Typography & Bubble Guard:** Quantized 4-bit `MFLUX` garbles multi-sentence balloons and spawns **duplicate ghost bubbles**. Limit in-image text strictly to **1–3 word perspective calligraphy SFX (`CLACK!`, `SKID`)** or a **single ≤ 4-word crisp balloon**; leave calm upper shadow sky for crisp vector lettering.
- **Inference Defaults:** `Z-Image-Turbo` → `4–9 steps, CFG 0.0–1.0, fixed seed per sequence`; `FLUX.1-dev` → `20–28 steps, guidance 3.5`; lock style/character sheets via `Kontext / IP-Adapter / LoRA` when available.

---

## Pre-Dispatch Affirmative Check (`LOCAL MFLUX`)
- [ ] Zero negations (`no`, `zero`, `not`, `never`, `without`, `avoid`) in non-quoted prose.
- [ ] Style & colored-shadow lighting appear in the **first 55 words**.
- [ ] Every panel (1..N) survives inside `≤ 310` words via **proportional per-panel truncation**—no dropped final panels.
- [ ] Held props/weapons name exact side (`left/right hand`) + consistent visual tag; dialogue clamped cleanly (`≤ 4 words` or reserved negative sky).
