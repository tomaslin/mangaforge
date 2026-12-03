---
name: stage-0-intake-and-brief
stage: 0
description: Converts a raw idea (a sentence, a theme, a pasted draft) into a one-page Production Sheet with decisions, assumptions, format, tier, engine and an anti-default list, without blocking on questions.
---

# Stage 0: Intake & Brief (the Production Sheet)

The original pipeline began at story structure and assumed the brief existed. Most slop is born here: a generic brief guarantees a generic comic whatever the model quality. This stage makes the brief specific and writes it down once, so every later stage inherits it.

## 1. Extract, then decide

From the user's message, fill each field. If a field is empty, DECIDE and mark it `(assumed)`. Do not ask unless the whole subject is missing.

| Field | What to write | Anti-vagueness test |
|---|---|---|
| **Premise** | One sentence: who wants what, what stands in the way, what is odd about it | Could this sentence describe 1,000 other comics? Rewrite until no. |
| **Controlling idea** | One sentence of the form "X leads to Y because Z" (what the comic argues or shows) | Must contain a cause, not just a theme word like "loss" |
| **Audience & rating** | e.g. "adult literary, PG-13 violence" | Name a real reader, not "everyone" |
| **Tone** | Two or three adjectives that conflict a little (e.g. "tender, deadpan, ominous") | Reject single flat adjectives |
| **Format** | Trim size, page count, reading direction, color mode | Use the defaults table in SKILL.md |
| **Setting anchor** | A real-world-grounded place and time, plus one detail source the model is unlikely to default to (a trade, a regional material, a specific weather) | "A city" fails. "A salt-pan town in Gujarat the week before the monsoon" passes. |
| **Cast** | 1-4 named leads, each with: want, flaw, physical signature, speech habit | Names must not be the first that came to mind (see ANTI_SLOP, narrative layer) |
| **Anti-default list** | 5 things this comic must NOT look or read like | Specific, e.g. "no teal-and-orange grade, no chosen-one, no rain-slick neon alley, no glowing-eyed hero, no tidy moral in the last panel" |
| **Engine** | LOCAL / AISTUDIO / CHATGPT / MUSE / none | If unknown: run `scopes/ENGINE_SELECTION_AND_CALIBRATION.md` |
| **Tier** | Draft / Standard / Showpiece | default Standard |
| **Lettering strategy** | Composite (default) or in-model | see Stage 6 |

## 2. Idea expansion rules (for one-line ideas)

When the user gives only a seed ("a lighthouse keeper who can hear the sea's thoughts"):

1. Write **three different premises** from the seed, each with a different genre and ending shape (one comic, one wry, one ominous). Pick the one with the most specific physical world and the least familiar ending; say which you picked in one line.
2. Find the **object at the center**: a physical thing that can appear on every page (a key, a ledger, a thermos, a ticket). Recurrence is cheaper than exposition.
3. Find the **location pressure**: what about the place makes this story impossible elsewhere? If nothing, the setting is generic and must change.
4. Decide the **ending's emotional shape** before the plot: ache, relief, dread, laughter, unresolved. Then plan backwards.

## 3. The Production Sheet (output format)

Use `templates/STORY_ARCHITECTURE_TEMPLATE.md` section 0. It is one page and is the first thing the user sees:

```
TITLE (working): ...            FORMAT: 24 pages + covers, LTR, 6.625x10.25, color
PREMISE: ...                    CONTROLLING IDEA: ...
TONE: ...                       AUDIENCE/RATING: ...
SETTING ANCHOR: ...             OBJECT AT THE CENTER: ...
CAST: (name, want, physical signature)
STYLE DNA (<=3 influences, as qualities): ...      PALETTE SEED: ...
ANTI-DEFAULT LIST: 1..5
ENGINE / TIER / LETTERING: ...
ASSUMPTIONS: (<=6 lines)
```

## 4. Gaps this stage closes

- No intake existed; ambiguous inputs produced default noir-neon output.
- No page budget or format was decided, so later templates referenced pages that did not exist.
- No anti-default list: "ban CalArts / ban grey" were fixed global bans rather than per-project decisions tied to the idea.
