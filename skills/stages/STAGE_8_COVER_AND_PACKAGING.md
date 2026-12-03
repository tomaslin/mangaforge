---
name: stage-8-cover-and-packaging
stage: 8
description: Designs and renders the front cover, back cover and title/credits page (the cover set), runs the thumbnail test, and packages the comic as print-ready PDF and CBZ with correct trim, bleed and safe areas.
---

# Stage 8: Cover Set & Packaging

The original skill had no cover. A cover is the reader's first decision and the book's strongest promise. This stage makes the cover set a first-class deliverable.

## 1. What a cover must do

A cover has one job: make a stranger stop, look and want to know what happens next. It sells the **premise and tone**, not the plot, and it must read at thumbnail size (online browsing) and from across a table.

## 2. Cover principles (research-backed, applied)

1. **One focal point.** One strong image or the title itself leads. Don't collage multiple plot points.
2. **Hierarchy:** title/logo and the main image first; then issue/subtitle/tagline; then credits. At thumbnail size, the title must still be legible.
3. **Negative space for type.** Design the image around the logo area; don't add the title after the fact on top of detail.
4. **Contrast and value structure.** The focal shape must separate from the background by value (light/dark) first, color second. Check in grayscale.
5. **Say something.** A good cover implies a question or an unresolved tension. Prefer the **object at the center** or a charged moment before the climax over a pose of the hero looking at the viewer.
6. **Distinct from the interior but recognizable:** same palette family and character design; different composition (an icon, not a page).
7. **Trade dress:** logo/title placement, issue or volume line, tagline, creator credit, and (for newsstand or retail) a price and barcode zone, usually lower-left or lower-right on the back or front corner. Reserve space even if you don't print a barcode.

## 3. Choose a cover type

| Type | Use when | Example construction |
|---|---|---|
| **Iconic object** | There's an object at the center | Single object, huge, odd angle, tiny figure for scale |
| **Charged moment** | Action or confrontation drives the book | Anticipation frame, cropped, strong diagonal |
| **Portrait with a wrongness** | Character-driven | Face/figure with one off detail that raises a question |
| **Environment as character** | Place-driven | Wide architectural view, tiny human |
| **Typographic** | Concept-driven or minimalist | Title letterform carries the image |
| **Ensemble** | Team story | Only if silhouettes are distinct; arrange in a clear shape (triangle, row) |

State the chosen type and why in the cover brief.

## 4. Deliverables (the cover set)

| Item | Content | Notes |
|---|---|---|
| **Front cover** | Art + logo/title + (issue/volume) + tagline (optional) + credits line | Aspect = trim ratio; art extends to bleed |
| **Back cover** | Logline/teaser (max 35 words) or a pull quote, small secondary image or spot art, credits, imprint line, price/barcode zone | Quiet design; don't spoil the turn |
| **Title page / credits (interior page 1)** | Large title treatment, "written and drawn by" line, copyright line, year, edition, content notes if any, a dedication optional | Can be a pure-design page with a motif |
| **Spine** (for trade/print) | Title, creator, volume; width from page count and paper | Provide only if print format is a spined book |
| **Variant** (Showpiece) | Alternate cover with a different type | Optional |

Use `templates/COVER_BRIEF_TEMPLATE.md`.

## 5. Production method (engine-aware)

1. **Write the cover brief** (template). Include type, focal point, mood, palette (from the act that best represents the book), logo concept, copy.
2. **Render art-only** at the cover aspect with the logo area left calm and uncluttered. Generate the tier's candidate count (Standard = 3).
3. **Choose** by thumbnail test: downscale to 160 px wide and to grayscale. Does one shape read? Does the logo zone have a calm background? Pick the best; discard the "prettiest but busiest".
4. **Add type** (default): `comic_compose.py cover` composes title, tagline, credits and a barcode zone on the art, with safe-area and contrast checks. In-model typography is allowed on engines scored reliable (verify spelling; spell the title letter by letter in the prompt); still verify.
5. **Design the logo** deliberately: 1-3 words, chunky or custom-feeling letterforms matching the style rule; one color plus a stroke or shadow; avoid default system-font look unless the style calls for it. If using fonts from the system, adjust tracking and add a stroke or offset shadow to feel drawn.
6. **Run the thumbnail check** (`comic_compose.py check`), then fix the problems it flags.
7. **Back cover and title page** from the same template, simpler.

## 6. Cover prompts (compile order)

Medium + style rule → cover type and one focal subject → composition (where the calm logo zone is, e.g. "top third calm and dark") → palette (named) → character/object anchors (+ model-sheet references with role) → single mood line → exclusions in the engine's way (text-free art if composite). Example (illustrative, adapt):

`Painted comic cover illustration, flat color planes and dry-brush edges. A giant salt-crusted brass ledger lying open on a cracked pan floor, a tiny figure in a faded green smock walking away along the horizon; low camera, ledger fills the lower two thirds; top third calm pale sky for a logo. Palette: persimmon, bleached cotton, slate. No text, no letters, no logos.`

## 7. Packaging

- **Trim sizes:** US comic 6.625 x 10.25 in; manga 5 x 7.5 in (check printer; tankobon sizes vary); digest 5.5 x 8.5 in; keep to the printer's template when named.
- **Bleed:** add 0.125 in on all sides to art that touches the edge; **safe area:** keep all critical content and text at least 0.25 in inside trim (some printers specify differently; the printer's template wins).
- **Resolution:** 300 dpi at final size (e.g. 6.875 x 10.5 in with bleed = 2063 x 3150 px). Most image engines can't output this natively: upscale carefully (a reputable upscaler), or compose at the printer-needed size and say so; mark any page that is upscaled.
- **Color:** produce RGB for web; note that print shops convert to CMYK; saturated cyan, neon green and electric violet shift on conversion. If print is the goal, mention it and avoid out-of-gamut neons in the palette.
- **Covers for print:** cover spreads need spine width from page count and paper stock; get it from the printer's calculator. Don't invent a spine width.
- **Files:** `package` in the script writes `book.pdf` (single pages in reading order), `book.cbz`, `contact_sheet.png`, `alt_text.txt`. Cover files: `cover_front`, `cover_back`, `title_page`.
- **ComicInfo:** include `ComicInfo.xml` in the CBZ (title, series, number, writer, penciller, summary, page count, reading direction `YesAndRightToLeft` for manga) so readers sort correctly.
- **Metadata honesty:** if the book includes AI-generated imagery, say so in the credits or metadata when the user or the venue requires or prefers disclosure, and ask the user's preference once.

## 8. Cover QA checklist

- [ ] Title spelled right and readable at 160 px wide
- [ ] One focal point; value structure survives grayscale
- [ ] Logo zone calm; no tangents with the title letters
- [ ] Palette and characters match the interior
- [ ] No spoilers of the turn
- [ ] Barcode/price zone reserved (if retail), credits legible
- [ ] Safe area respected; bleed extends art
- [ ] Back cover teaser under 35 words and doesn't repeat the front tagline

## 9. Gaps this stage closes

- There was no cover, back cover, title page, spine or packaging stage.
- No thumbnail test, hierarchy or trade-dress guidance.
- No print specs (trim, bleed, safe area, dpi, CMYK note) or ComicInfo.
