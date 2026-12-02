# PRODUCTION.md — LOS ÚLTIMOS CREADORES DE MONSTRUOS (The Last Monster Makers)

**Status: COMPLETE — 140/140 pages generated, eye-gated, incorporated on the VM.**
Verified 2026-12-02 by the production coordinator: 28 `referenceImage:` field
occurrences per volume file (vol01–05.ts), 28 `monster_volXX_pYY_*.jpg` files
per volume on disk, every referenced file exists. No pages missing. No Mac
writes — VM only; Mac sync happens separately at the user's request.

Story: 5 vols × 28 pp, IN SPANISH. Bible: `BIBLE.md` (Locked v1.0).
Skill: `~/workspace/custom-skills/manga-forge/SKILL.md` + project
`~/workspace/dev/mangaforge-study/muse_skill.md` (glyph ban, dialogue gate,
headcount gate, Monster Gate / Puerta del Monstruo).
Style-truth page: `style-truth/monster-style-truth-01.jpg` (fixed from the
first passing Vol I page; used as Ref 1 from Vol III round 4 onward).

## Stage 0 studies — 23/23 PASS
26 generation calls (23 first attempts + 3 redos). All sheets in `sheets/`,
eye-gated against the bible locks and the Monster Gate.
- Characters (10): Xolotlito, Tezómoc, Yohualli, Citlali, Yaretzi, Ocelotl,
  Cihuacóatl, Ameyali, Tonalli, Mixcóatl.
- Locations (9): taller roto, sala del nacimiento, cultivo, exposición,
  taller de obsidiana, Atlacholoaya, mercado de hueso, acuífero,
  estudio de transmisión.
- Monsters (4): Jaguar de Jade, Coloso Obediente, Hermana Mayor, Reciclados.
- Redos: loc_sala_nacimiento ×2 (crowd plate 28, then 26 vs bible-locked 20;
  attempt 3: two rows of ten = exactly 20), loc_exposicion ×1 (attempt 1:
  Western hats/tailored suits + natural-animal jaguar — Monster Gate fail).
- Cross-sheet note: cameras render as modern box cameras on bone tripods
  on every sheet, not the bible's polished obsidian eye on a bone frame.
  Internally consistent across sheets, so pages match the sheets; changing
  it would be a deliberate reword, not a sheet failure.
- Sheet flags carried to pages: Xolotlito front-view fingers read 4–5
  (bible lock: three); profile tail reads long (lock: short); Tezómoc
  close-up adds a white goatee (not in bible); Yohualli jade earrings added
  (not a lock); Citlali ledger has illegible pseudo-writing (no legible
  text); monster signature marks are carved marks, no legible text.

## Volume I — EL NACIMIENTO FALLIDO — 28/28
Chapters: El taller que no gana nada (1–7), Lo que sobró (8–14),
La cámara encendida (15–21), La primera oferta (22–28).
- No fallbacks. Max 3 attempts used (p15). Retries that failed and were
  fixed: p15 (glass specimen jar; p1-pyramid reuse), p16 (Xolotlito
  inserted into a 0-person panel), p17 (glass jar on screen + stray "..."
  bubble), p20 (white goatee + glass tank), p22 (Tezómoc missing from
  panel 1 + green maze glyph on jade seal), p24 (wrong scene: pyramid
  exterior instead of Ameyali's terrace), p26 (modern DSLR camera + ~30
  crowd).
- Flags: Xolotlito tail long/curled + fingers 4–5/clawed on ~half the
  pages; Tezómoc goatee/chin tuft in close-ups/profiles; Yaretzi's
  pale-green eye renders as green fungal splat; green circuit-trace
  patterns on obsidian screens (pp19, 24 — Monster Gate drift); the p1
  pyramid composition reused for wide exteriors/terraces (fixed with
  explicit "NO pyramid/stairs" bans); eye/face ink-splatter artifacts
  (Yaretzi pp12–13, Tezómoc p28); ledger writes "GOURD ROBADO" (English
  "GOURD" for "jícara", p25); boy reads as a girl (p19); cream margins
  cropped at incorporation (crop values recorded per page in the
  coordinator report).

## Volume II — EL MONSTRUO MÁS VISTO DEL MUNDO — 28/28
Chapters: Un millón de ojos (1–7), La rivalidad fabricada (8–14),
El precio de ser querido (15–21), El monstruo perfecto (22–28).
- No fallbacks. No integrity_check_failed.
- Retries: p19 (Citlali missing from panel 1), p21 (3 attempts: red seal
  stamp with glyph-like marks; then Citlali lost; then Citlali duplicated
  in Yaretzi's place — accepted best attempt, panel 1 missing Citlali
  but her table/book/tablets present), p28 (Xolotlito duplicated — asleep
  on the foot AND at the arena edge — retry fixed to exactly one creature).
- Flags: Xolotlito tail medium/long, fingers 4–5; Cihuacóatl reads young
  (~30s) vs bible ~60 (pp12/14); crowd counts approximate in crowd
  plates; Ocelotl's mule reads as a horse; Coloso color drifts pale bone
  (p23) → black obsidian armor (p24–28, consistent black from p25);
  Yohualli reads older with grey hair in p25 panel 3 (lock: black hair,
  ~38); cameras read as modern CCTV (sheet look, accepted).
- Process note: media.generate_image schema had to be reloaded once
  mid-round after compaction (p28 retry errored "tool is deferred");
  identical call retried and succeeded — no work lost.

## Volume III — EL CORTE DEL AGUA — 28/28
Chapters: La marca baja (1–7), Lo que se recicla en secreto (8–14),
El robo (15–21), Elegir quién vive (22–28).
- No fallbacks. No integrity_check_failed.
- Retries: p7 (headcount fail — 2 figures on stairs vs 1 locked), p12
  (lettering fail "Esa es m mi deuda"), p18 ("—MAESTRO—" label printed
  on the Colossus's chest plate), p22 (3 attempts: Yaretzi read as a
  bearded man; then Xolotlito green with horns and two round eyes;
  attempt 3 passes).
- Flags: cream outer margin on EVERY page (generator adds it despite the
  edge-to-edge instruction; panels otherwise bleed correctly, no page
  furniture); Tezómoc goatee in close-ups (pp1, 6, 11, 22, 24); Xolotlito
  tail medium/long, paws 4–5 toes; bubble-tail misattribution when a line
  is spoken off-panel in another character's panel (pp6, 16, 17, 25, 28 —
  bubble text always exact, no speaker name; the tail points at the
  on-panel figure); crowd plates run over locked counts by a few distant
  figures; p13 key reveal (scale seam, both eyes) clean; p16 bubble tail
  points at Ocelotl though the line is Tonalli's.

## Volume IV — TODOS QUIEREN POSEERLO — 28/28
Chapters: La subasta (1–7), El secuestro (8–14), Los monstruos se niegan
(15–21), Sin firma no hay venta (22–28).
- No fallbacks. No pages missing.
- Retries: p4, p5 (3 attempts), p7, p9, p11 (3 attempts), p12, p13, p14,
  p15, p16 (3 attempts), p17 (3 attempts), p18 (4 attempts — original + 2
  edits hit the 3-tweak cap with Xolotlito still toad-like, then a fresh
  reworded v2 + bubble-add fix passed), p19 (3 attempts — fix 2 regressed
  to robot Coloso, reverted to fix 1), p20, p21 (missing bubble sentence
  restored).
- Flags: Xolotlito tail long/curled in close-ups despite "short stub tail"
  in every brief; Tezómoc small white chin beard (persists pp19/22/23/27/28
  after edits removed it elsewhere); Coloso drifts between black plate
  armour, bare skeleton, and robot across pp18–21; small workshop monsters
  sometimes render as toads (corrected where they were the focus); thin
  cream outer margin on every generation, removed by the 2% PIL crop at
  incorporation (verified on cropped files); p8 reads daylight rather than
  night; p25 original had water in the dry canal (fixed); **open eye-gate
  item: p13 panel 2 huddle reads as 3 bodies but a 4th hooded head peeks
  behind — scoped edit did not fully resolve it; coordinator stopped
  rather than burn more attempts on the ambiguity.**

## Volume V — LA DESOBEDIENCIA — 28/28
Chapters: La final (1–7), La orden (8–14), El reparto (15–21),
El último despertar (22–28).
- Fallbacks used (named, not silent): p13 **cut-and-imply** (Xolotlito cut
  from the page, implied by dialogue); p15 **fallback** (Xolotlito absent
  from panel 3; small sleeping face peeks above the ledger in panel 2,
  wrong panel); p16 **fallback** (wide panel 3 so the full 4-sentence
  bubble fits); p23 **evidence** (Xolotlito head-only above the blanket
  in panel 1, after 3 failed attempts on the long tail); p27 **evidence**
  (Xolotlito head-and-shoulders at the front edge, Colossus shoulder
  hollow clearly visible — after 3 failed attempts incl. axolotl drift
  with external gills).
- Retries: Ch1 pp1–4, 6, 7 (2–3 attempts each, mostly crowd counts);
  p22 (head-and-shoulders crop fixed the panel-3 long tail); p24 (3
  attempts, blanket + head-and-shoulders trick); p25 (5 panels with a
  black bubble-only panel → bubbles moved inside their panels); p28
  (eyes open in panel 2; crowd ~8–9 vs 6 → retry: eyes closed, exactly 6).
- Flags: crowd counts weakest gate (±2–8 in wide arena shots; best attempts
  incorporated with named flags); Xolotlito tail — only reliable fixes are
  the head-and-shoulders crop and the blanket/jar hide; "SHORT stub tail"
  wording alone still yields long tails; p26 ledger page renders
  "Primero los vivos, luego los espectáculos" legibly in large handwriting
  (accepted); p12 Xolotlito slightly cute in panel 1; p14 sap stain reads
  greenish mold-like; p17 Ameyali reads younger than 50; thin cream outer
  frame (~1%) on every generated image — uniform tool artifact, accepted,
  retrying does not remove it.
- Ending beats verified: Coloso ordered to attack and does NOT attack
  (stillness, not rebellion); Yohualli does not punish it and is not
  redeemed; Tezómoc dies with Xolotlito asleep on his chest; Citlali
  rewrites the ledger; Xolotlito stays alive, unowned.

## Standing drift (whole story, for any future cleanup pass)
1. **Xolotlito's tail** — renders medium/long/curled despite "SHORT stub
   tail" in every brief. Only reliable fixes: head-and-shoulders crop,
   blanket/jar hide, or cutting the creature from the panel (fallback).
2. **Xolotlito's fingers/toes** — read 4–5/clawed in close-ups despite the
   three-finger lock; the Stage 0 sheet itself reads 4–5 in front view.
3. **Tezómoc's goatee/chin tuft** — reappears in close-ups/profiles despite
   "clean-shaven, no beard, no goatee" in every brief; usually removable
   by edit, persists on several pages.
4. **Cream outer margin/frame** — the generator adds a thin cream frame on
   nearly every page despite the edge-to-edge instruction; Vol I and Vol IV
   removed it with a small crop at incorporation; Vol III and Vol V
   accepted it as a uniform tool artifact.
5. **Crowd counts** — wide shots run ±2–8 over locked counts; best attempts
   incorporated with named flags rather than looped.
6. **Bubble-tail misattribution** — when a line is spoken off-panel, the
   tail sometimes points at the on-panel figure; bubble text is always
   exact with no speaker name.
7. **Camera drift** — transmission/birth cameras read as modern box/DSLR/
   bellows cameras on some pages; the sheet look (box camera on bone
   tripod) is the accepted standard; explicit "obsidian box camera on bone
   tripod, never modern" wording fixes it on retries.
8. **Green circuit traces** on obsidian screens (Vol I pp19, 24) — Monster
   Gate drift to watch.
9. **Coloso color** — drifts pale bone ↔ black obsidian armor (Vol II
   pp23–28; Vol IV pp18–21 also skeleton/robot); bone-plate look achieved
   on Vol IV pp18 (v2), p20, p21.
10. **Glass jars/tanks** — the model repeatedly puts Xolotlito in glass;
    explicit "plain opaque clay jar, never glass" wording fixes it.
11. **P1 pyramid reuse** — the Vol I p1 pyramid composition gets reused
    for wide exteriors/terraces; explicit "NO pyramid/stairs" bans fix it.

## Verification (coordinator, 2026-12-02)
- `grep -c "referenceImage:"` per volume file: vol01 28, vol02 28,
  vol03 28, vol04 28, vol05 28.
- Canonical files on disk: 28 per volume, 140 total
  (`monster_volXX_pYY_<slug>_<epoch>.jpg`); every referenced file exists.
- Style-truth: `style-truth/monster-style-truth-01.jpg` present.
- Sheets: 23 in `sheets/`. No Mac writes at any point in this run.
- Missing pages: none.
