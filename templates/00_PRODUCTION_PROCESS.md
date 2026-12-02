# 00. Graphic Novel Production Process Template

A reusable, script-agnostic production workflow for producing long-form, multi-volume illustrated manga, wuxia, and graphic novels with zero visual drift and full story continuity.

---

## 1. Core Principles

1. **Story First, Generation Second**: Never generate isolated images from loose summaries. Every page must first exist as a deterministic, structured page script containing panel geometry, camera shots, dialogue, narration, active props, weapon force vectors, and continuity state.
2. **Backstage Character & Weapon Reference Sheets (No Raw Draft Collages in Final Comic)**: Generate dedicated backstage turnaround Character Sheets and Weapon Arsenal Sheets anchored to cool master reference paintings, and pass them as multimodal prompt context into every generation call—NEVER embed raw draft collages or sheets directly into published comic pages (`Gate 4`).
3. **Gate-Before-Accept**: No generated page enters the final compiled volume until it passes all automated deterministic gates (`G1–G5, G8, G9`) and the multimodal vision inspection gate (`G6 + G9`).
4. **No Duplicate Assets**: Every page ID maps to a unique single-page output path and unique visual composition fingerprint. Reusing an image across two story pages is a hard failure.

---

## 2. Standard Production Pipeline

### Stage A — World & Continuity Locking
1. Author `01_STORY_BIBLE_TEMPLATE.md` with fixed Character Sheets, Location Sheets, Weapon/Prop Specs, and State Progression Matrices (e.g., injury/age/equipment progression across volumes).
2. Lock Typography & Lettering rules (`02_TYPOGRAPHY_AND_LETTERING.md`).
3. Lock Visual Style & Craft constraints (`04_MANGA_WUXIA_STYLE_GUIDE.md`).

### Stage B — Full-Series Scripting & Wuxia Duel Splitting
1. Break every Volume into Chapters and exact Pages (minimum `28` pages per volume; split dense wuxia sword fights into `30–36+` pages so stance, breath, footwork, steel clash, and disarm read clearly without rushing).
2. Assign each page:
   - `pageId` (`volXX-pYY`)
   - `layout` (`splash`, `grid-3`, `grid-4`, `grid-5`, `grid-6`, `strip-4`, `cinematic-3`, `split-wide`) — consecutive pages must vary layout.
   - `locationId` (must match a canonical Location Sheet).
   - `charactersPresent` (strict canon list + age/state variant).
   - `activeSwords[]` + `combatPhysics` (`attackerSide`, `victorGrounded`, `forceDirection`, `maxBladesInFrame <= 7`) on every armed combat page. In futuristic worlds, ALL weapons are cybernetic/digital; early-battle pages (`Vol 1 Ch 1–3`) use streamlined entry-tier (**Tier 1**) cybernetic blades before unlocking Tier 2–3 arrays.
   - `panels[]` (3–7 panels with shot framing, choreography geography, speech bubbles, narration captions, SFX).

### Stage C — Pre-Generation Gate Check (Gates 1–5, 8 & 9)
Run deterministic validators before invoking any image model:
- Verify story beat alignment and authorized cast/locations (`G1`).
- Verify zero character drift (`G2`: exact build, **100% hatless**, exact solid hair pigment, exact open-coat wardrobe) and zero continuity regressions (`G3`).
- Verify no duplicate panel layouts, duplicate images, prompt fingerprints, or leaked `/assets/aistudio/` or `/assets/sheets/` backstage assets (`G4`).
- Verify zero internal code labels (`GATE 9`, etc.) inside compiled prompt headers (`G5`).
- Verify `G8` weapon naming, Tier 1 streamlined cybernetic simplicity, immutable cybernetic blade shape/guard/hilt geometry, and unambiguous `combatPhysics` force vectors (`victorGrounded = true`).
- Verify `G9` visual look cohesiveness: backstage Character/Weapon Sheets exist, solid hair pigment lock is injected, scripts contain no bright flat pastel / halo / silver-or-gray hair drift, and action sequences preserve cohesive aspect-ratio rhythm.

### Stage D — Character-Sheet & Reference-Anchored Single-Page Generation
1. Compile the standalone single-page prompt using `05_PAGE_PROMPT_TEMPLATE.md` (`NEVER` a two-page collage).
2. Send canonical backstage **Character Sheets**, **Cybernetic Weapon Sheets**, and **Master Style Truth Plates** as inline multimodal context into every image request.
3. Generate candidate single-page image at target aspect ratio (`3:4` for standard graphic novel pages & duels, `16:9` for explicit chapter opening spreads).

### Stage E — Multimodal Vision Audit & Auto-Retry Loop (Gate 6 + Gate 8 + Gate 9)
1. Pass the candidate image + the style reference + Character/Weapon Sheets + page requirements to a Vision Critic model.
2. Inspect for:
   - **Style Match & Gate 9 Look Cohesiveness**: Dark moody rain-slate + amber chiaroscuro, coarse nib cross-hatching, solid immutable hair color (never drifting white/gray/black across panels), uniform aspect rhythm, no flat webtoon cel-shading or bright glowing toy lightsabers.
   - **Character Appearance Lock**: Exact body build, age, scars, companion limb/tail count, **exact hair length/color (zero random topknots/buns/white-silver shifts), zero unauthorized hats, and identical wardrobe**.
   - **Weapon & Hand Anatomy (Gate 8)**: Futuristic cybernetic/digital weapon hardware, held cleanly in the right owner's attached 5-fingered hand, zero detached hands or backward hilts, proper strike knockback, and tip-forward trajectories when calling swords from the heavens.
   - **Text & Bubble Integrity**: No garbled pseudo-letters, no leaked prompt instructions inside captions.
   - **Choreography Clarity**: Readable spatial geography matching the page script.
3. If `PASS`: Save to permanent storage (`generated-pages/{pageId}.png`) and record audit hash.
4. If `FAIL`: Extract the critic's `correctionDirectives`, append them to the prompt's `CORRECTION_OVERRIDE` block, and retry (max 3 attempts). If still failing after max retries, flag for manual prompt adjustment.

### Stage F — Volume & Series Completion Lock (Gate 7)
A volume is marked `COMPLETE` only when:
- All pages in the volume (`>= 28` canonical pages) have verified scripts.
- All pages have unique, non-broken single-page image files (zero raw draft collages).
- All pages pass Gates 1–6 and Gate 8 with zero unresolved drift warnings.
