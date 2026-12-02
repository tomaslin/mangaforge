# 01. Story Bible & Continuity Schema Template

Use this template to structure any serialized comic, manga, or graphic novel project so automated generation scripts can enforce canon without hallucination.

---

## 1. Project Metadata
```yaml
title: "<SERIES_TITLE>"
subtitle: "<NATIVE_OR_SUBTITLE>"
format:
  volumes: 10
  min_pages_per_volume: 28
  extended_wuxia_volumes: "Split multi-beat duels across 30–36+ pages as needed"
genre: ["<PRIMARY_GENRE>", "<SECONDARY_GENRE>", "<TONE>"]
visual_approach: "<ART_MEDIUM_AND_LIGHTING_SUMMARY>"
central_thesis: "<ONE_SENTENCE_THEMATIC_CORE>"
```

---

## 2. Universe & Aesthetic Rules
- **Civilization State**: Define whether prosperous, decaying, ancient, or futuristic, and explicitly list what **must not** appear (e.g., *No generic cyberpunk wire clutter or random neon signage*).
- **Technology / Magic Integration**: How power systems physically interface with bodies, garments, and architecture.
- **Signature Visual Motif**: Describe how supernatural/alien elements look (e.g., *Dark energy = liquid black ink + fractured geometry + wrong reflections, NEVER generic black smoke*).

---

## 3. Recurring Location Anchors
Design once, reuse across all volumes. Every scene must reference one `locationId`:

| `locationId` | Name | Story Function | Fixed Architectural Landmarks | Color Palette |
| :--- | :--- | :--- | :--- | :--- |
| `loc_anchor_1` | `<Primary Sanctuary>` | Emotional anchor | `<Window, table, cup count, lighting>` | `<Warm amber, dark wood, rain blue>` |
| `loc_anchor_2` | `<Public Arena>` | Spectacle & escalation | `<Central platform, holographic banners>` | `<Ivory, gold, electric cyan>` |
| `loc_anchor_3` | `<Mystery Venue>` | Investigation & noir | `<Red silk corridors, hidden service halls>` | `<Vermilion, crimson, lacquer black>` |

---

## 4. Character Design Locks (Zero-Drift Specs)
Every recurring character must define immutable physical traits and forbidden drift traits:

```yaml
character_id: "<char_id>"
name: "<Display Name>"
age: <number>
reference_sheet_uri: "/assets/sheets/sheet_<char_id>_canonical.jpg" # Sent backstage to image generator
build_lock: "<Exact body proportions—e.g. heavy, broad-waisted, prominent bare belly>"
head_and_hair_lock: "<Always 100% HATLESS; exact SOLID immutable hair pigment e.g. #141210 jet-black — ZERO white/silver/gray shifting, NEVER topknot/bun>"
wardrobe_lock: "<Exact immutable outfit—e.g. wide-open tattered dark charcoal outer coat over bare chest/belly, dark sash + flask, dark trousers>"
forbidden_drift:
  - "NEVER draw thin, muscular, or conventionally handsome in present timeline"
  - "NEVER shift hair pigment between white, gray, and black across panels"
  - "NEVER introduce random hats (straw hat, bamboo hat, cap), hair buns/topknots, closed clean robes, or white undershirts"
  - "NEVER remove signature prop or companion"
timeline_variants:
  - id: "young_flashback"
    allowed_chapters: ["Vol VI Ch 1-4", "Vol IV P4 archive"]
    build_lock: "Lean, athletic, disciplined, clean-shaven"
```

---

## 4b. Named Cybernetic Weapons, Tiers & Immutable Shape Locks
In a futuristic world where weapons are digital and cybernetic, every signature weapon must be named, assigned an unlock tier, and locked to exact cybernetic geometry so illustrations never morph blades or fall back to rustic medieval iron:

```yaml
weapon_id: "<weapon_id>"
name: "<Display Name>"
native_name: "<Native Script · Pinyin>"
tier: 1 # 1 = Entry cybernetic alloy/circuit blade (early battles), 2 = Optical/fiber servo precision, 3 = Plasma/spatial-phase core
length_cm: 95
shape_spec: "<Exact carbon-titanium/tungsten blade width, edge curve, micro-circuit spine, capacitor vents, and point taper>"
guard_spec: "<Exact cybernetic crossguard shape and optical diode/latch hardware>"
hilt_spec: "<Exact conductive grip wrap and neural-link pommel>"
forbidden_shape: "<Silhouettes or rustic non-cybernetic medieval iron strictly banned>"
```

---

## 5. Progression State Matrix
Track irreversible changes across volumes so late-stage consequences never revert:

| Volume | Protagonist Condition | Companion State | Antagonist Reveal Tier | Signature Technique Usage |
| :--- | :--- | :--- | :--- | :--- |
| `I` | Subtle concealed symptom | 9 tails intact | Hidden / silhouette | Rare (final chapter only) |
| `II–V` | Escalating visible fatigue | 9 tails active | Distorted reflections | Selective counter-moves |
| `VI` | Origin flashback of injury | Prototype origin | Historical encounter | Full military unit |
| `VII–IX` | Critical medical warning | Hacks / combats | Restrained human form | Controlled formations |
| `X` | Catastrophic failure at victory | 8th tail sacrificed | Full transformation -> defeat | All 7 blades in sequence |

---

## 6. Page-by-Page Script Schema
```json
{
  "id": "vol01-p01",
  "volume": 1,
  "chapter": 1,
  "page": 1,
  "title": "The City Before Dawn",
  "locationId": "loc_jade_capital",
  "layout": "splash",
  "aspectRatio": "3:4",
  "continuity": {
    "heartStage": 1,
    "activeSwords": [],
    "characters": ["han_jiu"],
    "xiaoBaiTails": 9
  },
  "narration": ["Jade Capital. Before dawn."],
  "panels": [
    {
      "panelNumber": 1,
      "shotType": "Extreme Wide Establishing",
      "visualDirection": "Rain-slicked canals, floating lanterns, white jade towers, distant tournament holograms.",
      "dialogue": [],
      "sfx": ""
    }
  ]
}
```
