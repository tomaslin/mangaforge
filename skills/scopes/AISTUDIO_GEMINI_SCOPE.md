---
name: aistudio-gemini-scope
scope: AISTUDIO
description: Hardened single-pass safeguards for Google AI Studio / @google/genai Gemini native image models (gemini-3.1-flash-lite-image, gemini-nano-banana-2.1)—fixing reference pose-cloning, duplicate speech bubbles, prop/weapon teleportation, grey digital-anime drift, and aspect collapses.
---

# Image Scope: AISTUDIO (Gemini Image Direct Pipeline)

Multimodal Gemini image models (`gemini-3.1-flash-lite-image`, `gemini-nano-banana-2.1`) excel at page-level sequential comprehension and typography—**yet left unguarded they fall into 5 predictable failure modes**: (1) pose-cloning attached reference plates, (2) spawning duplicate or echoed speech bubbles, (3) drifting held weapons/props across panels, (4) smoothing ink into flat digital anime with grey shadows, and (5) leaking speaker prefixes (`"Mara:"`) inside balloons.

---

## Diagnosed System Flaws & Direct Single-Pass Guards

### 1. Reference Image Pose-Cloning Bug (Role-Labeled Attachment Fix)
- **Flaw:** Attaching raw `inlineData` images without an explicit role instruction causes Gemini to trace the exact camera angle, seating pose, or panel framing of the reference plate instead of following the new page script!
- **Guard:** Attach **max 2 mode-matched reference images** (`tech-on` or `tech-off`) AND precede them in `parts` with an explicit semantic fence:
  > *"ATTACHED REFERENCE PLATES (STYLE, PALETTE & FACIAL/WARDROBE IDENTITY ANCHORS ONLY): Match the graphic seinen linework, Breccia ink chiaroscuro grain, Neo-Andean hue density, and Mara/Jude likenesses. STRICTLY IGNORE the reference plates' poses, panel grids, speech bubbles, and camera angles—render ONLY the new layout, choreography, props, and dialogue specified below."*

### 2. Duplicate Speech Bubbles, Echo Text & Speaker-Prefix Leaks
- **Flaw:** When multi-panel scripts include both narration and dialogue—or long lines—Gemini frequently hallucinates a **second duplicate balloon**, repeats the opening phrase inside another panel, prints `"Mara:"` inside the bubble, or renders stray gibberish wall text.
- **Guard (Single-Occurrence Fencing + Negative Space):**
  - Keep bubbles crisp (`≤ 14–18 words`, max **2 bubbles per panel**) and reserve calm upper shadow sky per panel (`Balloon Sky Space`).
  - Wrap every spoken line identically:
    `Speech bubble appearing ONCE in this panel pointing cleanly to <speaker> (NEVER print "<speaker>:" prefix, NEVER duplicate this bubble, NEVER echo words across panels): "<exact line>"`
  - Add top-level typographic guard: `ZERO stray signs, watermarks, page banners, footers, or repeated dialogue echoes.`

### 3. Weapon, Prop & Costume Drift Across Panels
- **Flaw:** Gemini treats Panel 1..4 independently when props aren't anchored inside the panel line—turning a silver mug into glass, swapping a blade from right hand to left, or erasing Mara's wet rain coat half-way down the page.
- **Guard:** Inject `[PROP_AND_WEAPON_PERMANENCE]` + `[COSTUME_CONTINUITY]` at page level AND echo **Hand Ownership + Prop State** inside action panels (`"right ink-stained fingers gripping chipped brass lantern"`, `"unbuttoned collar flipped inside-out"`).

### 4. Defeating Gemini's "Clean Digital Anime / Flat Grey" Default
- **Guard:** Separate **Flats / Color Holds** from **Colored Light / Shadows** explicitly:
  - *Line & Texture:* Graphic seinen ink (Otomo/Matsumoto) + Alberto Breccia dry-brush scrape + Carlos Nine watercolor grain + Freddy Mamani Neo-Andean geometric latticework.
  - *Zero-Grey Shadow Rule:* Warm light → **deep indigo, plum, or peacock teal** shadows; cool light → **rich burgundy, umber, or violet** shadows. Add **70/20/10 saturation**, **tinted Color-Hold background ink**, **rim silhouettes**, and **colored puddle bounce glow**.

### 5. Zero-Barrier Direct Display Protocol
- Dispatch straight to `gemini-3.1-flash-lite-image` (standard) or `gemini-nano-banana-2.1` (`2K` master) with locked `imageConfig: { aspectRatio }` (`3:4` or `16:9`), gentle transient backoff only (`!msg.includes('limit: 0')`), and **zero automated verification gates hiding rendered artwork**. Optional vision audit remains strictly on-demand.
