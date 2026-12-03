---
name: chatgpt-image-scope
scope: CHATGPT
description: Safeguards for OpenAI gpt-image models: structured prompts, indexed multi-image inputs, exact text in quotes, explicit exclusions, targeted edits, quality and size choices, and surface-specific limits.
---

# Scope: CHATGPT (OpenAI gpt-image family)

OpenAI's current docs describe the gpt-image line as strong at multi-panel and structured compositions, text rendering, style control and targeted edits; they recommend the latest generation over gpt-image-1/1.5 for new work and tell you to test model-specific settings rather than copying old ones. **Verify the current model name, sizes and quality options in the docs.** Older failure folklore (orange wash, waxy skin, collage collapse, duplicate bubbles) was reported on earlier models; treat it as a hypothesis and run the calibration page.

## 1. Prompt structure (per the docs' fundamentals)

Use a clear order: scene/background → subject → key details → constraints, in short labeled lines or paragraphs. Put literal text in quotes. State exclusions plainly ("no watermark, no extra text, no logos"). For edits say "change only X" and list what to preserve.

## 2. Inputs

- **Reference by index and role:** "Image 1: model sheet of INES (face, hair, build, costume only). Image 2: style plate (color and line only). Apply Image 1's character in the new scene; do not copy poses or layouts."
- Up to several images; keep to the ones that matter.

## 3. Text

- Exact lines in quotes; say "render exactly, character for character"; spell tricky names letter by letter.
- Use medium or high quality for small text, dense or multiple fonts.
- Keep to 1-2 short balloons per panel. For print, prefer composite lettering.
- Always verify; a single typo is a Critical defect.

## 4. Layout

- Name the grid in plain words and geometry: "Three horizontal tiers: top wide panel, middle two panels side by side, bottom wide panel; thin dark gutters; each panel its own scene." Give the archetype's panel list.
- For complex or irregular layouts use composite mode.
- Choose the size closest to the page ratio (check supported sizes); crop to trim.

## 5. Countering default looks (positive + explicit)

- Surface: "visible paper grain, dry-brush line with uneven pressure, skin with pores and small blemishes, wool weave, scuffed metal".
- Light: name the source and the shadow hue: "warm tungsten lamp key, cool blue-violet shadow side; speech balloons clean paper white".
- Variation: describe cast with age, build and asymmetry; avoid "beautiful"/"perfect".
- Exclude gloss: "no airbrushed skin, no glossy plastic highlights, no uniform color filter" (this model class takes explicit exclusions).

## 6. Safety and moderation

Keep violence cinematic and age-unambiguous; avoid real names and franchise elements; if a prompt is refused, rephrase the beat (aftermath instead of act), not the safety line.

## 7. Repairs

Use targeted edit prompts (Defect Triage pattern); supply a mask or markup overlay where the API supports it. If part of an image must remain pixel-identical, composite the approved edit into the original.

## 8. Prompt shell

```
Create a [panel/page] for a comic. Size/ratio: ...
STYLE: <one-sentence rule>
PALETTE & LIGHT: ...
IMAGES: Image 1 ... Image 2 ...
CHARACTERS: <anchors; screen positions>
ACTION: ...
SETTING: ...
TEXT: <strategy A: none; calm zone | B: "exact line">
CONSTRAINTS: no watermark, no extra text, no logos, no uniform color filter, no airbrushed skin.
```
