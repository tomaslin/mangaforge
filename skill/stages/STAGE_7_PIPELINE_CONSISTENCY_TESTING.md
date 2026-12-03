---
name: stage-7-pipeline-consistency-testing
stage: 7
description: Compiles panel prompts in a fixed order, renders with tiered candidate budgets, runs the self-check and defect triage before display, repairs with targeted edits, and logs defects honestly.
---

# Stage 7: Compile, Render, QA & Repair

The old stage promised "zero retry deadlocks" by removing verification. That removed the only thing that finds errors. The principle worth keeping is: **never hide artwork behind a blocking gate or an infinite loop.** The correction is: check BEFORE display with a bounded budget, repair what is cheap to repair, and report what remains.

## 1. Prompt compilation order (all engines)

Build each panel/page prompt in this order (engine scopes adjust length and wording):

1. **Medium + style rule** (from Stage 2 one-sentence rule; first 25-40 words)
2. **Palette + light** for this scene (named colors; key light temperature and shadow hue)
3. **Layout/format** (aspect ratio; for page-native: archetype description; for composite: single panel)
4. **Characters** (text anchor verbatim + reference role label) with screen positions
5. **Action line**: telling moment, drawable verb, eyeline, held props with hand + screen side
6. **Setting**: the location's visual hook + 2-3 specific objects + foreground layer
7. **Lettering instruction** (per strategy A/B/C; see Stage 6)
8. **Constraints** (short): "no extra text, no watermark, no logos" in engines that accept explicit exclusions; positive-only rephrasing for engines without negative guidance (see scope)

Keep **one idea per sentence**. Specific nouns before adjectives. Don't pad with quality words ("masterpiece, 8k, ultra detailed"): they push toward the generic average.

## 2. Silent continuity inheritance (kept, with limits)

If the script omits a field, inherit it from the ledgers: palette from the act's color script, costume from the wear ledger, props from the prop ledger, screen axis from the previous panel, location from the location bible. **Inheriting is allowed; inventing is not.** If a ledger entry is missing, create it, add it to the ledger, and continue.

## 3. Render budget by tier

See SKILL.md section 0. Candidate generation: render the budgeted number of candidates, compare them against the self-check, pick the best, and only show the winner (plus mention if the choice was close). For cover and poster pages, always generate multiple candidates.

## 4. Self-check and triage before display

Run the checklist in SKILL.md section 6. Classify each finding with `references/DEFECT_TRIAGE_AND_REPAIR.md`:

| Severity | Examples | Action |
|---|---|---|
| **Critical** | wrong character, misspelled word, phantom or duplicate balloon, extra limb/hand, panel border broken, prop in wrong hand on a plot-critical beat | Repair or regenerate within budget; if still failing, show and name it |
| **Major** | tangent on hero panel, off-palette cast, drifted costume, weak eyeline | Repair if cheap (targeted edit); otherwise note |
| **Minor** | small background inconsistency, slightly soft texture | Note only in Showpiece; ignore otherwise |

**Repair order:** (1) targeted edit/inpaint of the region with an explicit "change only X, preserve everything else" prompt; (2) regenerate the panel with the failing constraint moved to the first sentence; (3) switch render mode (page-native → composite) or lettering strategy (in-model → composite); (4) simplify the panel (one job, fewer figures). Each step counts against the tier budget.

## 5. Calibration page (per engine, per project)

Before a long book, render one **calibration page**: three panels, two characters with model sheets as references, one held prop crossing hands, one 10-word balloon, one SFX. Score it against the checklist. Use the result to set that engine's `lettering strategy`, `panels per image` and `reference count` for the project. This replaces unverified claims in earlier scope files with project-specific evidence.

## 6. Logging and delivery

Keep a defect log (page, panel, severity, status). In the reply, present each page with at most one line of note. Do not claim perfection. File naming: `p01.png`, `p02.png`, ... `cover_front.png`, `cover_back.png`, `title_page.png`; keep `lines.json`, `layout.json`, and prompts alongside.

## 7. Gaps this stage closes

- No verification at all ("zero gates"): now a bounded pre-display check with repair recipes.
- No candidate/selection policy: added tiers.
- No calibration: added.
- Prompt order differed by engine; now a single canonical order with engine adjustments.
- "Quality words" padding discouraged.
