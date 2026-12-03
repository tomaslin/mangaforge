---
name: character-sheet-template
description: Character and location model-sheet specification and prompt skeleton, used to render references that anchor consistency across panels.
---

# Character Model Sheet & Location Sheet

## Character sheet (one per named lead)

**Fields:** name; age; role/trade; want; flaw; height vs others; build; face shape; asymmetry/wear mark; hair; skin texture; costume (3 key pieces + wear); hands (job marks); held prop (with signature); silhouette note; five signature behaviors; voice fingerprint.

**Anchor string (18-30 words, used verbatim in panels):** `<name>, <age>, <build>, <face feature>, <hair>, <wear mark>, <costume>`

**Render the sheet:** one image, plain light-grey or mid-tone neutral background, layout: front / three-quarter / profile / back full-body across the top row; 6 expressions (neutral, listening, lying, afraid, warm, working) across the lower row; a small prop-detail inset; a height bar. Neutral flat lighting so identity, not mood, is captured.

Prompt skeleton:
```
Draw a character model sheet for a comic, neutral flat lighting, plain background, clear labeled layout without text.
STYLE RULE: <Stage 2 one-sentence rule>
CHARACTER: <anchor string + extra details>
TOP ROW: front, three-quarter, profile, back, full body, same scale.
LOWER ROW: six head studies with expressions: neutral, listening, lying, afraid, warm, concentrating.
INSET: <prop> detail.
CONSTRAINTS: no extra text, no watermark; consistent face and costume across all views.
```
(Ask for "no text" only when you will letter later; ask for labels if the user wants labeled sheets.)

**Check the sheet:** all views the same person? costume consistent? silhouette distinct from the rest of the cast? an imperfection visible? If not, re-render before using it as a reference.

## Location sheet (1-3 locations)

**Fields:** ID; purpose; layout (compass); 5 specific objects; materials/wear; light; visual hook; time-of-day variants.

**Render:** wide establishing view; two detail views; a simple top-down floor plan sketch. Neutral midday light plus one dusk variant if the story spans time.

## Style plate (optional but recommended)

A single image showing the style rule: a sample panel with the palette, linework and texture; used as a "style only" reference.

## Reference-role labels (copy these)

`MODEL SHEET of <NAME>: use for face, hair, build, costume. Ignore layout and poses.`
`STYLE PLATE: use for color and mark-making only.`
`LOCATION SHEET <ID>: use for architecture, objects and materials.`
