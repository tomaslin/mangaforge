---
name: sources-and-verification
description: Separates established craft from engine folklore and flags facts that must be re-verified (model names, parameter claims, print specs), with research notes from the v2 audit (Dec 2026).
---

# Sources, Confidence & Verification

## Established craft (stable; cited by many practitioners)

- Panel transitions, closure, panel size as time (McCloud, *Understanding Comics*); braiding / tressage (Groensteen); cover hierarchy and thumbnail testing; telling-moment and staging principles from comics and film boarding.
- Kishōtenketsu: a four-part structure from classical Chinese poetry used in Japanese and Korean writing and four-panel manga; tension from juxtaposition rather than a mandatory conflict; the *ten* is a twist/change. Treat as one structure among many.
- US comic trim 6.625 x 10.25 in; bleed 0.125 in; safe area 0.25 in inside trim; 300 dpi; standard single-issue and trade sizes vary by printer; printers' templates win.

## Verified in the v2 audit (documentation as of Dec 2026; re-check before relying)

- **OpenAI gpt-image family.** Current docs describe newer generations (gpt-image-2 and later point releases) as the recommended default over gpt-image-1/1.5, with stronger text rendering, multi-panel and structured layouts, targeted edits ("change only X, preserve Y"), explicit exclusions ("no watermark, no extra text"), multi-image inputs referenced by index and role, and letter-by-letter spelling for tricky words. Model names and sizes change; check the live docs.
- **Google Gemini image models ("Nano Banana" family).** Docs describe up to 14 reference images, naming each character, assigning each reference a role ("Image A for pose, Image B for style"), a text-first workflow for typography, iterative conversational editing, and listed limits (small text, fine details, spelling, character consistency may vary). Check current model IDs in AI Studio; do not hardcode IDs from this repo.
- **FLUX.2 / Z-Image-Turbo / MFLUX.** FLUX.2 docs: no negative prompts; word order matters (subject, action, style, context); hex colors supported; multi-reference limits depend on resolution. Z-Image-Turbo: few-step distilled, guidance scale 0, negative prompt ignored in the official pipeline, long detailed positive prompts preferred, bilingual text rendering. MFLUX supports several of these model families and has changed its CLI between versions; check the repo release notes.

## Unverified folklore in v1 (now treated as hypotheses; test with calibration)

- Specific bubble-length thresholds per engine (e.g. "GPT-image duplicates text above 12 words", "MFLUX max 4 words").
- "Always" and "never" claims about orange wash, plastic skin or pose cloning per engine.
- Named model IDs in the old scope files (could not be confirmed against the documentation found).
- Claims like "audited 3-pass", "battle-tested", "zero errors".

## Research on slop (for ANTI_SLOP.md)

Practitioner and trade write-ups (2026) define slop as interchangeable, generic output arising from underspecified briefs and the model's default statistics; recommend specificity, reference images from outside generators, deciding in advance what the output must not be, and editorial selection; and describe prompt monoculture (everyone using the same popular style tokens) as a driver of sameness. A *Science Advances* study, as relayed by a 2026 practitioner article (not independently checked here), reported novelty per image dropping for AI-assisted creators who generated heavily and curated little. Treat these as strong heuristics, not laws.

## What to re-verify each quarter

Model names and capabilities; reference-image limits; supported aspect ratios and output sizes; text-rendering reliability (run the calibration page); printer specs for the intended printer; any tool flag names in MFLUX.
