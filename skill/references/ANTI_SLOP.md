---
name: anti-slop
description: What "AI slop" is in comics, why it happens, and a five-layer audit (concept, narrative, visual, lettering, production) with the Specificity Ladder and selection practice. Read at Stage 0 and Stage 7.
---

# Anti-Slop: Principles, Specificity Ladder & Audit

## 1. What slop is (working definition)

Slop is output that is technically competent but interchangeable: it could be swapped into another project with a name change. Research and practitioner write-ups converge on the same cause: **slop is the statistical average returned when the brief is generic.** Missing or vague elements are filled with whatever is most common in the training data: the same "AI face", settings that could be anywhere, glossy lighting, the same trending prompt tokens. A second driver is **volume without selection**: studies of AI-assisted creators report that average novelty per image can drop when people generate a lot and curate little. A third is **prompt monoculture**: when many people use the same style tokens (famous directors, famous artists, "cinematic"), outputs converge on the same look.

Implications for this skill:

1. Slop is mostly a **brief problem**, so fix it at Stage 0, not with a longer prompt later.
2. A fixed house style on every project is itself slop (the old skill did this). Choose per idea.
3. **Selection is part of production**: generate candidates for key pages and choose.
4. Avoid popular-token monoculture: describe qualities, mix influences across media/eras, anchor in specifics from outside the model's favorites.
5. Start from references outside the algorithm: real objects, places, textiles, photographs the user supplies, museum or archive material the user can name. Ask the user for one reference image or object when it would help (do not block).

## 2. The Specificity Ladder (apply to every noun that matters)

Rewrite until a stranger could not mistake it for another project. Climb at least three rungs for the nouns in the Production Sheet (place, object, character, weather, food, vehicle, sign).

| Rung | Example | Status |
|---|---|---|
| 0 Generic | "a woman in a kitchen" | slop |
| 1 Category | "a fisherwoman in a harbor kitchen" | weak |
| 2 Material | "in a harbor kitchen with a blackened iron stove and tarred rope on hooks" | better |
| 3 History/wear | "stove lid replaced with a hubcap, rope hooks bent from years of weight" | good |
| 4 Relationship | "the hubcap is from her late brother's truck; she cooks around it" | distinctive (and drawable) |

A page needs at least **three rung-3+ details** visible on it, and one of them should recur elsewhere in the book (a motif).

## 3. The five layers of slop and their audits

### Layer A: Concept
Tells: premise stated in a stock phrase ("a lone hero must save the world"); ending states the moral; setting is "a city"; cast is two young beautiful leads and a mentor; theme named in dialogue.
Fix: Stage 0 premise test; anti-default list; controlling idea with cause; ending as an image.

### Layer B: Narrative & language
Tells: names that appear everywhere in AI fiction; therapy-speak ("I need you to know..."); characters explain their feelings; every scene has a twinkling, tidy line at its end; tension resolved by a speech; all characters speak in the same polite rhythm; similes from a stock shelf (tapestry, symphony, dance, whisper of...).
Fix: voice fingerprints (Stage 1); pick names from the setting's own naming practice and avoid the first name that came to mind; delete the last line of any scene that explains the scene; replace stock similes with an object from the setting.

Quick bans (revise per project): "tapestry", "a symphony of", "little did they know", "something shifted", "the air was thick with", "eyes sparkling with determination", speeches that begin "You don't understand".

### Layer C: Visual
Tells: the same beautiful symmetrical face; centered hero with symmetrical backdrop; glossy skin and hair; teal-orange or amber-everything lighting; rim light on everything; neon rain streets; "epic" hazy distance; generic costume (long coat, leather, ambiguous sci-fantasy); too many tiny decorative details with no hierarchy; identical background depth in every panel.
Fix: cast variation and imperfection (Stage 3); palette from real materials (Stage 2); vary composition (asymmetry, off-center, cropped); give every scene one **dull, true detail** (a fuse box, a plastic chair, a clothespin); rely on hierarchy (one focus, quiet areas).

### Layer D: Lettering
Tells: text-heavy balloons; every balloon the same size and weight; flat default font; sound effects as clip-art; duplicate and phantom balloons; captions that narrate.
Fix: Stage 6 strategy and rules; vary balloon size by volume; SFX as drawn objects.

### Layer E: Production
Tells: first output accepted; identical lighting across scenes; lack of a color script; uniform panel grid; same shot size repeated; all pages at the same intensity.
Fix: candidates and selection; color script by act; layout archetype variety; Stage 4 variation limits; pacing with quiet pages.

## 4. The Slop Audit (run at Stage 7; list findings, then fix the top three)

Score each 0-2 (0 = clear slop, 2 = clearly specific). Total out of 20.

1. Premise could not describe another comic
2. Setting anchored; at least 2 objects the model would not default to
3. Cast varied in age, build, face, asymmetry; silhouettes distinct
4. Dialogue passes the cover-the-names test
5. Ending is an image, not a stated moral
6. Palette comes from the setting; no unplanned global color cast
7. Compositions vary (scale, angle, symmetry, density)
8. Each page carries at least 3 rung-3+ details
9. Lettering is clean, varied, and never narrates the picture
10. Key pages chosen from multiple candidates (cover/poster), imperfections intentional

Interpretation: 16-20 distinctive; 11-15 competent but generic in places (fix the lowest three); 10 or lower regenerate the weakest layers before delivery.

## 5. Practices that reduce slop in prompts

- **Specific over adjective-heavy.** "A dented enamel kettle, cornflower blue, chipped at the spout" beats "beautiful detailed cozy kitchen".
- **Drop quality filler** ("masterpiece", "award-winning", "ultra-detailed", "8k", "cinematic lighting").
- **Name what is odd.** One deliberate oddity per panel (a wrong-colored door, mismatched chairs).
- **Photographic or archival grounding.** For settings, describe what a documentary photographer in that place would photograph. For costume, describe wear and repair.
- **Decide what it should NOT be** before generating (anti-default list) and write the **positive opposite** into the prompt (e.g. "overcast flat light" instead of "no dramatic lighting").
- **Break symmetry.** Off-center subjects, unequal masses, cropped figures.
- **Vary seeds and wording** across a book; identical wording gives identical vibe. But keep the character anchor strings verbatim.
- **Edit, don't only generate.** Use targeted edits to add imperfections and fix specifics instead of re-rolling the whole image.
- **Use the user's own material**: sketches, photos of objects, family recipes, local signage; upload as references with role labels.

## 6. Gaps this document closes

The old skill had a "kill list" of ten technical defects and a fixed anti-style, but no theory of why slop happens, no narrative-layer defenses, no specificity method, no selection practice, and no audit.
