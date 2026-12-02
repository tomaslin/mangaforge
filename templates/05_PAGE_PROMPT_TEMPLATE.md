# 05. Parameterized Comic Page Prompt Template

Use this template in external generation scripts to compile zero-drift image prompts from any page JSON object.

---

## Master Prompt Structure

```text
[STYLE_ANCHOR]
Draw a SINGLE standalone comic book page (NEVER a two-page collage or split contact sheet) in gritty silk-punk wuxia ink-wash style matching the heavy black ink cross-hatching, weathered brush linework, luminous sweeping cyan/crimson sword-aura ribbons, crisp black panel gutters, aged cream parchment narration boxes (#EFE6D1), and clean white oval speech bubbles of the attached reference plates.

[PAGE_LAYOUT]
Format: {{ASPECT_RATIO}} standalone comic page with {{PANEL_COUNT}} varied cinematic panels ({{LAYOUT_TYPE}}).

[LOCATION_AND_LIGHTING]
Setting: {{LOCATION_NAME}} — {{LOCATION_LANDMARKS}}.
Color Language & Mood: {{COLOR_PALETTE}}.

[CHARACTER_LOCKS]
{{CHARACTER_ANCHOR_BLOCKS}}

[IMMUTABLE_APPEARANCE_LOCK]
- HEAD & HAIR: 100% HATLESS in every panel (NO straw hats, bamboo hats, wide-brim hats, or caps). Exact canonical hair length & SOLID immutable hair color (e.g., #141210 SOLID JET-BLACK — ZERO white/silver/gray drift, NEVER sudden topknot/bun or short crop).
- EXACT WARDROBE & WAIST CUSTODY: Exact canonical outfit across every panel (wide-open ragged dark charcoal coat over bare chest/belly, clay flask at waist sash ONLY — ZERO hip scabbard, ZERO waist katana on present-day Han Jiu; NEVER closed clean robes or white undershirts).

[RIVAL_CHARACTER_SHEETS]
{{RIVAL_CHARACTER_SHEET_LOCKS}}

[CROWD_DENSITY_AND_ENVIRONMENT_LOCK]
- Canonical Location Sheet: {{ENVIRONMENT_SHEET_PATH}} ({{LOCATION_NAME}})
- Crowd Density Tier Lock: "{{CROWD_DENSITY}}" — {{CROWD_RULE}} (ZERO empty-to-packed crowd jumps across panels or consecutive scenes).

[DARK_FRAME_AND_BORDER_LOCK]
- Solid dark #0D0F14 outer page margins and crisp dark panel gutters across every panel (NEVER white/cream comic margins).

[ENVIRONMENT_PERSISTENCE_LOCK]
- Continuous physical location architecture ({{LOCATION_ENVIRONMENT_LOCK}}) maintained in EVERY panel — ZERO blank speed-line voids, ZERO alley-to-bridge/plaza teleports, ZERO arena-to-street/wasteland swaps.

[STYLE_COHESIVENESS_AND_REFERENCE_TRUTH]
- Canonical Reference Sheets Attached: Match the attached backstage Character Sheet, Rival Sheet, Environment Sheet, Cybernetic Weapon Sheet, and Master Style Truth Plates in chiaroscuro darkness, sweeping cyan/crimson aura trails, pigment saturation, and pen weight.
- Dark Chiaroscuro Tone Lock: Deep rain-slate indigo (#111521), amber lantern rim highlights (#D4943A), heavy nib cross-hatching, atmospheric ink splatter, and glowing cyan (#4DB8FF) / crimson (#D9383A) spirit-circuit ribbons rather than bright plastic toy lightsaber beams or golden angel halos.

[CONTINUITY_CONSTRAINTS]
- Protagonist Condition (Stage {{HEART_STAGE}}/10): {{HEART_SYMPTOM_VISUAL}}
- Active Cybernetic Weapons (Exact Named Shape & Tier Locks): {{ACTIVE_SWORDS_FULL_SHAPE_SPECS}}
- Companion State: {{COMPANION_STATE}}
- Antagonist Reveal Tier: {{ANTAGONIST_RESTRAINT_RULE}}

[ETHEREAL_FLOATING_SWORD_MANIFESTATION]
- Manifestation Mode: "{{MANIFESTATION_MODE}}" — Seven Cybernetic Blades materialize ethereally floating mid-air on luminous cyan-indigo (#4DB8FF), crimson (#D9383A), or frosted-ivory spirit-circuit trails (NEVER popping out of a phantom hip scabbard on present-day Han Jiu or disappearing mid-clash).

[SEQUENTIAL_FIGHT_FLOW_AND_TWO_ARM_LOCK]
- Two-Arm & Two-Hand Lock: Every humanoid fighter has STRICTLY 2 arms and 2 hands (ZERO 3-arm anomalies, extra sleeves, or duplicate fighters).
- Panel-Contained Blades: Every sword, saber, and hovering aura ribbon stays cleanly inside its own panel borders — NEVER poking across gutters, jutting unheld from hips, or splitting into forked double blades.
- Opponent Design & Previous-Page Spatial Handoff: {{OPPONENT_LOCK}} / {{FIGHT_FLOW_NOTE}}

[WEAPON_SHAPE_OWNERSHIP_AND_FORCE_VECTOR]
- Futuristic Cybernetic World: ALL swords (both protagonist's and opponents') are cybernetic/digital weapons (carbon-titanium alloys, micro-circuit spines, cryo-edges, capacitor vents—NEVER plain medieval iron).
- Wielder Ownership: {{WEAPON_OWNERSHIP_SPEC}} (signature blades belong strictly to Han Jiu's ethereal aura command; opponents grip only their own cybernetic hilts).
- Hand Anatomy: Any gripped weapon sits inside an attached 5-fingered hand wrapping cleanly below the crossguard—zero floating/severed hands or blades growing out of knuckles.
- Force Vector & Recoil Truth: {{FORCE_DIRECTION}}; victor stays planted and grounded (`{{VICTOR_GROUNDED}}`), defeated attacker is driven backward (`attackerSide={{ATTACKER_SIDE}}`). NEVER let a heavy sword appear to push its own wielder backward.
- Blade Cap & Heaven-Calling Physics: At most {{MAX_BLADES_IN_FRAME}} named blades in frame (`<= 7` canonical ceiling); summoned overhead blades point tip-forward along clean converging aura trajectories.

[PANEL_WEAPON_STATE_CHAIN]
{{#each PANELS}}
- Panel {{panelNumber}}: {{weaponState}}
{{/each}}

[PANEL_BY_PANEL_SCRIPT]
{{#each PANELS}}
Panel {{panelNumber}} ({{shotType}}): {{visualDirection}}
  {{#if weaponState}}Weapon custody lock: {{weaponState}}{{/if}}
  {{#if narration}}Narration caption box: "{{narration}}"{{/if}}
  {{#each dialogue}}Speech bubble ({{speaker}}): "{{line}}"{{/each}}
  {{#if sfx}}Brushed calligraphy glyph only (NEVER write "SFX"): {{sfx}}{{/if}}
{{/each}}

[NEGATIVE_CONSTRAINTS]
NO white or cream page margins, NO generic anime cel-shading, NO bright flat pastel webtoon lighting, NO chibi proportions, NO white/silver/gray hair shifting across panels, NO hip scabbards / belt katanas / waist sheaths on present-day Han Jiu, NO weapons suddenly appearing or disappearing between panels, NO sudden empty-to-packed crowd jumps, NO random neon cyberpunk wire clutter, NO bright plastic toy lightsaber beams, NO golden angel halos in sky, NO glossy 3D plastic textures, NO illegible gibberish or literal "SFX" text, NO altering protagonist's heavy fat build (unless explicitly marked young flashback), NO unauthorized hats/topknots/buns/white undershirts/closed robes, NO three arms or extra limbs, NO swords poking across panel gutters or forked double blades, NO blank featureless voids or mid-fight scenery swaps, NO plain rustic medieval iron swords lacking cybernetic circuitry, NO disembodied hands, NO deformed fingers or backwards hilts, NO giant sword pushing its wielder backward, NO multi-page draft collages, NO printing internal system labels on signs or captions.

[CORRECTION_OVERRIDE]
{{VISION_CRITIC_CORRECTIONS}}
```

---

## Example Variable Bindings (Excerpt)

- `{{CHARACTER_ANCHOR_BLOCKS}}`:
  - `HAN JIU (Age 53)`: Heavy, fat, broad-waisted man—100% HATLESS with loose unkempt SOLID JET-BLACK wavy hair (zero white/gray/silver, never topknot/bun)—wearing wide-open ragged dark charcoal coat over bare scarred chest and large round belly, holding cheap earthenware flask.
  - `XIAO BAI`: Sleek military-grade white metallic nine-tailed robotic fox with articulated joints, crimson eye markings, nine flowing segmented white tails.
- `{{ANTAGONIST_RESTRAINT_RULE}}`:
  - *Volumes I–IX*: Tall, lean, composed gentleman in immaculate pitch-black robes, pale expressionless face; shadow subtly points wrong direction; black liquid-ink fractured geometry only faintly visible near boots.
