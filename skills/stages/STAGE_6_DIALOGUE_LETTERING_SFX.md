---
name: stage-6-dialogue-lettering-sfx
stage: 6
description: Dialogue economy, balloon and caption rules, lettering strategy (composite vs in-model), reading order for LTR/RTL, SFX as drawn objects, and spell-safety protocol.
---

# Stage 6: Dialogue, Lettering Strategy & SFX

Lettering failures are the most visible AI-comic defect: duplicated balloons, misspelled words, name tags inside balloons, tails to nowhere, balloon covering a face. Strategy first, then rules.

## 1. Lettering strategy (decide at Stage 0, per project)

| Strategy | How | Choose when |
|---|---|---|
| **A. Composite lettering (default for print and Standard/Showpiece)** | Render art with calm balloon zones and NO text; add balloons, captions, SFX with `comic_compose.py letter` (or a design tool) | print; translation planned; text > 8 words per balloon; engine not scored reliable; many pages |
| **B. In-model lettering** | Put exact quoted text in the prompt; the engine draws balloons and text | Draft tier; engines that have shown reliable text (modern GPT-image and Gemini image models usually render short text well, but verify with the calibration page); single-image or cover work |
| **C. Hybrid** | In-model for SFX and logos; composite for dialogue | stylized SFX are part of the art |

Strategy A is the only one that guarantees exact spelling, consistent fonts, easy edits and translation. Its cost is a less organic look; mitigate by choosing a hand-lettered-style font, slightly irregular balloon outlines (script jitter option), and tails that overlap panel art.

## 2. Dialogue rules (kept and made measurable)

1. **Word economy:** 4-14 words per balloon typical; hard max 20. At most 2 balloons per panel (3 only in a dialogue-driven, small-scale panel). At most ~25 words of lettering per panel including captions. Prefer 1 balloon + 1 silent panel per 3-4 panel page.
2. **No speaker prefixes** inside balloons; use tail position and, for off-panel speakers, an off-panel tail or a caption convention.
3. **One occurrence:** no line repeated across panels; never narrate what the picture shows; never repeat caption text in a balloon.
4. **Caption rules:** captions carry what the picture cannot (time, place shift, a different voice, irony). Max one caption per panel, max 20 words. A caption is not a summary of the picture.
5. **Whisper, shout, thought:** whisper = small text or dashed balloon; shout = bold, jagged balloon; thought = cloud balloon or italics caption (use consistently or not at all).
6. **Emphasis:** bold only the one word that carries stress; do not bold whole sentences.
7. **Punctuation:** em dashes for interruption, ellipses for trailing; keep ASCII quotes in prompt strings as plain `"..."`.

## 3. Reading order and tails

- LTR: balloons ordered left to right, top to bottom, so tails never cross; the speaker who talks first sits left/top. RTL: mirror.
- Tails point to the speaker's mouth area (or to the head if the mouth is hidden), never across another character.
- Reserve balloon zones during staging (top or side calm areas, about 15-25% of panel area). If a face or hand sits in the zone, move the balloon, not the face.
- A balloon overlapping a panel border is fine if intentional (it connects the panels); avoid tangents with the balloon edge.

## 4. Spell-safety protocol (for in-model lettering)

- Put each line in quotes and say "render exactly, character for character".
- Spell uncommon words and names letter by letter in the prompt ("S-O-L-E-N-I-A").
- Keep invented words and long names off the page where possible.
- After render: read every word; any mismatch is a **Major** defect and triggers a repair or composite fallback (never leave a typo in a final).
- Gemini image models respond well to a "text-first" workflow: finalize the lines in conversation, then request the image that contains exactly those lines.

## 5. SFX (as drawn objects)

SFX are part of the art: shape follows motion, color complements the panel, size matches the sound's weight. Keep to 1-2 per page, 1-3 words. In composite mode, draw SFX with a heavy display font, a warp, and a stroke; or ask the engine for SFX as lettering-only art on a transparent or flat background and layer it. Choose SFX words that fit the story's language and region (not always English onomatopoeia).

## 6. Accessibility & localization

- Maintain contrast: text on background at least 4.5:1 in lettering zones (the compose script checks luminance).
- Keep balloon text at least 7 pt equivalent at print size (the script warns).
- Write a one-line **alt text** per page for the web/PDF package.
- Keep a `lines.json` (page, panel, speaker, text, type) as the single source of truth so translation or edits do not require re-rendering.

## 7. Gaps this stage closes

- Lettering strategy was undefined; engines were asked to do everything in-image.
- Reading order for RTL, caption rules, emphasis rules, and spell-safety were missing.
- No localization or accessibility path.
- "Zero stray signs" was an instruction without a verification method; added read-every-word check.
