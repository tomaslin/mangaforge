---
name: stage-3-character-and-visual-acting
stage: 3
description: Builds recognizable, varied characters with rendered model sheets used as labeled references, plus prop/costume/wear ledgers, hand ownership, acting vocabulary and proxemics, to prevent drift and AI-face sameness.
---

# Stage 3: Characters, Model Sheets, Props & Acting

AI comics fail when a face changes every panel, a prop changes hands, and every character has the same beautiful symmetrical face. Text anchors alone drift; the fix is **a picture used as a reference, with a role label**, plus ledgers.

## 1. Design for distinctiveness (before consistency)

- **Silhouette test:** fill each lead solid black at thumbnail size; they must still be tell-apart by shape (hair, coat, posture, bulk, a signature accessory).
- **Vary the cast on purpose:** age (include someone over 50), body type, height, face shape, asymmetry, skin and hair texture. Defaults skew young, slim, smooth, symmetrical; push against that. Give each lead one asymmetry or wear mark (a crooked nose, a chipped tooth, a scar, thin eyebrow on one side, a burn-scarred hand).
- **Era- and trade-specific clothing:** what does this person do for a living, and what does the job do to their clothes and hands? (stained apron, rope-burn forearms, ink-black cuffs.)
- Avoid: perfectly glossy hair, uniform "hero jaw", identical eye shape and size across the cast, same height for all.

## 2. Model sheet = the consistency anchor (new requirement)

For each named lead, render (or prompt) ONE model sheet image: front, three-quarter, profile, back; 4-6 expressions; costume details; held-prop detail; height chart vs. a neutral reference. Use `templates/CHARACTER_SHEET_TEMPLATE.md`. For key locations, render a **location sheet** (wide establishing view + 2 detail views + a top-down sketch).

Use the sheets as **labeled references** in every later prompt: "Image 1 is the model sheet for INES: use for face, hair, build, costume; ignore its layout and poses." The number of references each engine accepts differs (see scopes). When references are limited, prioritize: (1) character in the panel, (2) palette/style plate, (3) location.

Also keep the **text anchor** (one line, 18-30 words), repeated verbatim in every panel prompt where the character appears:

`INES, 50s, broad shoulders, crooked nose broken once, grey-streaked hair tied with a shoelace, rope-burn scars on left forearm, faded green fisherman's smock`

## 3. Prop & held-object ledger (kept, formalized)

Props are the top source of continuity error. For each recurring prop record: **ID, immutable signature** (shape, material, color, wear, size relative to a hand), **intro page**, **owner by hand per panel** (Left/Right/Both/Table/Pocket/Holstered), **state arc** (full → half → empty; intact → cracked). Rules:

1. Mirror-safe: "RIGHT hand" means the character's right, which may appear on screen-left. Always say "(screen-left)" or "(screen-right)" in the panel line to avoid mirror mistakes.
2. A state change persists on every later panel until reversed on the page.
3. If a prop is not in a panel, say it is "out of frame / in pocket", or the engine may invent it.
4. Give weapons and tools a size anchor ("blade as long as forearm") so they don't morph.

## 4. Costume wear ledger

Track change by page ranges (dry → damp → soaked → torn), but **only where the story causes it**. A fixed "dry → soaked → inside-out collar" arc from the old template belonged to one story and must not be reused. Fill the ledger from this story's events.

## 5. Acting vocabulary

Emotions are shown with posture, gaze direction, hands, and what the person does with an object (see Stage 1). For each lead, list **five signature behaviors** (how they listen, lie, hide fear, show warmth, work). Reuse them; recurring behavior is characterization. Avoid generic emotion icons (clenched fist = anger, hand on chin = thought) unless subverted.

Eyeline vectors: state who is looking at what ("Ines looks at the ledger, not at Tomas"); most "lifeless stare" outputs come from missing eyelines.

## 6. Proxemics and hands

Escalate distance deliberately across a scene: public about 3.5-12 ft, social 4-12, personal 1.5-4, intimate 0-18 in. Give hands constant, specific work. Hands are the most error-prone region in generated images: prefer poses where hands hold an object, are partly hidden, or are drawn large in a macro detail panel rather than ten-finger open-hand poses in a crowd.

## 7. Gaps this stage closes

- No rendered model sheets or reference-role discipline; text-only anchors drift.
- Cast homogeneity (AI face) was not addressed.
- Mirror-ambiguous hand ownership ("right hand") not resolved to screen side.
- Story-specific wear arc was stored as a universal template; now generated per story.
