# stories/REGISTRY.md — MangaForge multi-story registry

The project is split between **generation** (shared, one system) and
**ideation** (per-story, never mixed). Every story lives in its own
directory under `stories/<slug>/` with its own bible, volume scripts,
character/location studies, and generated images. The style and art
generation are shared — the same rendering system, the same house-look
page craft — but characters, environments, palettes, and plots never
cross between stories.

## The split

| Layer | Where | Shared? |
|---|---|---|
| Generation system (skill, style, gates, prompt builder, house-look, batch/eye-gate/incorporation rules) | `docs/muse_skill.md`, `00–05` templates, `src/pipeline/`, `src/types/` | YES — one system for all stories |
| Story ideation (bible, volume scripts, character/location studies) | `stories/<slug>/BIBLE.md`, `stories/<slug>/volumes/`, `stories/<slug>/sheets/` | NO — per story |
| Generated pages | `stories/<slug>/assets/images/` (new stories) or `src/assets/images/` (Seven Blades, legacy) | NO — per story |

## Hard rules

1. A story's bible is the only source of its characters, locations,
   palette, and plot. Never import a character, location, or plot beat
   from another story.
2. Reference images for a page come only from that story's sheets and
   style-truth pages, plus the shared character/location sheets of that
   story. Never attach another story's finished pages as references.
3. Each story has its own palette register and its own gate adaptation
   (Seven Blades: Jianghu Gate; Ashen Throne: Ashen Gate). The shared
   house-look page craft (§5b) applies to all stories; the palette and
   world do not.
4. Volume scripts follow the shared PageSeed schema (`src/types/comic.ts`,
   `src/data/volumes/helpers.ts` pattern). New stories write
   `stories/<slug>/volumes/vol01.ts` … `vol10.ts`, 28 seeds each.
5. Incorporation writes `referenceImage` into that story's volume file
   and the image into that story's `assets/images/`.

## Stories

### la-mujer-que-vendia-ayer — La mujer que vendía ayer
- **Status:** PILOT COMPLETE — 1 volume, 12 Spanish pages scripted and
  generated locally with MFLUX; local Gemma review and incorporation are in
  progress.
- **Location:** `stories/la-mujer-que-vendia-ayer/` — `BIBLE.md`,
  `PRODUCTION.md`, `volumes/vol01.ts`, and `assets/images/`.
- **World:** Qhapaq-9, a neo-Andean future of terrace cities, light quipus,
  temporal glass, and textile interfaces. Amaru sells actual yesterdays until
  she discovers an old customer has bought every yesterday in which she was
  happy.
- **Palette:** obsidian / night blue / electric turquoise / solar magenta /
  hot copper / Andean gold. Gate: Andean Temporal Gate — no generic cyberpunk,
  no invented model lettering, no European medieval props, and no drift from
  Amaru's copper braids and turquoise-edged mantle.

### seven-blades — The Seven Blades of Drunken Heaven (醉天七刃)
- **Status:** live. Vols I–VI complete (32/32, 30/30, 30/30, 28/28, 28/28,
  28/28); 180/288 illustrated, all on the Mac (verified 2026-12-01
  ~18:21 PST). Vols VII–X scripted, 1/28 each, out of scope for the
  current run.
- **Location (legacy):** `src/data/bible.ts` + `src/data/volumes/vol01–10.ts`
  + `src/assets/images/`. This is the original layout, predating the
  split. It stays wired where it is while the Vols III–VI run finishes —
  moving it mid-run would break the app's imports and the in-flight
  volume edits.
- **Migration (after the current run completes):** move bible + volumes +
  images to `stories/seven-blades/` (this directory, currently holding
  only this registry note) and add a story switcher to the app
  (`src/data/stories.ts` registry + import update in `server.ts` /
  `App.tsx`). Do not move it during an active generation run.

### ashen-throne — The Ashen Throne (灰烬王座 Huījìn Wángzuò)
- **Status:** COMPLETE — 280/280 illustrated, eye-gated, incorporated
  (verified 2026-12-01). Synced to the Mac 2026-12-01 17:22 PST.
- **Location:** `stories/ashen-throne/` — `BIBLE.md`, `volumes/`,
  `sheets/`, `assets/images/`. First story built natively in the split
  structure.
- **World:** silkpunk science-fantasy; Nine Moribund Moons, Kharon-6
  desert, Celestial Meridian Kingdom, eternal implants, Sky Swords, the
  buried intelligence / Nymph / dark qi. Brutal, unlikable protagonists;
  no redemption arcs; no chosen one.
- **Palette:** ochre/rust/bone-white/black/faded jade/oxidized copper;
  crimson or violet as single accent. Gate: Ashen Gate (no generic
  post-apocalyptic cyberpunk, no laser firefights, no Western fantasy).

### little-menagerie — The Little Menagerie (百鬼匣 Bǎi Guǐ Xiá — The Hundred-Ghost Cabinet)
- **Status:** COMPLETE ON VM — 140/140 illustrated, eye-gated,
  incorporated (verified 2026-12-01 ~18:54 PST). Mac sync in progress
  (delta sync 2026-12-01 ~20:10 PST).
- **Location:** `stories/little-menagerie/` — `BIBLE.md`, `volumes/`,
  `sheets/`, `assets/images/`. Third story built natively in the split
  structure.
- **World:** small mountain town Cloudstep; a gentle tradesman, Lin Biao,
  who makes little mechanical creatures (Qi + clockwork, silk tendons,
  jade resonators) and, after his kungfu-school friend Master Zhen is
  killed, becomes a monster-maker in a cave; Skull Banner Army siege;
  final release of the menagerie into the world. Intimate first, epic
  only at the end. The Little Fox is the emotional thread and never
  becomes a battle machine.
- **Palette:** tea-brown / ink-black / paper-cream, brass + faded jade,
  vermilion as single accent. Gate: Menagerie Gate (no sci-fi robots,
  no Western fantasy, no polished mecha; Lin Biao never fights like a
  martial artist; the fox stays small; the school's attackers are never
  identified). **Gate A crossover (2026-12-01): the fat drunken
  swordsman IS Han Jiu from Seven Blades — the only shared character;
  his Seven Blades history is not explained and timelines are not
  reconciled.** The white porcelain fox stays the Menagerie's own —
  NOT Xiao Bai (one tail, chipped ear).

### last-red-lantern — The Brothel at the End of the World (末世红灯 Mòshì Hóngdēng — The Last Red Lantern)
- **Status:** 5 vols × 28 pp = 140 pages scripted (verified 140/140).
  Production running since 2026-12-01 19:45 PST; 138/140 wired as of
  20:22 PST snapshot (in progress; only vol04 p13 and vol05 p11 unwired).
- **Location:** `stories/last-red-lantern/` — `BIBLE.md`, `volumes/`,
  `sheets/`, `assets/images/`. Fourth story built natively in the split
  structure; story 2 of the five brothel stories.
- **World:** exhausted desert moon Huangsha; the Red Lantern pleasure
  house beside the last functioning water reservoir — refuge, water
  authority, criminal hub, and government in one building. Madame Hong
  (survived three regimes), Gao (ex-executioner), Yin (warlord's
  daughter), Old Six (gambler/monk), Doctor Luo (illegal surgeon)
  against the White General's siege army. Ends in a flood the house
  opens itself, and a smaller new house with the old lantern over it.
- **Palette:** sand-ochre / bone / black lacquer, tarnished brass +
  faded teal, lantern crimson as the single accent. Gate: Lantern Gate
  (no generic Western — no cowboy hats, revolvers, saloons; no generic
  cyberpunk; no Western fantasy; no guns of any kind; technology only
  in silk/bronze/jade/porcelain/bone/lacquer/brass/iron).

### thousand-dead-sword — The Thousand-Dead Sword (千死剑 Qiān Sǐ Jiàn)
- **Status:** COMPLETE — 140/140 wired on VM, eye-gated (verified
  2026-12-01 ~17:39 PST). Synced to the Mac 2026-12-01 17:22 PST.
- **Location:** `stories/thousand-dead-sword/` — `BIBLE.md`, `volumes/`,
  `sheets/`, `assets/images/`. Sixth story built natively in the split
  structure.
- **World:** a sword forged 300 years ago from the melted weapons of a
  thousand dead men of the Battle of Broken Banners, each weapon
  keeping its owner's dying reflex — a thousand dead people trying to
  control a single weapon, their instincts beginning to fight one
  another. Bearer Shen Que, 26, a junior archivist who stole the
  uncounted sword from the burning Hall of Fallen Banners; she wins by
  naming, counting, and refusing, never by becoming a warrior. The
  Keepers of the Roll want to enthrone it as a Court of the Dead; the
  Bureau of Severance wants to melt it into memorial nails; Marshal
  Huo wants to wield it to end a losing war. Ends with Shen Que
  naming all 1,014 dead and planting the sword as a grave-marker, and
  founding the Thousand-Dead School as an archive-school.
- **Palette:** cold iron-grey / ink-black / bone-white, rusted-blood red
  as the single accent. Gate: Iron Gate (no generic cyberpunk, no
  Western fantasy, no clean polished mecha, no talking sword, no
  chosen-one destiny, no glowing blades).

### village-no-second-death — The Village Where Nobody Is Allowed to Die Twice (不许死两次的村子)
- **Status:** COMPLETE ON VM — 140/140 illustrated, eye-gated,
  incorporated (verified 2026-12-01 ~17:39 PST). Mac sync in progress
  (delta sync 2026-12-01 ~20:10 PST).
- **Location:** `stories/village-no-second-death/` — `BIBLE.md`,
  `volumes/`, `sheets/`, `assets/images/`. Seventh story built natively
  in the split structure.
- **World:** a remote village where the dead are converted into
  mechanical household guardians, each given one duty from its former
  occupation — a dead mother a kitchen guardian, a dead farmer a field
  guardian, a dead elder keeper of the ancestral hall — believed the
  highest respect. But the guardians are beginning to change: they
  remember lives that were never theirs, because the ancestral clay
  ran dry and was secretly cut with clay from the Unmarked Field,
  where plague dead were buried unnamed. Protagonist Shen A'jiao, 19,
  apprentice converter, whose own mother is the kitchen guardian.
  Ends with the Rite of Naming: the 67 unmarked dead named on the
  hall wall, and every guardian offered a second death as an honoured
  release, name kept — or the choice to stay.
- **Palette:** clay / moss / paper-cream / lacquer black, faded copper
  as the single accent. Gate: Kiln Gate (no generic cyberpunk, no
  Western fantasy, no clean polished mecha, no cute robot companions,
  no soft-faced humanoid robots; guardians are household objects with
  limbs, built from clay/lacquer/ash/copper/straw/wood/paper/iron/hemp
  only). Making system is cremation ash + ancestral clay + a last
  breath sealed in a clay jar — distinct from the Menagerie's
  Qi-clockwork creatures.

### last-monster-makers — The Last Monster Makers (Los Últimos Creadores de Monstruos)
- **Status:** 5 vols × 28 pp = 140 pages scripted (verified 140/140,
  in Spanish). Production running since 2026-12-01 19:45 PST; 136/140
  wired as of 20:21 PST snapshot (in progress; vol05 24/28). Built under the
  no-approval skill update: run straight through, no Gate A.
- **Location:** `stories/last-monster-makers/` — `BIBLE.md`, `volumes/`,
  `sheets/`, `assets/images/`. Fifth story built natively in the split
  structure.
- **World:** futuristic Mesoamerican silkpunk dystopia of spectacle,
  craftsmanship, scarcity and monstrous inheritance. Collapsing
  aquifers, abandoned cities, stepped workshop-temples built into
  ancient ruins. The last monster-making guilds grow, assemble and
  awaken living monsters from bone, obsidian, fungal tissue, precious
  minerals and scarce water — no longer for armies or temples, but for
  broadcast entertainment. Maestro Tezómoc (~78, a creature is only
  alive when it can disobey) vs his former apprentice Maestro
  Yohualli (intelligence is an expensive defect; the future belongs to
  perfectly obedient monsters). Citlali keeps the water ledger. The
  impoverished Taller del Escalón Roto produces Xolotlito, a tiny,
  hideously ugly monster that refuses to die, refuses to fight and
  loves absolutely everyone — and becomes the most watched creature
  in the world. Ends with Tezómoc's final test of disobedience and
  Xolotlito still alive, still loving everyone, still unowned.
- **Palette:** obsidian black / limestone bone dominate, jade + aquifer
  teal second, cochineal crimson (grana cochinilla) as the single
  accent; marigold (cempasúchil) only as ritual touch. Gate: Monster
  Gate / Puerta del Monstruo (no generic cyberpunk — no neon, chrome,
  plastic, holograms, laser weapons; no Western fantasy; no museum
  Aztec pastiche — ancient forms are living industry; every monster
  shows its making: seams, bronze staples, master's signature;
  Xolotlito NEVER becomes a weapon, NEVER fights, NEVER is owned).

### library-borrowed-lives — The Library of Borrowed Lives (La Biblioteca de las Vidas Prestadas)
- **Status:** 5 vols × 28 pp = 140 pages scripted (verified 140/140,
  in Spanish). Production running since 2026-12-01 19:45 PST; 140/140
  wired as of 20:20 PST snapshot (complete on VM). Built under the
  no-approval skill update: run straight through, no Gate A.
- **Location:** `stories/library-borrowed-lives/` — `BIBLE.md`,
  `volumes/`, `sheets/`, `assets/images/`. Eighth story in the
  registry.
- **World:** present-day Buenos Aires, between San Telmo and
  Monserrat; a library in an old mansion (ex-brothel, school,
  political meeting house, clinic) that lends human lives, not
  books, via mundane neurological tech — check in, little card,
  lie down, borrow a life. Departments: General, Historical
  (dictatorship, disappearances, Malvinas — restricted),
  Romantic, Occupational, Unfinished, Private, Forbidden
  collections. Staff: Director Mercedes Aldao (68, 30 years, never
  borrowed a life herself), Acquisitions Man Ramiro Ferrer
  (ex-journalist, buys experiences from the desperate), Restorer
  Lucía Paredes (repairs damaged memories), Night Attendant
  Clemente Duarte (enormous, gentle, listens for thousands of
  hours), Cataloguer Don Anselmo Ruiz (handwritten catalogue,
  annotations the database lacks). Central ethical case: Nora
  Ibarra sells falling in love with her husband Héctor and loses
  the feeling; borrower Renata Cáceres wants to buy it forever.
  Omnia Memorias S.A. offers to buy the archive for a global
  subscription service. Episodes: The Last Tango (Osvaldo + Rosa),
  A Mother's Tuesday (Camila + Doña Marta), The Repeat Customer
  (Silvia Acosta + Martín Soler), The Man Who Never Existed (Jorge
  Salinas, dead 1982, living a modern day), The Unreturned Book
  (Federico Lynch + the Paz family). Mystery: a woman appears in
  the background of memories across decades, always looking at
  the borrower. **Locked reveal:** she is Elisa Vidal, the first
  borrower (1974), who never returned — the recording system was
  built from her neural imprint, so the library lends through her;
  she chose to stay ("No me busquen. Yo no me perdí. Me repartí").
  Ends: the library survives smaller, lending only what people
  freely give twice; the Director's first borrowing; nobody in the
  café can quite explain what they experienced.
- **Tone:** magical realism, mundane comedy, funny porteño
  dialogue — the impossible treated as paperwork. Etched look:
  fine engraving/drypoint/aquatint linework, dense crosshatch.
- **Palette:** ink-black / paper-cream / sepia dominate, faded
  banker-lamp green + brass second, tango-red / filete vermilion
  as the single accent. Gate: Library Gate / Puerta de la
  Biblioteca (no generic cyberpunk, no futuristic lab, no sci-fi
  robots, no Western fantasy, no museum-tango pastiche; every
  borrowed life shows its wear; the background woman is never
  central, never speaks to camera, never shows her full face
  before Vol. V; the Director never borrows a life until Vol. V;
  no experience is ever a clean perfect replay).

## Adding a story

1. Create `stories/<slug>/` with `BIBLE.md` (world, character locks,
   locations, power rules, anti-trope rules, ten-volume breakdown),
   `volumes/`, `sheets/`, `assets/images/`.
2. Register it here with status, palette, and gate adaptation.
3. Script the volumes from the bible (10 × 28 for Seven Blades /
   Ashen Throne; 5 × 28 for the other stories).
4. Stage 0 studies first (character + location + fight sheets), then
   generate in rounds of 4, eye-gated per page, incorporated per §11.
