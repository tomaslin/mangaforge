---
name: aistudio-gemini-scope
scope: AISTUDIO
description: Safeguards for Google AI Studio / Gemini native image models ("Nano Banana" family): role-labeled reference images, text-first lettering, multi-character consistency, conversational edits and honest limits.
---

# Scope: AISTUDIO (Gemini image models)

Gemini image models are multimodal and reason about the prompt before drawing. Documentation (Dec 2026) describes: up to 14 reference images per prompt (varies by surface/model), consistent characters when each is named and referenced, strong text rendering with listed limits (small text, spelling, fine detail), conversational editing, and a prompt-start-with-a-verb structure. **Confirm current model IDs in AI Studio; do not hardcode IDs from older docs.**

## 1. Reference images: role labels (replaces the "max 2 images" limit)

Attach references and label each one:

> `Image 1: model sheet of INES. Use for face, hair, build, costume. Image 2: palette and linework plate. Use for color and mark-making only. Image 3: location sheet of the harbor kitchen. Use for architecture and materials. Do not copy the poses, layouts, camera angles or any text in the references. Render only the new panel described below.`

Rules: name every character the same way in the references and the prompt; one role per image; put the references first in `parts`; keep to the images that matter (3-6 is plenty; adding more can dilute). Start the instruction with a strong verb ("Draw...").

## 2. Text: text-first workflow

Finalize the exact lines in conversation (or from `lines.json`), then ask for the image containing exactly those lines in quotes. Give font style in words ("clean hand-lettered comic caps"). Spell unusual words letter by letter. Limit: a few short balloons per image. The model "may occasionally misspell words or struggle with complex typography": always read back every word; use composite lettering for dense pages or print.

## 3. Pages vs panels

- Gemini handles page-level layouts better than small local models, but gutters and panel counts above 4-6 become unreliable. Use page-native for up to 4 panels or a splash; composite for more.
- Set the aspect ratio in the image config to the closest supported ratio to the target (e.g. 3:4 or 2:3; confirm what is offered), then crop to trim.
- Request 1K for drafts, 2K or 4K for showpiece pages if the model offers them.

## 4. Consistency and edits

- Use conversational edits for repairs: "Change only the left hand so it holds the ledger; keep everything else identical."
- For a multi-image story, upload one reference and ask for a sequence, but still check each frame.
- Character consistency "may vary": verify against the model sheet.

## 5. Prompt shell

```
[Verb] a single comic panel/page, aspect [ratio].
STYLE RULE: <one sentence from Stage 2>
PALETTE & LIGHT: <named colors; key light and shadow hue>
REFERENCES: <role-labeled list>
CHARACTERS: <anchor strings, screen positions>
ACTION: <telling moment, drawable verb, eyeline, props with hand+screen side>
SETTING: <visual hook + 2-3 specific objects>
LETTERING: <strategy A: text-free calm zone upper-left | strategy B: exact lines in quotes>
CONSTRAINTS: no watermark, no extra text, no logos.
```

## 6. Failure patterns to watch (hypotheses; run the calibration page)

reference pose-cloning (mitigated by role labels); duplicate or phantom balloons when captions and dialogue coexist; prop/hand drift across separate panels; a flat clean-digital look unless texture words are given; misspellings in small text.

## 7. Delivery

Show every produced image. Retries are bounded by the tier; back off on transient rate limits only. Don't hide an image because it has a minor flaw: name it.
