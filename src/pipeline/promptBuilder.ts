import { CHARACTERS, LOCATIONS, SEVEN_SWORDS, VOLUME_METAS } from '../data/bible';
import type { ComicPage } from '../types/comic';

export function buildPagePrompt(
  page: ComicPage,
  correctionDirectives: string[] = [],
  previousPage?: ComicPage
): string {
  const volumeMeta = VOLUME_METAS.find((v) => v.volumeNumber === page.volumeNumber);
  const location = LOCATIONS[page.locationId];

  const charBlocks = page.charactersPresent
    .filter((cid) => !cid.startsWith('rival_'))
    .map((cid) => {
      const sheet = CHARACTERS[cid];
      if (!sheet) return null;
      return `- ${sheet.name} (${sheet.age}): ${sheet.buildLock} Anchors: ${sheet.visualAnchors.join('; ')}.`;
    })
    .filter(Boolean)
    .join('\n');

  const rivalSheets = page.charactersPresent
    .filter((cid) => cid.startsWith('rival_'))
    .map((cid) => CHARACTERS[cid])
    .filter((sheet): sheet is NonNullable<typeof sheet> => Boolean(sheet));

  const rivalCharacterSheetBlock =
    rivalSheets.length > 0
      ? `\n\n[RIVAL_CHARACTER_SHEETS]\n${rivalSheets
          .map(
            (sheet) =>
              `- ${sheet.name} [${sheet.id}] (${sheet.age}): ${sheet.buildLock} Canonical Anchors: ${sheet.visualAnchors.join('; ')}. MUST match rival character sheet silhouette, clothing, and weapon loadout across EVERY panel.`
          )
          .join('\n')}`
      : '';

  const activeSwordSpecs = page.activeSwords
    .map((sid) => SEVEN_SWORDS.find((item) => item.id === sid))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const swordBlock =
    activeSwordSpecs.length > 0
      ? activeSwordSpecs
          .map(
            (s) =>
              `${s.name} [${s.chineseName} / ${s.pinyin}] — ${s.tierLabel}: ${s.shapeSpec}; Guard: ${s.guardSpec}; Hilt: ${s.hiltSpec}; Finish: ${s.colorHighlight} (${s.forbiddenShape})`
          )
          .join('\n  * ')
      : 'None manifested on this page (Han Jiu waist completely empty; ZERO hip scabbard, ZERO waist katana).';

  const antagonistRule =
    page.darkQiMasterForm === 'absent'
      ? 'Dark Qi Master is absent from this scene.'
      : page.darkQiMasterForm === 'transforming'
      ? 'Vol X Transformation: Dark Qi Master fractures into towering black liquid-ink geometry and multiple bladed limbs.'
      : page.darkQiMasterForm === 'human-defeated'
      ? 'Forced back into wounded pale human appearance in tattered black robes.'
      : 'RESTRAINED HUMAN FORM ONLY: Tall, lean, composed gentleman in immaculate black robes, pale face, expressionless dark eyes; wrong-direction shadow or displaced reflection; NO monstrous limbs.';

  const companionRule =
    page.charactersPresent.includes('xiao_bai')
      ? `Xiao Bai active tails: ${page.xiaoBaiTailsActive}/9 (${
          page.xiaoBaiTailsActive === 8
            ? 'Eighth tail visibly severed/burned out from overload; badly scarred body'
            : 'All nine metallic white tails intact'
        }).`
      : 'Xiao Bai not in frame on this page.';

  const panelsScript = page.panels
    .map((panel) => {
      const narr = panel.narration ? `\n  Aged cream caption box: "${panel.narration}"` : '';
      const dlg = panel.dialogue
        .map((d) => `\n  Speech bubble containing ONLY this exact text — no speaker name, no "Name:" prefix, no label of any kind (the speaker's name must not appear anywhere in this prompt; who is speaking is shown by the bubble tail, never by text): "${d.line}"`)
        .join('');
      const sfx = panel.sfx
        ? `\n  Sound effect: small abstract ink marks / motion lines only, in a corner, never larger than a hand — NEVER draw a character, glyph, or any legible text for it (the seed's old glyph value is NOT to be drawn)`
        : '';
      const weapon = panel.weaponState ? `\n  Weapon custody lock: ${panel.weaponState}` : '';
      return `Panel ${panel.panelNumber} (${panel.shotType}): ${panel.visualDirection}${weapon}${narr}${dlg}${sfx}`;
    })
    .join('\n');

  const weaponStateChainBlock = `\n\n[PANEL_WEAPON_STATE_CHAIN]\n${page.panels
    .map(
      (panel) =>
        `- Panel ${panel.panelNumber}: ${
          panel.weaponState ??
          (page.activeSwords.length > 0
            ? `Active ethereal blades (${page.activeSwords.join(', ')}) remain accounted for in continuous custody.`
            : 'Han Jiu waist completely bare of scabbards; hands unarmed or holding clay flask.')
        }`
    )
    .join('\n')}`;

  const corrections =
    correctionDirectives.length > 0
      ? `\n[CORRECTION_OVERRIDE — FIX THESE DRIFT ISSUES FROM PREVIOUS ATTEMPT]\n${correctionDirectives
          .map((c, idx) => `${idx + 1}. ${c}`)
          .join('\n')}`
      : '';

  const hasSwordAction =
    page.activeSwords.length > 0 ||
    Boolean(page.combatPhysics) ||
    Boolean(page.fightFlowNote) ||
    Boolean(page.opponentLock) ||
    page.panels.some((p) =>
      /\b(sword|blade|saber|hilt|scabbard|slash|parry|deflect|pin|summon|orbit|formation|heavens|stance|aura)\b/i.test(
        p.visualDirection
      )
    );

  const maxBlades = Math.min(
    7,
    Math.max(1, page.combatPhysics?.maxBladesInFrame ?? (page.activeSwords.length || 1))
  );

  const physicsSummary = page.combatPhysics
    ? `\n- Action Momentum & Force Vector: Initiator = ${page.combatPhysics.attackerSide}; Grounded victor = ${page.combatPhysics.victorGrounded}; Exact force vector: ${page.combatPhysics.forceDirection}. Total Han Jiu blades visible in frame MUST NOT exceed ${maxBlades}.`
    : '';

  const hasPresentHanJiu = page.charactersPresent.includes('han_jiu');
  const hanJiuAppearanceLock = hasPresentHanJiu
    ? `\n[IMMUTABLE_APPEARANCE_LOCK — HAN JIU (AGE 53)]
- HEAD & HAIR: 100% HATLESS IN EVERY PANEL (NEVER draw ANY straw hat, bamboo hat, wide-brim hat, cap, or hood). Unkempt medium-length wavy SOLID JET-BLACK hair (#141210) falling loose around ears and collar across EVERY panel (100% SOLID JET-BLACK — ZERO white hair, ZERO silver hair, ZERO gray streaks, NEVER tied in a topknot/bun, NEVER cut short). Heavy weathered dark-bronze skin with coarse black ink cross-hatching, scruffy dark black stubble beard, tired half-closed eyes.
- EXACT WARDROBE & WAIST CUSTODY: The EXACT SAME ragged, weathered charcoal-black outer coat hanging WIDE OPEN down the front over his bare scarred chest and large round protruding belly, dark cloth waist sash with slung clay liquor flask ONLY (ZERO hip scabbard, ZERO belt katana, ZERO waist sheath on present-day Han Jiu), worn baggy dark charcoal trousers, wrapped ankle boots. NEVER dress him in closed monk/kimono robes, NEVER a white undershirt/t-shirt, NEVER armor, NEVER sudden metal prosthetic gauntlets.`
    : '';

  const resolvedCrowdDensity = page.crowdDensity ?? location?.defaultCrowdDensity ?? 'sparse-patrons';

  const crowdAndEnvironmentBlock = `\n\n[CROWD_DENSITY_AND_ENVIRONMENT_LOCK]
- Canonical Environment Sheet: ${location?.environmentSheetPath ?? 'Canonical environment plate'} (${location?.name ?? page.locationId})
- Immutable Architectural Backdrop: ${location?.environmentLock ?? location?.landmarks.join(', ') ?? ''}
- Crowd Density Tier Lock: "${resolvedCrowdDensity}" — ${location?.crowdRule ?? 'Maintain stable bystander occupancy across every panel.'}
- Scene Consistency Rule: EVERY panel on this page MUST preserve exact architectural continuity AND stable "${resolvedCrowdDensity}" crowd count (NEVER flip from an empty/deserted courtyard or stands in Panel 1 to a packed screaming mob in Panel 2, and NEVER vanish spectators mid-arena bout).`;

  const darkFrameAndBorderBlock = `\n\n[DARK_FRAME_AND_BORDER_LOCK]
- Outer Page Border & Panel Gutters: Use SOLID PITCH-BLACK / DEEP INK-SLATE (#0D0F14) outer page margins and crisp solid dark (#0D0F14) panel gutters around EVERY panel across the entire page—NEVER bright white, cream, off-white, or pale paper margins.`;

  const environmentPersistenceBlock = `\n\n[ENVIRONMENT_PERSISTENCE_LOCK]
- Immutable Architectural Backdrop (${location?.name ?? page.locationId}): ${location?.environmentLock ?? location?.landmarks.join(', ') ?? ''}
- Background Continuity Across All Panels: EVERY panel on this page MUST keep the exact same consistent physical architecture, stone/wood textures, lantern lighting, and rain atmosphere behind the characters. NEVER drop backgrounds into blank gray/white speed-line voids, NEVER teleport mid-scene from an alley to a canal bridge or open pagoda plaza, and NEVER switch the Tournament Arena ring into an Old Canal street or dirt wasteland.`;

  const styleCohesivenessBlock = `\n\n[STYLE_COHESIVENESS_AND_REFERENCE_TRUTH]
- Canonical Reference Sheets Attached: Match the attached Han Jiu Canonical Sheet, Seven Cybernetic Blades Sheet, Xiao Bai & Challengers Sheet, Canonical Location Environment Sheet, and Master Dark Ink-Wash Aura Plates in lighting, pigment saturation, and pen weight.
- Lush Silk-Punk Wuxia Aura & Chiaroscuro Vibe: Combine deep rain-slate indigo shadows (#111521), warm lantern amber rim highlights (#D4943A), rich coarse black brush ink linework (#141210), atmospheric ink-rain splatter, and luminous sweeping cyan-indigo (#4DB8FF) and crimson (#D9383A) floating sword-aura ribbons across dramatic diagonal motion arcs.
- Subtle Futuristic Weapon Finish: Cybernetic swords look like dark brushed carbon-titanium & tungsten steel etched with fine glowing micro-circuit hairlines (#4DB8FF or #D9383A) trailing living spirit-qi streams—NEVER bright plastic neon toy lightsabers, NEVER bright flat pastel webtoon cel-shading, NEVER cheesy golden angel halos.`;

  const resolvedManifestationMode =
    page.manifestationMode ?? (page.activeSwords.length > 0 ? 'ethereal-floating' : 'concealed');

  const etherealSwordBlock = hasSwordAction
    ? `\n\n[ETHEREAL_FLOATING_SWORD_MANIFESTATION]
- Manifestation Mode: "${resolvedManifestationMode}" — Han Jiu's Seven Cybernetic Blades NEVER sit in a belt/hip scabbard on present-day Han Jiu and NEVER appear/disappear inexplicably between adjacent panels.
- Ethereal Mid-Air Suspension & Ribbon Trails: When summoned, blades materialize out of luminous cyan-indigo (#4DB8FF), crimson (#D9383A), or frosted-ivory spirit-circuit aura trails, floating purposefully in mid-air behind Han Jiu's shoulders, orbiting his flanks, or streaking forward on curved energy ribbons under his telekinetic qi command (and only settling into his open hand when actively gripped to parry or finish).
- Panel-to-Panel Custody Continuity: Every summoned blade, disarmed rival sword, and empty sash MUST explicitly obey [PANEL_WEAPON_STATE_CHAIN] so weapons never pop onto a belt in Panel 2 and vanish in Panel 3.`
    : '';

  const sequentialFlowBlock = hasSwordAction
    ? `\n\n[SEQUENTIAL_FIGHT_FLOW_AND_TWO_ARM_LOCK]
- Two-Arm & Two-Hand Anatomical Lock: EVERY humanoid fighter in EVERY panel has STRICTLY TWO arms (one left, one right) and TWO hands—NEVER draw three arms, extra sleeve clusters, duplicate weapon arms, or disembodied hands.
- Strict Panel Framing (NO Sword Pointing Out Across Gutters): EVERY sword, saber, and floating blade arc MUST stay cleanly inside its own panel borders. Any physical sword gripped by an opponent or caught in Han Jiu's palm sits cleanly inside a 5-fingered hand; hovering cybernetic swords trail glowing cyan/crimson aura back toward Han Jiu's silhouette rather than poking across gutters or jutting inexplicably from a hip or waist.${
        page.opponentLock ? `\n- Opponent Design Lock: ${page.opponentLock}` : ''
      }${
        page.fightFlowNote ? `\n- Bout Continuity From Previous Page: ${page.fightFlowNote}` : ''
      }${
        previousPage && previousPage.locationId === page.locationId
          ? `\n- Previous Page Spatial Handoff (Page ${previousPage.pageNumber} "${previousPage.title}"): Continue seamlessly from ${previousPage.summary}`
          : ''
      }`
    : '';

  const hasDarkQi =
    page.darkQiMasterForm !== 'absent' ||
    page.charactersPresent.includes('dark_qi_master') ||
    page.panels.some((p) =>
      /\b(dark qi|liquid ink|fractal|obsidian|abyssal|violet-black|ink-black geometry)\b/i.test(
        `${p.visualDirection} ${page.summary}`
      )
    );

  const alienDarkQiBlock = hasDarkQi
    ? `\n\n[ALIEN_VICIOUS_DARK_QI_SPEC]
- Predatory Non-Euclidean Dark Qi: Dark Qi MUST look unmistakably ALIEN, VIOLENT, and NON-EUCLIDEAN—render it as jagged obsidian liquid-ink fractures cracking air and stone like razor-edged fractal glass shards, barbed crystalline abyssal spines, capillary lightning needles of abyssal violet-black, and light-warping spatial tears. NEVER depict Dark Qi as soft puffy black smoke, generic steam, or timid wisps.`
    : '';

  const singlePropAndParityBlock = `\n\n[SINGLE_PROP_AND_ANATOMICAL_PARITY_LOCK]
- Strict Two-Arm Humanoid Lock: EVERY humanoid character (hero, rival, broker, spectator) has STRICTLY TWO arms and TWO hands (${
    page.darkQiMasterForm === 'transforming'
      ? 'exception ONLY for Volume X transforming Dark Qi Master sprouting ink-geometry limbs'
      : 'ZERO extra arms, ZERO third arm behind back, ZERO wrist-strapped double fan blades'
  }).
- Single-Prop Custody Rule: Any handheld personal prop (one closed carbon-ribbed oiled-silk umbrella, one clay flask, one jade-brass optical debt ledger slate, one sword) appears ONCE per character per panel. NEVER draw both a closed umbrella and an open umbrella on the same person, and NEVER draw duplicate clone rivals flanking Han Jiu.`;

  const unifiedWorldToolsBlock = `\n\n[UNIFIED_SILK_TECH_TOOL_LOCK]
- Cohesive World Tech Material Standard: EVERY tool, ledger, contract, voucher, lantern, umbrella, and weapon in this world belongs strictly to unified Silk-Tech & Jade-Brass Optical Hardware — slim dark jade-and-brass optical slates, tabletop cyan holographic charts, woven fiber-optic silk scrolls, engraved silver-jade tokens, carbon-ribbed oiled-silk rain umbrellas, silk-membrane lattice lanterns, and cybernetic alloy swords.
- Banned Material Clash: NEVER mix physical paper scrolls, printed paper bills/receipts, paper-and-ink ledgers, paper hardcover books, oiled-paper umbrellas, or loose paper stationery props alongside holographic/cybernetic hardware.`;

  const hasMultiFighterScene = page.charactersPresent.length >= 2 || hasSwordAction;
  const combatSeparationBlock = hasMultiFighterScene
    ? `\n\n[COMBATANT_SEPARATION_AND_ANTI_MERGE_LOCK]
- Clear Silhouette & Background Separation: Maintain unmistakable air gaps and crisp unbroken dark-ink outlines separating Han Jiu's head, shoulders, torso, and limbs from every opponent in EVERY panel.
- Anti-Merge & Anti-Helm Safeguards (for basic & stylized generators): NEVER graft an opponent's short buzz-cut or bald head/face onto Han Jiu's heavy body, NEVER merge two fighters' torsos or arms into one blob, NEVER weld floating Empty Mirror onto Han Jiu's wrist/forearm stump, NEVER stab or fuse Iron Funeral through a fighter's torso, NEVER swap bare-headed rivals (Scarred Veteran, Iron Buddha, Jade Prince) into enclosed mech helmets or gold Iron-Man visors, and NEVER spawn duplicate clone rivals flanking Han Jiu.`
    : '';

  const facialLandmarkBlock =
    page.charactersPresent.length > 0
      ? `\n\n[FACIAL_LANDMARK_AND_SCAR_LOCK]
- Locked Facial Landmarks Across Panels:${
          hasPresentHanJiu
            ? ' Han Jiu ALWAYS keeps the exact same wide blocky square jaw, broad flat nose bridge, thick horizontal scowling jet-black brows, tired heavy-lidded half-closed eyes, patchy dark chin stubble & mustache, loose solid jet-black wavy hair, and diagonal scar across his LEFT pectoral/collarbone (NEVER boyish smooth chin, NEVER enemy face swap).'
            : ''
        } Rivals preserve exact facial structure, age marks, hairline (Iron Buddha 100% shaved bald scalp, Veteran short cropped hair & salt-and-pepper beard), jewelry/pins (Su Yan twin silver crane pins in high bun), and wound-side continuity (keep any facial cut locked to the exact injured cheek/brow across adjacent panels).`
      : '';

  const hasHeavySword =
    page.activeSwords.includes('iron_funeral') ||
    /\b(iron funeral|broadsword|zhongjian|slab sword|greatsword|heavy[\s-]+(?:tungsten|kinetic|black|dark|cybernetic|broad)[\s-]+(?:sword|blade|saber))\b/i.test(
      `${page.summary} ${page.fightFlowNote ?? ''} ${page.panels
        .map((p) => `${p.visualDirection} ${p.weaponState ?? ''}`)
        .join(' ')}`
    );
  const heavySwordFramingBlock = hasHeavySword
    ? `\n\n[HEAVY_GREATSWORD_FRAMING_LOCK]
- Rigid Unbent Greatsword Geometry: 118 cm x 14 cm dark-tungsten broadsword Iron Funeral MUST remain one crisp, straight, unbent rectangular slab from notched gunmetal crossguard to flat square bevel tip cleanly inside panel borders.
- Crisp Blade Contact & Clear Sightlines: In saber clashes or vertical ground slams, separate BOTH weapons with crisp dark-ink outline edges sparking at clean single-point contact (NEVER melt/weld Iron Funeral and an enemy saber into one continuous L/T steel lump, NEVER wrap/curve the slab around knees, NEVER occlude fighters' faces behind hilt shafts, and ZERO phantom hip scabbards).`
    : '';

  const kineticWuxiaBlock = hasSwordAction
    ? `\n\n[KINETIC_WUXIA_CHOREOGRAPHY_AND_DISARM_FOCUS]
- Central Weapon & Action Focus: Combat pages MUST prioritize high-tension weaponry exchanges, aggressive attack-feint-counterattack rhythms, and kinetic weight over stiff talking-head poses.
- Vivid Geometric Swordplay: Render crisp geometric sword trajectories across rain and lantern light—acute 35-degree cyan parry triangles, intersecting scissor X-locks, helical crescent saber arcs, radial star-cage vectors, and raindrop-shearing chord lines.
- Vicious Tactile Disarms: When breaking an opponent's guard, show the blade sliding along the enemy steel, hooking the crossguard, violently torquing blistered fingers open, snapping weapons airborne onto wet stone, and forcing off-balance stagger/recoil.`
    : '';

  const weaponMechanicsBlock = hasSwordAction
    ? `\n\n[WEAPON_SHAPE_OWNERSHIP_AND_FORCE_VECTOR]
- Futuristic Cybernetic / Digital Weapon World: In this future world, ALL weapons—both Han Jiu's Seven Blades AND opponents' sect/tournament blades—are CYBERNETIC & DIGITAL weapons crafted from dark carbon-titanium alloys, cryo-edges, recessed glowing micro-circuit spines (#4DB8FF), kinetic capacitor vents, optical calibration seams, or plasma conduits (ZERO plain medieval rustic iron swords).
- Immutable Blade Geometry: Draw ONLY the exact cybernetic blade shapes, guards, and lengths specified above for each named weapon. Never morph a straight narrow cybernetic jian into a curved saber, and never shrink Iron Funeral's heavy tungsten hydraulic slab into a thin needle.
- Wielder Ownership & Total Count: Han Jiu's Seven Blades belong STRICTLY to Han Jiu's ethereal sword-aura command (or Xiao Bai's armored storage) and never spawn from an opponent's hand. Total deployed Han Jiu blades never exceed ${maxBlades} (and never exceed 7 total across orbit + hand). Opponents grip ONLY their own physical cybernetic hilts.
- Hand-to-Hilt Anatomy: Any gripped blade sits naturally inside a complete 5-fingered hand attached by wrist and forearm to its wielder's shoulder, fingers closed around the grip below the guard, blade extending cleanly along the forearm axis. ZERO severed/floating hands, ZERO deformed fingers, ZERO blades sprouting out of knuckles or reversed through wrists.
- Force Vector & Recoil Truth: Every heavy cleave, parry, or downward slam radiates force OUTWARD from Han Jiu toward his opponent or straight down into the paving stones. Large heavy blades (such as Iron Funeral) NEVER lean backward pushing against Han Jiu unless the script explicitly states he is driven back; deflected attackers stumble backward or drop to the stones while the grounded victor stays balanced.${physicsSummary}
- Wuxia Choreography & Calling Swords from the Heavens: Convey classical wuxia swordsmanship—breath settling before the draw, heel pivot, sleeve wind, sweeping ink-wash spirit ribbons, rain/dust parted by steel tension, and crisp edge-on-edge contact sparks. When summoning multiple blades overhead, every sword hovers tip-forward along clean converging aura trajectories toward the target, NEVER tumbling hilt-first.`
    : '';

  return `[STYLE_ANCHOR]
A gritty silk-punk wuxia graphic novel comic book page matching the exact heavy black ink cross-hatching, weathered brush linework, dramatic sweeping cyan/crimson sword-aura ribbons, atmospheric ink splatter, crisp black panel gutters, dark ink outer margins (#0D0F14), aged cream ink-bordered narration boxes (#EFE6D1), and clean white oval speech bubbles (#FBF9F5) of the attached reference style plates and character sheets. Draw a SINGLE standalone comic page (NEVER a multi-page collage).

[PAGE_HEADER]
Volume ${page.volumeNumber} ("${volumeMeta?.title ?? ''}") · Chapter ${page.chapterNumber} ("${page.chapterTitle}") · Page ${page.pageNumber}: ${page.title}
Layout: ${page.aspectRatio} graphic novel page with ${page.panels.length} varied cinematic panels (${page.layout}).

[LOCATION_AND_COLOR_LANGUAGE]
Location: ${location?.name ?? page.locationId} — ${location?.landmarks.join(', ') ?? ''}.
Color Palette: ${location?.colorLanguage ?? 'Ink black, amber lantern, muted indigo'}.

[CHARACTER_LOCKS — ZERO DRIFT]
${charBlocks || '- Background / environmental establishing shot.'}${hanJiuAppearanceLock}${rivalCharacterSheetBlock}${singlePropAndParityBlock}${unifiedWorldToolsBlock}${facialLandmarkBlock}${combatSeparationBlock}${heavySwordFramingBlock}${alienDarkQiBlock}${crowdAndEnvironmentBlock}${darkFrameAndBorderBlock}${environmentPersistenceBlock}${styleCohesivenessBlock}

[CONTINUITY_CONSTRAINTS]
- Han Jiu Heart Decline (Stage ${page.heartStage}/10): ${volumeMeta?.heartConditionLabel ?? ''}
- Active Seven Swords:
  * ${swordBlock}
- ${companionRule}
- ${antagonistRule}${etherealSwordBlock}${sequentialFlowBlock}${kineticWuxiaBlock}${weaponMechanicsBlock}${weaponStateChainBlock}

[PANEL_BY_PANEL_SCRIPT]
${panelsScript}

[LETTERING_DISCIPLINE]
Render ONLY the exact quoted narration boxes and speech bubbles listed in [PANEL_BY_PANEL_SCRIPT] using crisp, legible hand-lettered English print. A speech bubble contains ONLY the exact quoted line — never a speaker name, never a "Name:" prefix, never a label; the speaker's name must not appear anywhere in the prompt for that bubble (writing 'Speaker: "line"' while also saying "no speaker names" confuses the model into printing the name — so the name is simply absent). Who is speaking is shown by the bubble tail pointing at them, never by text. Never print prompt adjectives, facial descriptions, section headers, internal code words, character age tags, literal "SFX" text, or unscripted text onto banners, signs, or speech bubbles.

[HEADCOUNT_LOCK]
Every panel shows EXACTLY the people named in its visual direction and no one else. Count them: if the direction names five survivors, there are exactly five people in the panel — no extra background figures, no extra heads, no crowd filling, no duplicated character. If the direction names a crowd, the crowd stays background and never adds a named character.

[NEGATIVE_CONSTRAINTS]
NO white or cream outer page borders or white panel gutters (dark #0D0F14 frame ONLY), NO generic anime cel-shading, NO bright flat pastel webtoon lighting, NO chibi faces or sweatdrops, NO white/silver/gray hair on Han Jiu (100% SOLID JET-BLACK ALWAYS), NO mixing physical paper books/scrolls/bills/paper-umbrellas with digital/holographic tools, NO enemy gray-buzzcut head or face grafted onto Han Jiu's body, NO merging two combatants' torsos or melting Iron Funeral into enemy steel blobs, NO blades stabbing/welding through chests or forearms, NO enclosed Iron-Man mech helmets on bare-headed rivals, NO hip scabbards / belt katanas / waist sheaths on present-day Han Jiu, NO weapons suddenly appearing or disappearing between adjacent panels without explicit transition, NO sudden empty-to-packed crowd density jumps between panels or consecutive scenes, NO random neon cyberpunk wire clutter, NO bright plastic toy lightsaber sticks, NO golden angel halos in sky, NO glossy 3D plastic surfaces, NO garbled gibberish lettering or literal "SFX" text inside speech bubbles or beside sound glyphs, NO large Chinese character, NO SFX glyph, NO single large character anywhere on the page, NO speaker names or "Name:" prefixes inside speech bubbles, narration boxes, or captions, NO extra people beyond the people named in the panel's visual direction, NO slimming down present-day Han Jiu's heavy fat build and belly, NO straw hats / bamboo hats / wide-brim hats / caps / hoods on Han Jiu, NO topknot / bun / short cropped hair on Han Jiu, NO closed clean kimono/monk robes or white undershirts/t-shirts on Han Jiu, NO three-armed or extra-limbed humanoid characters, NO duplicate held props (NEVER two umbrellas on Su Yan, NEVER two identical flasks/slates), NO soft puffy smoke for Dark Qi, NO stiff static talking poses during sword clashes, NO duplicate fighter clones in the same panel, NO swords poking out across panel gutters or jutting from waists without a hand, NO forked double blades on one hilt, NO swapping opponent/rival sheets/faces/environments mid-scene, NO blank featureless gray voids replacing architecture, NO plain medieval iron swords lacking cybernetic/digital circuitry, NO disembodied or floating hands holding weapons, NO malformed fingers or blades growing sideways from fists, NO backwards/double-hilted weapons, NO giant swords absurdly pushing Han Jiu backward when he is winning, NO multi-page draft collages, NO identical repeated poses.${corrections}`;
}

export function computePromptFingerprint(page: ComicPage): string {
  const raw = `${page.volumeNumber}:${page.pageNumber}:${page.layout}:${page.locationId}:${page.panels
    .map((p) => `${p.shotType}|${p.visualDirection.slice(0, 60)}`)
    .join(';')}`;
  // Deterministic 32-bit FNV-1a hash in hex
  let hash = 0x811c9dc5;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `fp_${(hash >>> 0).toString(16).padStart(8, '0')}`;
}
