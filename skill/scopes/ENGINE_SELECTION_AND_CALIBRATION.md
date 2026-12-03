---
name: engine-selection-and-calibration
description: How to choose an image engine for a comic project from capabilities, and how to run the one-page calibration test that replaces unverified per-engine folklore. Read when the engine is unknown or a scope claim seems wrong.
---

# Engine Selection & Calibration

## 1. Choose by capability, not by name

| Need | Prefer |
|---|---|
| Exact text in balloons, covers with titles | an engine with strong text rendering (modern OpenAI gpt-image or Gemini image models usually; verify with calibration) or composite lettering with any engine |
| Many references (character sheets + style plate + location) | Gemini image models (documented up to 14 inputs), FLUX.2 (multi-reference, limits depend on resolution), OpenAI multi-image inputs by index |
| Offline / private / cost-free iteration on Apple Silicon | LOCAL (MFLUX with a FLUX or Z-Image model) |
| Exact hex palette control | FLUX.2 (hex supported); others: named colors |
| Structured pages with several panels in one pass | modern OpenAI/Gemini models, with verification; otherwise composite |
| Orchestrated multi-agent pipeline with state | MUSE |

If the user names an engine, use it. If not, choose the first available that satisfies the project's biggest need, and say which and why in one line.

## 2. Model names

Model IDs change often. In scope files, describe capabilities and tell the user to confirm the current ID in the provider's docs. Never invent an ID. If a call fails with "model not found", list available models via the provider's API and pick the closest.

## 3. The calibration page (one render, five minutes)

Render ONE test page (or three single panels if the engine is local):

1. Two characters from model sheets (references attached with role labels).
2. One prop that passes from one character's hand to the other's across panels.
3. One balloon of 10 words and one caption of 8 words (exact text provided).
4. One SFX word.
5. A three-panel layout (use archetype A1 or B1).

Score 0/1 each: text exact; no phantom balloon; characters match sheets; prop in correct hands; panels clean; palette without unplanned cast; hands plausible; layout reads in order. Total of 8.

| Score | Settings for this project |
|---|---|
| 7-8 | page-native allowed up to 4 panels; in-model lettering allowed for lines up to 12 words; up to 2 character references |
| 4-6 | composite for 5+ panels; in-model only for SFX/logo; lettering by script for dialogue |
| 0-3 | one panel per render, composite everything, lettering by script, simplify panel jobs |

Record the score and settings in the Production Sheet under ENGINE.

## 4. Fallbacks when no engine is reachable

Deliver engine-ready prompts (canonical order from Stage 7), the layout JSON and lines JSON for `comic_compose.py`, and the cover brief. State plainly that nothing was rendered.
