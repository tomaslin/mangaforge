---
name: defect-triage-and-repair
description: Catalog of AI comic render defects with severity, cause hypotheses and ordered repair recipes. Read whenever a render comes back wrong.
---

# Defect Triage & Repair

Order of operations: identify → classify severity → apply the first repair that fits the budget → re-check. Repairs are bounded by the quality tier.

| Defect | Severity | Likely causes (hypotheses) | Repair order |
|---|---|---|---|
| **Misspelled / garbled text** | Critical | too much text, small text, unusual words | 1 shorten line; 2 letter-by-letter spelling + "render exactly"; 3 higher quality setting for the engine; 4 switch to composite lettering |
| **Duplicate / phantom balloon** | Critical | caption + dialogue overlap, long lines, crowded panel | 1 remove caption from prompt; 2 reduce to 1 balloon; 3 composite lettering |
| **Name tag inside balloon** | Critical | speaker names in the quote line | remove names from the quoted string; put the speaker only outside the quote |
| **Wrong character / face drift** | Critical | no reference, weak anchor, many characters | 1 attach model sheet with role label; 2 move anchor string to the start; 3 one character per panel + composite; 4 targeted edit with "change only the face to match Image 1" |
| **Extra or fused limbs / wrong finger count** | Critical (hero), Major (background) | complex pose, tiny hands, crowds | 1 re-pose with a prop in hand or hands hidden; 2 targeted edit of hand region; 3 crop tighter or swap to detail panel |
| **Prop in wrong hand / wrong state** | Critical if plot beat, else Major | no hand+screen-side statement, mirrored | 1 state "[screen-left] right hand"; 2 targeted edit; 3 move prop to a table or pocket for the panel |
| **Prop teleports/vanishes** | Major | prop not named in panel | name it in every panel or state "not in frame" |
| **Panel borders broken / uneven gutters / merged panels** | Major (print: Critical) | too many panels, diagonal layouts | switch to composite mode |
| **Panel order unreadable** | Critical | irregular layout, no reading cue | use archetype from library; add a flow cue (gaze, vector) |
| **Screen-direction flip** | Major | no axis statement | restate axis per panel; add establishing or neutral shot |
| **Global color cast (amber/sepia/teal)** | Major | warm/cool lighting words, "golden", "cinematic" | restate light as a specific source and shadow hue; put palette line near the start; remove words that suggest grading; if the engine allows, add "neutral white balance" in positive form ("clean daylight white balance") |
| **Plastic skin / gloss** | Major | no surface/material words | add pore, stubble, paper tooth, line behavior; reduce "beautiful/perfect"; add one imperfection |
| **AI face sameness across cast** | Major | no cast variation | revise anchors (age, face shape, asymmetry), use model sheets |
| **Tangent at hero panel** | Major | placement undefined | adjust crop or add overlap/gap statement |
| **Generic setting** | Major | location not specified | add 2-3 specific objects, materials, wear; location sheet reference |
| **Lettering on faces/hands** | Major | no balloon zone | add calm zone in the prompt; composite lettering |
| **Weak acting / blank stare** | Major | emotion words instead of behavior | rewrite action line as drawable behavior with eyeline |
| **Truncated or ignored late-panel instructions (local models)** | Major | prompt too long | proportional per-panel budget; split into one panel per render |
| **Style drift across pages** | Major | no style plate, varied wording | use style plate reference; keep style line verbatim; seed fixed where possible |
| **Over-stuffed detail / no focus** | Minor-Major | too many adjectives | cut to 1 focus + 2 supports; add "quiet area" |
| **Unwanted watermark/signature/logo** | Major | model habit | state exclusion (where supported) or crop/inpaint |
| **Anatomy proportion problems (tiny head, long torso)** | Major | extreme perspective | reduce perspective; choose medium shot |
| **Content moderation refusal** | blocking | prompt text read as unsafe | rephrase literal violence cinematically; keep ages unambiguous; remove real names; if repeated, change the beat to its aftermath |

## Targeted-edit prompt pattern

`Edit the image: change ONLY [region/element] so that [new state]. Preserve identity, costume, composition, lighting, palette, line style and all other text exactly.` (Where supported, supply a mask or a markup overlay.)

## When to stop

If a panel fails twice at its tier budget, **simplify the panel's job** (Stage 4) rather than adding more instructions. The most common cause of persistent failure is an overloaded panel.

## Logging

Record `page.panel | defect | severity | action | result`. Report remaining Critical defects to the user explicitly.
