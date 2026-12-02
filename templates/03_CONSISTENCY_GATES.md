# 03. Automated Consistency & Quality Gates Specification

Nine mandatory gates that prevent visual drift, look misalignment, hair-color shifting, continuity errors, weapon deformities, duplicate imagery, and incomplete volumes across multi-volume comic generation scripts.

---

## Gate Summary Matrix

| Gate ID | Name | Type | Blocking? | Failure Action |
| :--- | :--- | :--- | :--- | :--- |
| **G1** | Story & Beat Fidelity | Deterministic Schema | Hard Fail | Reject script edit; require matching outline beat |
| **G2** | Character Design & No-Drift | Deterministic Rules | Hard Fail | Inject character lock constraints into prompt |
| **G3** | Continuity State Machine | Cross-Page Graph | Hard Fail | Block generation if state regresses (e.g., healed injury) |
| **G4** | Anti-Duplication & Uniqueness | Hash & Layout Diff | Hard Fail | Block duplicate image paths, repeated layouts, or backstage sheet leaks |
| **G5** | Style & Craft Compliance | Prompt Linter | Soft/Hard | Strip banned keywords (`neon cyberpunk`, `anime chibi`) |
| **G6** | Multimodal Vision Critic | AI Vision Audit | Hard Fail | Auto-retry generation with critic correction directives (max 3x) |
| **G7** | Volume & Series Completeness | Aggregate Audit | Hard Fail | Prevent volume lock until `N/N` pages pass G1–G6, G8, & G9 |
| **G8** | Weapon Ownership, Anatomy & Calling Physics | Deterministic + Vision | Hard Fail | Block detached hands, misowned blades, or broken overhead sword calls |
| **G9** | Visual Look, Solid Hair Pigment & Style Cohesiveness | Deterministic + Vision | Hard Fail | Block off-model bright/flat looks, hair-color shifts (white/gray/black), or stage-fight aspect breaks |
| **G15** | Unified World Tools & Silk-Tech Hardware | Deterministic + Vision | Hard Fail | Block paper-vs-digital mixing (no paper scrolls/bills/books alongside holo-slates) |
| **G16** | Combatant Separation & Anti-Merge Lock | Deterministic + Vision | Hard Fail | Block head-grafts, merged torsos, wrist-welded swords, and enclosed mech helmets |
| **G17** | Facial Landmark, Scar Side & Head Lock | Deterministic + Vision | Hard Fail | Lock Han Jiu square jaw/brows and prevent cheek-wound left-right flips |
| **G18** | Heavy Greatsword Geometry & Generator Safeguards | Deterministic + Vision | Hard Fail | Prevent Iron Funeral blade-to-blade melting, chest impalement fusion, and floppy steel |

---

## Detailed Gate Definitions

### Gate 1 — Story & Beat Fidelity (`G1`)
- Every page must map 1:1 to a canonical `volume`, `chapter`, and `page` index (`1..60`, `>= 28` pages per volume).
- Must reference a valid `locationId` from the Story Bible.
- Must contain between `3` and `7` panels (or `1`–`3` if explicitly designated `splash` / `double-spread`).
- Must not introduce unauthorized characters outside the canonical cast list.

### Gate 2 — Character Appearance & No-Drift (`G2`)
- **Protagonist Physique & Silhouette Lock**: Present-day protagonist prompt must enforce exact build (`fat, heavy, broad-waisted, prominent bare belly`) and immutable silhouette across every frame.
- **Strict Hair, Hatless & Wardrobe Lock**: Zero random headgear (`NO straw hats, bamboo hats, wide-brim hats, caps, or hoods`), zero unauthorized hair re-styling (`loose medium wavy gray-streaked hair—NEVER tied in a topknot/bun or cut short`), and zero wardrobe drift (`EXACT SAME wide-open ragged dark charcoal coat over bare chest/belly—NEVER closed robes or white undershirts`). Any script or image violating this fails immediately and is queued for regeneration.
- **Flashback Variant Guard**: Young/athletic build is strictly prohibited outside designated flashback chapters (e.g., `Vol VI Ch 1–4` or archival photo in `Vol IV P4`).
- **Companion Lock**: Companion creature (`Xiao Bai`) must retain exact metallic white fox anatomy and exact active tail count (`9` normally; `8` after `Vol X P11` sacrifice).
- **Antagonist Restraint**: Antagonist (`Dark Qi Master`) must remain in refined human robes until `Vol X P1`. Full multi-limbed transformation is blocked in Volumes I–IX.

### Gate 3 — Continuity State Machine (`G3`)
- **Monotonic Health Decline**: Protagonist's injury/heart condition stage (`1..10`) must be monotonically non-decreasing across Volumes I–X (`heartStage(page_n) >= heartStage(page_n-1)`). He never spontaneously recovers.
- **Weapon Economy**: Full 7-blade deployment is restricted to pivotal battles (`Vol I P25-26`, `Vol II P21-22`, `Vol V P24`, `Vol VII P21`, `Vol VIII P20`, `Vol IX`, `Vol X`). Minor street skirmishes use 1–3 blades.
- **Motif Continuity**: Tea-house scenes must preserve the 8-cup geometry (7 empty for dead comrades + 1 for protagonist; final page: 7 empty, 1 full).

### Gate 4 — Anti-Duplication & Raw-Draft / Reference-Sheet Exclusion (`G4`)
- **Unique Image URI**: `Set(imageUrls).size === totalIllustratedPages`. Zero image file paths may be shared between two pages.
- **Zero Reference Collages or Sheets in Published Comic**: Raw multi-page draft assets (`/assets/aistudio/*`), backstage Character/Weapon Sheets (`/assets/sheets/*`), and `"Initial Draft"` / `"Reference Plate"` labels are strictly forbidden inside reader pages (`G4` hard reject); keep them backstage as multimodal prompt context only.
- **Layout Diversity**: No three consecutive pages may share the exact same panel `layout` template.
- **Prompt Fingerprint**: Normalized visual direction fingerprint must be unique across all pages so the generator never produces near-identical compositions.

### Gate 5 — Wuxia & Manga Style Compliance (`G5`)
- **Required Style Tokens**: Heavy black ink cross-hatching, weathered brush linework, painterly ink-wash colors, crisp black panel gutters, aged parchment caption boxes (`#EFE6D1`).
- **Banned Tokens & Prompt Leak Guard**: `generic anime`, `chibi`, `clean vector cel-shading`, `random neon cyberpunk clutter`, `3D glossy render`, `plain black smoke` (for Dark Qi), AND any internal gate label (`GATE 1..9`) leaking into compiled prompt headings.

### Gate 6 — Multimodal Vision Critic (`G6`)
An automated vision model inspects `(candidateImage, masterStyleTruth, characterSheets, pageSpec)` and scores 7 criteria (`0–100`):
1. `styleAlignment` (>= 78): Matches ink-wash cross-hatched reference aesthetic as a single standalone page (never a collage).
2. `characterFidelity` (>= 78): Protagonist build, **100% hatless head, solid jet-black hair (zero white/silver/gray drift), exact open-coat wardrobe**, companion anatomy, and villain restraint match canon with zero drift.
3. `textLegibility` (>= 78): No garbled/hallucinated gibberish or leaked internal tokens inside speech bubbles or captions.
4. `panelStructure` (>= 78): Clear panel separation, readable action geography.
5. `zeroDrift` (>= 78): No modern cyberpunk clutter or unauthorized props.
6. `weaponPhysics` (>= 78): ALL weapons match futuristic cybernetic/digital engineering (carbon-titanium alloys, fine micro-circuit spines, cryo-edges, capacitor vents—zero plain medieval rustic iron and zero thick glowing toy lightsabers), blade geometry matches named weapon `shapeSpec`, attached 5-fingered hands grip below crossguards, and knockback/force vectors push the losing attacker backward rather than the grounded victor.
7. `styleCohesiveness` (>= 80): Gate 9 look-match check comparing darkness, chiaroscuro grit, solid hair color, and aspect rhythm directly against the attached backstage Character Sheets and Cool Master Plates.
If any score falls below threshold, Gate 6 outputs explicit `correctionDirectives` and triggers regeneration.

### Gate 7 — Completeness Lock (`G7`)
- Series target: `10 volumes` (`>= 28` pages each; `288+` total in extended wuxia editions).
- Volume `V` is unlocked/complete only when `N/N` pages pass G1–G6, G8, and G9 with `0` broken image assets, `0` inconsistent character appearances, and `0` raw draft collages.

### Gate 8 — Cybernetic Weapon Naming, Tier Progression, Shape Consistency & Force Vectors (`G8`)
- **All-Cybernetic / Digital World Rule**: In this future setting, every sword (protagonist and opponents alike) is a precision cybernetic or digital weapon—crafted from dark carbon-titanium, tungsten hydraulic rails, cryo-carbon edges, optical graphene, or plasma cores. Zero plain rustic medieval iron blades.
- **Simplest-First Progression**: Early battles (`Vol I Ch 1–3`) deploy streamlined entry-tier cybernetic **Tier 1** blades (*Heaven's Fang* cyan-circuit jian, *Drunken Moon* cryo-carbon curved dao, *Iron Funeral* tungsten hydraulic slab). Tier 2/3 optical/plasma/spatial swords remain sealed until escalation chapters.
- **Immutable Shape & Guard Lock**: Every prompt injects the exact `shapeSpec`, `guardSpec`, `hiltSpec`, and `forbiddenShape` of each named sword so blade silhouettes stay consistent across chapters.
- **Wielder Ownership & Hand Anatomy**: Canonical blades belong strictly to the protagonist (or authorized companion storage), held cleanly inside attached 5-fingered hands below the crossguard—never detached hands, backward hilts, or blades sprouting from knuckles.
- **Unambiguous Strike & Knockback Force Vectors**: Armed pages must specify `combatPhysics` (`attackerSide`, `victorGrounded`, `forceDirection`, `maxBladesInFrame <= 7`). Heavy downward or forward strikes push the **opponent** backward; never depict a giant blade pushing the wielder backward awkwardly.
- **Calling Swords from the Heavens**: Overhead/skyward sword summons orient all blades tip-forward along clean converging arc rails toward the target—never exceeding `maxBladesInFrame <= 7`.

### Gate 9 — Visual Look, Solid Hair Pigment & Style Cohesiveness (`G9`)
- **Backstage Character & Weapon Reference Sheets Mandatory**: Requires canonical Character Sheets (`sheet_han_jiu_canonical`, `sheet_xiao_bai_challengers`) + Arsenal Sheet (`sheet_seven_cyber_swords`) + Master Dark Ink-Wash Truth Plates to be generated/available backstage and sent directly in every image generation call.
- **Solid Hair Pigment Lock (No White / Gray / Black Flip-Flopping)**: Protagonist hair must specify an unmistakable single solid pigment lock (`SOLID JET-BLACK #141210` — rejecting `gray-streaked`, `temple gray`, `silver hair`, or `white hair` that cause models to vary hair color panel-to-panel).
- **Zero Off-Model Lighting or Weapon Glow Drift**: Rejects bright flat pastel webtoon cel-shading, thick plastic toy lightsaber glows, and golden angel halos in sky.
- **Fight Sequence Aspect-Ratio Rhythm**: Tournament/stage fight pages must preserve consistent `3:4` framing so wide `16:9` splashes never collide awkwardly mid-bout.

### Gates 15–18 — Silk-Tech Material Unity, Anti-Merge, Facial Landmarks & Greatsword Framing (`G15–G18`)
- **G15 World Tools Consistency**: Every personal record, bill, umbrella, lantern, and token uses unified **Silk-Tech & Jade-Brass Optical Hardware** (optical slates, holographic tables, silk-membrane lattice lanterns, oiled-silk umbrellas, woven silk scrolls). Paper stationery props (`paper scroll`, `paper bill`, `paper hardcover book`) are blocked.
- **G16 Combatant Separation & Anti-Merge Lock**: Enforces unmistakable air gaps and unbroken dark ink outlines separating fighters in combat—never grafting an opponent's head onto Han Jiu, welding swords onto forearms, fusing blades together, or forcing bare-headed rivals into enclosed mech helmets.
- **G17 Facial Landmark & Scar Lock**: Locks Han Jiu's square stubbled jaw, broad nose, scowling horizontal brows, and LEFT pectoral scar across every frame; prevents facial cheek wounds from jumping sides across panels.
- **G18 Heavy Greatsword Geometry**: Keeps heavy dark-tungsten `Iron Funeral` unbent and rigid (`118 cm × 14 cm`), separating impact contact cleanly with distinct black ink outlines rather than welded L/T steel blobs.
