---
name: stage-5-sequential-architecture
stage: 5
description: Designs each page - panel count, size as time, gutter types, reading flow for LTR and RTL, screen direction, page turns - using named layout archetypes, and decides between page-native rendering and panel-composite rendering.
---

# Stage 5: Page Architecture, Reading Flow & Render Mode

## 1. Page design principles

- **Panel size = time and weight.** Large = important or slow; small = quick or minor. Equal grids read as neutral and slow; vary sizes to show what matters.
- **Gutters:** narrow gutter = quick action to action; wide gutter = time passes; no gutter/bleed = timelessness or intense moment. Keep gutter width consistent within a tier unless you intend a change.
- **Panels per page:** 3-6 typical; 1-2 for splash or poster; up to 9 for dialogue-heavy or tense stretches. More panels = smaller faces = more engine errors.
- **McCloud transitions** (choose consciously): moment-to-moment, action-to-action, subject-to-subject, scene-to-scene, aspect-to-aspect, non-sequitur. Mix at least two types per page; heavy aspect-to-aspect makes a contemplative rhythm.
- **Page turn:** end right-hand pages (LTR) on a question, a half-glimpse or an unfinished action; reveal on the turn. For webtoon: use the scroll gap the same way.
- **Page rhythm:** see Stage 1 page budget; don't give every page the same grid.

## 2. Reading direction (previously unspecified)

| Mode | Panel order | Balloon order | Action direction | Notes |
|---|---|---|---|---|
| **LTR (Western)** | top-left → top-right → down | left to right, top to bottom | rightward = forward / progress | default |
| **RTL (manga)** | top-right → top-left → down | right to left, top to bottom | leftward = forward | Never mirror finished art blindly: text, scars, rings and asymmetry flip. Plan layout and screen direction in RTL from the start. |
| **Vertical scroll (webtoon)** | top to bottom | top to bottom | downward = progress | one panel visible at a time; use whitespace for time |

Write the mode into every page script. All "left/right" in scripts are SCREEN directions in the active reading mode.

## 3. Screen direction & the 180-degree rule (kept)

Keep the characters' screen positions and the direction of travel consistent across a sequence. A reversal needs a visible reason: a wide establishing shot, a neutral head-on/tail-on shot, or a deliberate power turn. Record in the page script: `A screen-left, B screen-right; travel: A→ to the right`. Re-state this in each panel line for engines that don't carry state.

## 4. Layout archetypes (named; geometry unambiguous)

Use the archetypes in `references/LAYOUT_ARCHETYPES.md` (e.g. `A1 three-tier`, `B2 big-top-two-below`, `C1 splash+inset`, `D3 widescreen-stack`, `E1 diagonal-cut`). Each gives panel rectangles in percent coordinates that the compose script can draw directly. Pick the archetype by the page's job (establish, talk, action, reveal, splash, quiet).

## 5. Render mode: choose per page

| Mode | How | Pros | Cons | Use when |
|---|---|---|---|---|
| **Page-native** | The engine draws the whole page, panels and all | fast, cohesive lighting | gutter and panel-border errors; faces small; text errors; hard to repair one panel | simple layouts (1-4 panels), engines scored reliable, Draft tier |
| **Panel-composite (recommended default for print)** | Render each panel at its exact aspect ratio, then assemble with `comic_compose.py` | exact gutters, per-panel regeneration, consistent lettering, translation-ready | more calls; lighting may vary across panels (fix with a shared palette/lighting line) | 5+ panels, diagonal or irregular layouts, Standard and Showpiece tiers |
| **Hybrid** | Native page for splash/poster pages; composite for the rest | best of both | mixed workflow | most books |

Decision rule: if a page has more than 4 panels OR needs an irregular border OR will be printed, use composite. Always render a panel at the aspect ratio of its final rectangle (nearest engine-supported ratio, then crop); never stretch.

## 6. Frame breakers and insets (kept, rationed)

Circular or rectangular insets for a macro detail; a limb, rain or SFX crossing a gutter for emphasis; use at most one frame-breaker per page. Overuse is a tic. Frame breakers are easy in composite mode (layer the cut-out) and unreliable in page-native mode.

## 7. Gaps this stage closes

- No reading direction (RTL/webtoon) spec; added with mirroring warning.
- No archetype library, so "panel architecture" strings were vague; added coordinates.
- No decision about page-native vs composite; added with rule.
- Page-turn engineering was one sentence; expanded.
