---
name: comic-craft-and-production
description: Turns a raw idea into a finished, distinctive comic - brief, story, art direction, character and location model sheets, page layouts, lettering, front cover, back cover, title page and print/web packaging - using any image engine (local FLUX/Z-Image via MFLUX, Google AI Studio Gemini image models, ChatGPT/OpenAI gpt-image models, MUSE). Use whenever the user wants a comic, graphic novel, manga, webcomic, comic cover, storyboard pages or "idea to comic", wants to improve or continue one, or asks for comic prompts for an image model, even if they never say "skill". Built around anti-slop specificity, continuity ledgers, a real QA loop and a cover pipeline.
---

# Comic Craft & Production (v2)

Goal: a comic that could only have come from THIS idea. Not the statistical average of every comic prompt. Everything below serves that, in this order of precedence when rules collide:

1. **Safety, IP and likeness limits** (section 8)
2. **The user's explicit requests** (format, style, length, engine, language)
3. **Story clarity** (a reader can tell who, where, what just happened)
4. **Continuity** (faces, props, costume, screen direction)
5. **Distinctiveness** (the Specificity Ladder, anti-slop audit)
6. **Engine tuning** (scopes)
7. **House style defaults** (only if the user and the idea give no signal)

If two rules fight, the lower-numbered one wins. State the trade-off in one line to the user instead of silently picking.

---

## 0. How to run this skill

**Never stall on questions.** If the idea is thin, make decisions, list them as "Assumptions" in the Production Sheet (up to 6 lines), and proceed. Ask at most ONE question, only if the answer would change the whole project (e.g. the user said "comic" but gave no subject at all).

**Pick a Quality Tier** (default = Standard; the user can say "quick" or "showpiece"):

| Tier | Use when | Candidates per page | Candidates for cover / poster page | QA |
|---|---|---|---|---|
| **Draft** | "quick", "rough", thumbnails | 1 | 2 | Self-check list only (section 6, items marked *) |
| **Standard** (default) | normal requests | 1, repair if a Critical defect | 3 | Full self-check; repair Critical and Major defects (one pass) |
| **Showpiece** | "best possible", print, portfolio | 2 | 4 | Full self-check, up to 2 repair passes, thumbnail test, print preflight |

Rendering is never hidden behind a gate: show every produced image. QA happens BEFORE you present it (you may silently regenerate on a Critical defect within the tier's budget), and any known remaining defect is named in one line next to the image. Do not claim "zero errors" about AI-rendered pages.

---

## 1. The pipeline (9 stages)

| # | Stage | Output artifact | Manual |
|---|---|---|---|
| 0 | Intake & Brief | Production Sheet (the "cover sheet" for the whole project) | [`STAGE_0_INTAKE_AND_BRIEF.md`](./stages/STAGE_0_INTAKE_AND_BRIEF.md) |
| 1 | Story Engine & Structure | Beat sheet, page budget, logline | [`STAGE_1_STORY_ENGINE_SUBTEXT.md`](./stages/STAGE_1_STORY_ENGINE_SUBTEXT.md) |
| 2 | World & Art Direction | Style DNA, palette per act, location bible | [`STAGE_2_WORLDBUILDING_ART_DIRECTION.md`](./stages/STAGE_2_WORLDBUILDING_ART_DIRECTION.md) |
| 3 | Characters, Props & Acting | Model sheets (rendered), ledgers | [`STAGE_3_CHARACTER_VISUAL_ACTING.md`](./stages/STAGE_3_CHARACTER_VISUAL_ACTING.md) |
| 4 | Staging & Shot Design | Shot list with moment choice | [`STAGE_4_BEATBOARDING_CINEMATOGRAPHY.md`](./stages/STAGE_4_BEATBOARDING_CINEMATOGRAPHY.md) |
| 5 | Page Architecture | Layout per page, reading flow, page turns | [`STAGE_5_SEQUENTIAL_ARCHITECTURE.md`](./stages/STAGE_5_SEQUENTIAL_ARCHITECTURE.md) |
| 6 | Dialogue, Lettering & SFX | Final text, balloon plan, lettering strategy | [`STAGE_6_DIALOGUE_LETTERING_SFX.md`](./stages/STAGE_6_DIALOGUE_LETTERING_SFX.md) |
| 7 | Compile, Render, QA & Repair | Rendered pages, defect log | [`STAGE_7_PIPELINE_CONSISTENCY_TESTING.md`](./stages/STAGE_7_PIPELINE_CONSISTENCY_TESTING.md) |
| 8 | Cover, Title Page & Packaging | Front cover, back cover, title page, PDF/CBZ | [`STAGE_8_COVER_AND_PACKAGING.md`](./stages/STAGE_8_COVER_AND_PACKAGING.md) |

Cross-cutting references (read when the trigger fires):

- [`references/ANTI_SLOP.md`](./references/ANTI_SLOP.md): READ at Stage 0 and again at Stage 7. The Specificity Ladder, the five layers of slop, the Slop Audit.
- [`references/DEFECT_TRIAGE_AND_REPAIR.md`](./references/DEFECT_TRIAGE_AND_REPAIR.md): READ whenever a render comes back wrong.
- [`references/LAYOUT_ARCHETYPES.md`](./references/LAYOUT_ARCHETYPES.md): READ at Stage 5. Named page layouts with unambiguous geometry.
- [`references/SOURCES_AND_VERIFICATION.md`](./references/SOURCES_AND_VERIFICATION.md): what is established craft, what is engine folklore, what must be re-verified.
- Field cards (short, derived from the stages; the stages win on conflict): [`narrative-craft/SKILL.md`](./narrative-craft/SKILL.md), [`comic-medium-craft/SKILL.md`](./comic-medium-craft/SKILL.md).

Templates: [`templates/STORY_ARCHITECTURE_TEMPLATE.md`](./templates/STORY_ARCHITECTURE_TEMPLATE.md), [`templates/PAGE_SCRIPT_TEMPLATE.md`](./templates/PAGE_SCRIPT_TEMPLATE.md), [`templates/CHARACTER_SHEET_TEMPLATE.md`](./templates/CHARACTER_SHEET_TEMPLATE.md), [`templates/COVER_BRIEF_TEMPLATE.md`](./templates/COVER_BRIEF_TEMPLATE.md).

Engine scopes (read ONLY the one in use; if unsure, use `scopes/ENGINE_SELECTION_AND_CALIBRATION.md`): [`LOCAL_MFLUX_SCOPE.md`](./scopes/LOCAL_MFLUX_SCOPE.md), [`AISTUDIO_GEMINI_SCOPE.md`](./scopes/AISTUDIO_GEMINI_SCOPE.md), [`CHATGPT_IMAGE_SCOPE.md`](./scopes/CHATGPT_IMAGE_SCOPE.md), [`MUSE_SCOPE.md`](./scopes/MUSE_SCOPE.md).

Script: `scripts/comic_compose.py` assembles panels with real gutters, letters balloons, builds cover trade dress, runs the thumbnail/safe-area check and packages PDF + CBZ. Use it when the engine cannot be trusted with layout or text, or for any print deliverable.

---

## 2. The eight laws (short form; each is expanded in its stage)

1. **Specificity over style-stacking.** Style is chosen FROM the idea (Stage 2), as at most three influences described by their visual qualities. A fixed stack of favorite influences on every project is itself slop.
2. **Choose the telling moment, not the peak.** Every panel shows the moment that tells the reader the most: anticipation, impact, aftermath, a held look, a detail. Quiet moments are allowed and required; limp in-betweens are not.
3. **One job per panel.** One dominant change (action, reveal, reaction, handoff, line of dialogue). Others held constant.
4. **Continuity is a ledger, and a picture.** Text anchors plus a rendered model sheet used as a labeled reference. Text alone drifts.
5. **Words and pictures carry different halves.** No caption that narrates the picture; no speech that repeats it.
6. **Layout is deterministic where models are unreliable.** Complex gutters, long text and print specs are handled by composition (script), not by hoping the model obeys.
7. **Every page earns its specifics.** Each page carries at least three non-generic, idea-specific details (Specificity Ladder). Generic = deletable.
8. **Test before you show.** Self-check list, thumbnail test, repair pass. Name remaining flaws honestly.

---

## 3. Defaults when the user gives nothing

| Decision | Default | Override trigger |
|---|---|---|
| Length | 8-page story + cover + back cover + title page | user states pages / "one-shot" / "graphic novel" |
| Page format | US comic 6.625 x 10.25 in trim (ratio about 0.646) | "manga" (5 x 7.5 in), "webtoon" (vertical strip), "album" |
| Reading direction | Left-to-right | Japanese/manga request, or story set in an RTL culture and user wants it |
| Color | Full color | "black and white", "ink", "screentone" |
| Structure | Chosen by Stage 1 selector (not always kishōtenketsu) | user names a structure |
| Lettering | Composite lettering (art without text, text added by script) for print; in-model lettering only on engines scored as reliable | user wants a single-pass image |
| Language | The user's language | explicit |
| Tier | Standard | user says quick / showpiece |

---

## 4. Output contract: what the user receives

1. **Production Sheet** (one page; see Stage 0), always first.
2. **Model sheets** for every named character and the 1-3 key locations (rendered if an engine is available; otherwise as prompts).
3. **Pages** in order, each with a 1-line defect note if any.
4. **Cover set**: front cover, back cover, title/credits page.
5. **Package**: PDF (reading order, single pages) and CBZ, plus a 150-px thumbnail contact sheet.
6. **Prompts used**, per page, so the user can regenerate or port to another engine.

If no image engine is reachable in this session, deliver 1-5 as complete engine-ready prompts + layout JSON for `comic_compose.py`, and say plainly that nothing was rendered.

---

## 5. When the user already has a comic

- "Fix / improve my comic": run the Slop Audit + Defect Triage on what exists, return a prioritized fix list, then repair. Do not restart from scratch.
- "Continue my comic": rebuild the ledgers (characters, props, palette, costume wear, screen axis) from the existing pages FIRST, show them in 10 lines, then continue.
- "Make a cover for my comic": jump to Stage 8, but read the pages (or summary) first. A cover that doesn't match the book is a defect.

---

## 6. Self-check (run before presenting any page; * = also run in Draft tier)

- [ ] *Reads in order: a stranger can follow panels in the intended direction.
- [ ] *Text spelled exactly as scripted; no duplicate or phantom bubbles; no "Name:" prefixes.
- [ ] *Each character recognizable vs. the model sheet (hair, face shape, costume signature).
- [ ] *Held props in the correct hand and state.
- [ ] Screen direction consistent across the sequence (or a deliberate, visible reversal).
- [ ] No tangents (limbs/props kissing borders or other contours) at key spots.
- [ ] Hands: five fingers, plausible grip. Faces: no melted or doubled features.
- [ ] Lighting temperature consistent within a scene; no whole-image color cast unless scripted.
- [ ] Specificity: three idea-specific details visible; no generic setting.
- [ ] Safe area: key content inside the 0.25 in quiet zone; balloons not on faces/hands.

Detail and repair recipes: `references/DEFECT_TRIAGE_AND_REPAIR.md`.

---

## 7. Non-negotiables for honesty

- Do not state that an engine "always" or "never" does something. Scope files give hypotheses plus a calibration test; if a calibration result contradicts the scope, trust the result.
- Model names change quickly. Use capability descriptions, and say "verify the current model name in the engine's docs" when naming a model.
- Never present a failed or partial render as final without saying what failed.
- **Examples in this skill are illustrative only** (Ines, the salt ledger, the harbor kitchen, the example prompts). Never reuse them, or anything derived from them, in a user's project. The v1 skill leaked one project's characters and props into its universal templates; v2 keeps templates empty on purpose.

---

## 8. Safety, IP and likeness

- Original characters, worlds and logos only. No existing franchise characters, no trademarked logos, no real-person likenesses, no "in the style of [living artist]" in prompts sent to image engines (describe the qualities instead: "dry-brush scratch texture, heavy spotted blacks, flat saturated color planes").
- No sexualized depictions of anyone who is or could read as under 18. Violence is acceptable at the level a published teen-to-adult comic would show; keep it cinematic rather than gratuitous.
- Cultural material (kishōtenketsu, Neo-Andean architecture, ma, mono no aware, etc.) is used only where the story is genuinely about or set in that world, and with specific, researched detail rather than as decoration. See Stage 2.
