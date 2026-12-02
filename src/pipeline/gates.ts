import {
  BACKSTAGE_REFERENCE_SHEETS,
  LOCATIONS,
  MASTER_STYLE_TRUTH_PLATES,
  SEVEN_SWORDS,
  VOLUME_METAS,
} from '../data/bible';
import type {
  ComicPage,
  GateCheckResult,
  GeneratedPageRecord,
  PageAudit,
  SeriesAudit,
  VolumeAudit,
} from '../types/comic';
import { buildPagePrompt, computePromptFingerprint } from './promptBuilder';

const BANNED_STYLE_PATTERNS = [
  'generic anime',
  'chibi',
  'neon cyberpunk clutter',
  'plastic 3d',
  'plain black smoke',
];

const SWORD_ACTION_PATTERN =
  /\b(sword|blade|saber|hilt|scabbard|slash|parry|deflect|pin|summon|orbit|formation|heavens|stance)\b/i;

export function checkStoryFidelityGate(page: ComicPage): GateCheckResult {
  const errors: string[] = [];

  if (page.volumeNumber < 1 || page.volumeNumber > 10) {
    errors.push(`Invalid volumeNumber ${page.volumeNumber}`);
  }
  if (page.pageNumber < 1 || page.pageNumber > 60) {
    errors.push(`Invalid pageNumber ${page.pageNumber}`);
  }
  if (!LOCATIONS[page.locationId]) {
    errors.push(`Unknown locationId "${page.locationId}"`);
  }
  const minPanels = page.layout === 'splash' || page.layout === 'split-wide' ? 1 : 3;
  if (page.panels.length < minPanels || page.panels.length > 7) {
    errors.push(
      `Panel count ${page.panels.length} outside allowed range (${minPanels}..7) for layout ${page.layout}`
    );
  }
  if (!page.title.trim() || !page.summary.trim()) {
    errors.push('Missing page title or summary');
  }

  return {
    gateId: 'G1',
    name: 'Story & Beat Fidelity',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? `Canonical Vol ${page.volumeNumber} · P${page.pageNumber} (${page.panels.length} panels)`
        : errors.join('; '),
    details: errors,
  };
}

export function checkCharacterNoDriftGate(page: ComicPage): GateCheckResult {
  const errors: string[] = [];

  // Young Han Jiu is ONLY allowed in Volume VI (flashback) or Volume IV (archive photo P4 / reflection P17-18)
  if (page.charactersPresent.includes('han_jiu_young')) {
    const allowedArchiveOrReflection =
      page.volumeNumber === 6 ||
      (page.volumeNumber === 4 && [4, 17, 18].includes(page.pageNumber)) ||
      (page.volumeNumber === 2 && page.pageNumber === 27) ||
      (page.volumeNumber === 10 && page.pageNumber === 28);
    if (!allowedArchiveOrReflection) {
      errors.push(
        `han_jiu_young forbidden on Vol ${page.volumeNumber} P${page.pageNumber}; present-day Han Jiu must remain age 53 heavy build`
      );
    }
  }

  // Dark Qi Master full transformation strictly forbidden before Volume X
  if (page.darkQiMasterForm === 'transforming' && page.volumeNumber < 10) {
    errors.push(
      `Dark Qi Master transformation forbidden in Vol ${page.volumeNumber} (reserved for Volume X)`
    );
  }

  // Xiao Bai 8th tail sacrifice happens on Vol X P11
  const expectedTails =
    page.volumeNumber === 10 && page.pageNumber >= 11 ? 8 : 9;
  if (page.xiaoBaiTailsActive !== expectedTails) {
    errors.push(
      `Xiao Bai tail count ${page.xiaoBaiTailsActive} violates canon (expected ${expectedTails})`
    );
  }

  const fullScriptText = `${page.summary} ${page.panels
    .map((p) => `${p.visualDirection} ${p.weaponState ?? ''}`)
    .join(' ')}`;

  // Universal Humanoid Two-Arm Lock (only Volume X transforming Dark Qi Master may sprout extra ink-geometry limbs)
  const allowsMultiLimbColossus =
    page.volumeNumber === 10 && page.darkQiMasterForm === 'transforming';
  const sanitizedArmText = fullScriptText.replace(
    /\b(?:zero|no|never|without)\s+(?:extra|three|third|fourth|4\+|3\+|duplicate)\s+(?:arms?|limbs?|fan blades?)\b/gi,
    ''
  );
  if (
    !allowsMultiLimbColossus &&
    /\b(three arms|3 arms|third arm|extra arm|extra arms|four arms|4 arms|metal prosthetic arm|prosthetic gauntlet|wrist-mounted fan blades|forearm fan appendages)\b/i.test(
      sanitizedArmText
    )
  ) {
    errors.push(
      `Anatomical drift on ${page.id}: humanoid cast must strictly have 2 arms / 2 hands`
    );
  }

  // Single-Prop Custody Lock (prevents duplicate umbrellas, twin flasks, or double ledgers in one character's hands)
  const sanitizedPropText = fullScriptText.replace(
    /\b(?:zero|no|never|without)\s+(?:second|extra|open|duplicate|two)\s+(?:umbrellas?|parasols?|flasks?|ledgers?)\b/gi,
    ''
  );
  if (
    /\b(two umbrellas|second umbrella|extra umbrella|dual umbrellas|holding two parasols|another open umbrella|two flasks in hand|two ledgers)\b/i.test(
      sanitizedPropText
    )
  ) {
    errors.push(
      `Prop duplication drift on ${page.id}: character cannot hold duplicate props (e.g. two umbrellas in one frame)`
    );
  }

  const compiled = buildPagePrompt(page);
  if (!compiled.includes('[SINGLE_PROP_AND_ANATOMICAL_PARITY_LOCK]')) {
    errors.push(
      `Compiled prompt missing [SINGLE_PROP_AND_ANATOMICAL_PARITY_LOCK] on ${page.id}`
    );
  }

  // Present-day Han Jiu Appearance Consistency Lock (Zero hat, topknot, closed robe, or white undershirt drift)
  if (page.charactersPresent.includes('han_jiu')) {
    if (
      /\b(straw hat|bamboo hat|wide-brim hat|conical hat|wears a hat|wearing a hat|tips his hat|topknot|hair bun|man bun|white t-shirt|white undershirt|closed kimono|monk robe)\b/i.test(
        fullScriptText
      )
    ) {
      errors.push(
        `Appearance drift on Vol ${page.volumeNumber} P${page.pageNumber}: Han Jiu script introduces forbidden hat, topknot/bun, closed robe, or white undershirt`
      );
    }
    if (!compiled.includes('[IMMUTABLE_APPEARANCE_LOCK — HAN JIU (AGE 53)]')) {
      errors.push(
        'Compiled prompt missing immutable hatless/loose-hair/open-coat lock for Han Jiu'
      );
    }
  }

  return {
    gateId: 'G2',
    name: 'Character Design & No-Drift',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? 'Physique, two-arm anatomy, single-prop custody, hair/coat lock & antagonist restraint locked'
        : errors.join('; '),
    details: errors,
  };
}

export function checkContinuityStateGate(
  page: ComicPage,
  previousPage?: ComicPage
): GateCheckResult {
  const errors: string[] = [];

  if (page.heartStage !== page.volumeNumber) {
    errors.push(
      `Heart stage ${page.heartStage} does not match Volume ${page.volumeNumber} progression matrix`
    );
  }

  if (previousPage && page.heartStage < previousPage.heartStage) {
    errors.push(
      `Heart condition regressed from stage ${previousPage.heartStage} to ${page.heartStage}`
    );
  }

  // Full 7-blade formation is reserved until Volume I Chapter 4 climax
  if (
    page.activeSwords.length === 7 &&
    page.volumeNumber === 1 &&
    page.chapterNumber < 4
  ) {
    errors.push(
      'All 7 swords cannot deploy simultaneously in Vol I before Chapter 4 climax'
    );
  }

  return {
    gateId: 'G3',
    name: 'Continuity State Machine',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? `Heart Stage ${page.heartStage}/10 · ${page.activeSwords.length} active sword(s)`
        : errors.join('; '),
    details: errors,
  };
}

export function checkWuxiaStyleGate(page: ComicPage): GateCheckResult {
  const prompt = buildPagePrompt(page);
  const promptLower = prompt.toLowerCase();
  const warnings: string[] = [];

  for (const banned of BANNED_STYLE_PATTERNS) {
    const beforeNegatives =
      promptLower.split('[negative_constraints]')[0] ?? promptLower;
    if (beforeNegatives.includes(banned)) {
      warnings.push(`Banned style phrase detected in script: "${banned}"`);
    }
  }

  // Prevent internal gate tokens or literal SFX label leaks from entering art text
  if (/\bgate\s*(?:[1-9]|1[0-8])\b/i.test(prompt)) {
    warnings.push(
      'Internal gate token ("GATE X") leaked into buildPagePrompt text'
    );
  }
  for (const panel of page.panels) {
    if (panel.sfx && /\bSFX\b/i.test(panel.sfx)) {
      warnings.push(
        `Panel ${panel.panelNumber} sfx "${panel.sfx}" must not contain literal "SFX" text`
      );
    }
  }

  const hasDarkQi =
    page.darkQiMasterForm !== 'absent' ||
    page.charactersPresent.includes('dark_qi_master');
  if (hasDarkQi && !prompt.includes('[ALIEN_VICIOUS_DARK_QI_SPEC]')) {
    warnings.push(
      `Dark Qi page ${page.id} missing [ALIEN_VICIOUS_DARK_QI_SPEC] non-Euclidean obsidian lock`
    );
  }
  const rawScript = `${page.summary} ${page.panels
    .map((p) => p.visualDirection)
    .join(' ')}`;
  if (
    hasDarkQi &&
    /\b(soft black smoke|puffy black smoke|mild wisps|timid mist)\b/i.test(rawScript)
  ) {
    warnings.push(
      `Dark Qi aesthetic violation on ${page.id}: must use vicious alien obsidian geometry instead of soft smoke`
    );
  }

  return {
    gateId: 'G5',
    name: 'Wuxia & Manga Style Lock',
    passed: warnings.length === 0,
    severity: warnings.length === 0 ? 'info' : 'error',
    message:
      warnings.length === 0
        ? 'Ink-wash cross-hatch & silk-punk aesthetic verified'
        : warnings.join('; '),
    details: warnings,
  };
}

export function checkWeaponMechanicsGate(page: ComicPage): GateCheckResult {
  const errors: string[] = [];
  const uniqueSwords = new Set(page.activeSwords);

  if (uniqueSwords.size !== page.activeSwords.length) {
    errors.push('Duplicate SwordId listed in activeSwords');
  }
  if (page.activeSwords.length > 7) {
    errors.push(
      `Too many deployed blades (${page.activeSwords.length} > 7 canonical limit)`
    );
  }

  // Han Jiu's Seven Blades require Han Jiu (or Young Han Jiu / Xiao Bai relay) in frame
  const ownerPresent =
    page.charactersPresent.includes('han_jiu') ||
    page.charactersPresent.includes('han_jiu_young') ||
    page.charactersPresent.includes('xiao_bai');

  if (page.activeSwords.length > 0 && !ownerPresent) {
    errors.push(
      'Weapon ownership violation: Seven Blades deployed without Han Jiu or Xiao Bai in charactersPresent'
    );
  }

  // Simplest-First Rule: Vol I Ch 1–3 early skirmishes/round 1 only use Tier 1 streamlined cybernetic blades
  if (page.volumeNumber === 1 && page.chapterNumber <= 3) {
    for (const sid of page.activeSwords) {
      const spec = SEVEN_SWORDS.find((s) => s.id === sid);
      if (spec && spec.tier > 1) {
        errors.push(
          `Early-battle progression violation: ${spec.name} (Tier ${spec.tier}) is sealed during Vol I Ch ${page.chapterNumber}; use Tier 1 streamlined cybernetic blades only`
        );
      }
    }
  }

  // Force Vector, Blade Shape & Max Frame Blade Count enforcement
  if (page.activeSwords.length > 0) {
    if (!page.combatPhysics) {
      errors.push(
        'Missing combatPhysics vector lock (attackerSide, victorGrounded, forceDirection, maxBladesInFrame) for active sword combat'
      );
    } else {
      if (
        page.combatPhysics.maxBladesInFrame > 7 ||
        page.combatPhysics.maxBladesInFrame < page.activeSwords.length
      ) {
        errors.push(
          `Invalid maxBladesInFrame (${page.combatPhysics.maxBladesInFrame}); must be between ${page.activeSwords.length} and 7`
        );
      }
      if (
        !page.combatPhysics.forceDirection ||
        page.combatPhysics.forceDirection.trim().length < 12
      ) {
        errors.push(
          'combatPhysics.forceDirection must explicitly state strike trajectory and knockback direction'
        );
      }
    }
  }

  const prompt = buildPagePrompt(page);
  const needsWeaponRules =
    page.activeSwords.length > 0 ||
    page.panels.some((p) => SWORD_ACTION_PATTERN.test(p.visualDirection));

  if (
    needsWeaponRules &&
    !prompt.includes('[WEAPON_SHAPE_OWNERSHIP_AND_FORCE_VECTOR]')
  ) {
    errors.push(
      'Compiled prompt missing weapon shape, ownership & force-vector rules'
    );
  }

  // Verify immutable cybernetic shape descriptions appear for every deployed sword
  const CYBER_TECH_PATTERN =
    /\b(cybernetic|titanium|circuit|digital|capacitor|fiber-optic|optical|plasma|spatial-phase|cryo-carbon)\b/i;

  for (const sid of page.activeSwords) {
    const spec = SEVEN_SWORDS.find((s) => s.id === sid);
    if (!spec) {
      errors.push(`Unknown sword id "${sid}"`);
    } else {
      if (!prompt.includes(spec.shapeSpec)) {
        errors.push(`Compiled prompt missing immutable shapeSpec for ${spec.name}`);
      }
      if (!CYBER_TECH_PATTERN.test(spec.shapeSpec)) {
        errors.push(
          `Weapon tech violation: ${spec.name} shapeSpec must specify cybernetic/digital future hardware`
        );
      }
    }
  }

  return {
    gateId: 'G8',
    name: 'Cybernetic Weapon Naming, Shape, Progression & Force Physics',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? page.activeSwords.length > 0
          ? `Cybernetic shapes, tier progression & force vector locked (${page.activeSwords.length} blade(s))`
          : 'No unanchored weapons; cybernetic combat/grip physics locked'
        : errors.join('; '),
    details: errors,
  };
}

export function checkStyleCohesivenessGate(page: ComicPage): GateCheckResult {
  const errors: string[] = [];

  if (BACKSTAGE_REFERENCE_SHEETS.length < 3) {
    errors.push('Missing canonical backstage Character/Weapon Reference Sheets');
  }
  if (MASTER_STYLE_TRUTH_PLATES.length < 4) {
    errors.push('Missing master dark ink-wash style reference truth plates');
  }

  const prompt = buildPagePrompt(page);
  if (!prompt.includes('[STYLE_COHESIVENESS_AND_REFERENCE_TRUTH]')) {
    errors.push(
      'Compiled prompt missing [STYLE_COHESIVENESS_AND_REFERENCE_TRUTH] reference anchor'
    );
  }

  if (
    page.charactersPresent.includes('han_jiu') &&
    !/SOLID JET-BLACK/i.test(prompt)
  ) {
    errors.push(
      'Han Jiu prompt missing SOLID JET-BLACK hair pigment anchor against white/gray/silver hair drift'
    );
  }

  const scriptText = `${page.summary} ${page.panels
    .map((p) => p.visualDirection)
    .join(' ')}`;

  if (
    /\b(silver hair|white hair|snow-white hair|bright pastel|flat cel-shading|golden halo|angel halo|toy lightsaber|glow stick)\b/i.test(
      scriptText
    )
  ) {
    errors.push(
      `Look-cohesiveness drift detected on ${page.id}: script specifies banned bright/silver-hair/halo look`
    );
  }

  if (
    page.charactersPresent.includes('han_jiu') &&
    /\b(gray-streaked|temple gray|gray hair|grey hair|salt-and-pepper)\b/i.test(
      scriptText
    )
  ) {
    errors.push(
      `Hair-color inconsistency on ${page.id}: Han Jiu must have 100% SOLID JET-BLACK hair (zero gray/silver/white)`
    );
  }

  // Tournament arena fights must maintain cohesive 3:4 vertical graphic-novel aspect rhythm
  // (excluding Ch 3 grand architectural entrance splash on Vol I P15)
  if (
    page.locationId === 'loc_tournament_hall' &&
    page.layout !== 'splash' &&
    page.aspectRatio !== '3:4'
  ) {
    errors.push(
      `Tournament sequence aspect-ratio break on ${page.id}: expected 3:4 vertical page to match adjacent stage fight frames`
    );
  }
  if (
    page.volumeNumber === 1 &&
    page.pageNumber >= 17 &&
    page.pageNumber <= 29 &&
    page.aspectRatio !== '3:4'
  ) {
    errors.push(
      `Stage fight rhythm break on ${page.id}: Stage Fight pages (P17–P29) must remain 3:4 so panels stay visually cohesive`
    );
  }

  return {
    gateId: 'G9',
    name: 'Visual Look, Hair Pigment & Style Cohesiveness',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? 'Dark ink-wash look, jet-black hair & backstage character sheets locked'
        : errors.join('; '),
    details: errors,
  };
}

export function checkEnvironmentPersistenceGate(
  page: ComicPage,
  previousPage?: ComicPage
): GateCheckResult {
  const errors: string[] = [];
  const loc = LOCATIONS[page.locationId];

  if (!loc?.environmentLock || loc.environmentLock.trim().length < 20) {
    errors.push(`Location "${page.locationId}" missing immutable environmentLock`);
  }

  const prompt = buildPagePrompt(page, [], previousPage);
  if (!prompt.includes('[ENVIRONMENT_PERSISTENCE_LOCK]')) {
    errors.push('Compiled prompt missing [ENVIRONMENT_PERSISTENCE_LOCK]');
  }

  const scriptText = `${page.summary} ${page.panels
    .map((p) => p.visualDirection)
    .join(' ')}`;

  if (
    /\b(blank gray void|blank speed-line void|white studio background|featureless void|empty white room)\b/i.test(
      scriptText
    )
  ) {
    errors.push(
      `Environment dropout on ${page.id}: scripts must preserve continuous location architecture across all panels`
    );
  }

  // Tournament Arena scenes cannot accidentally slip in Old Canal street props or desert wasteland
  if (
    page.locationId === 'loc_tournament_hall' &&
    /\b(turnip cart|noodle stall|old canal street|desert wasteland|roman colosseum)\b/i.test(
      scriptText
    )
  ) {
    errors.push(
      `Environment contamination on ${page.id}: Tournament Hall script introduces off-location scenery`
    );
  }

  // Within an active continuous sword bout in the same chapter, location cannot flip unless explicit pursuit/chase
  if (
    previousPage &&
    previousPage.volumeNumber === page.volumeNumber &&
    previousPage.chapterNumber === page.chapterNumber &&
    previousPage.activeSwords.length > 0 &&
    page.activeSwords.length > 0 &&
    previousPage.locationId !== page.locationId &&
    !/pursuit|chase|bridge|corridor|stairs|maze|exit/i.test(
      `${page.title} ${page.summary}`
    )
  ) {
    errors.push(
      `Unexpected mid-fight location shift from ${previousPage.id} (${previousPage.locationId}) to ${page.id} (${page.locationId})`
    );
  }

  return {
    gateId: 'G10',
    name: 'Environment & Backdrop Persistence',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? `Continuous ${loc?.name ?? page.locationId} architecture locked across panels`
        : errors.join('; '),
    details: errors,
  };
}

export function checkFightFlowAndAnatomyGate(
  page: ComicPage,
  previousPage?: ComicPage
): GateCheckResult {
  const errors: string[] = [];
  const isCombatPage =
    page.activeSwords.length > 0 ||
    Boolean(page.combatPhysics) ||
    Boolean(page.fightFlowNote) ||
    Boolean(page.opponentLock);

  const prompt = buildPagePrompt(page, [], previousPage);
  const scriptText = `${page.summary} ${page.panels
    .map((p) => p.visualDirection)
    .join(' ')}`;

  if (isCombatPage && !prompt.includes('[SEQUENTIAL_FIGHT_FLOW_AND_TWO_ARM_LOCK]')) {
    errors.push(
      'Combat prompt missing [SEQUENTIAL_FIGHT_FLOW_AND_TWO_ARM_LOCK] two-arm & no-gutter-poke rule'
    );
  }
  if (
    isCombatPage &&
    !prompt.includes('[KINETIC_WUXIA_CHOREOGRAPHY_AND_DISARM_FOCUS]')
  ) {
    errors.push(
      'Combat prompt missing [KINETIC_WUXIA_CHOREOGRAPHY_AND_DISARM_FOCUS] geometric swordplay directive'
    );
  }

  // Explicitly catch forked/double-headed swords or gutter-piercing sword phrasing
  if (
    /\b(forked blade|split blade|two blades from one hilt|pierces across the panel gutter|pokes into the next panel)\b/i.test(
      scriptText
    )
  ) {
    errors.push(
      `Weapon framing violation on ${page.id}: forked blades or gutter-piercing swords forbidden`
    );
  }

  // Consecutive combat pages in same chapter & location should flow cleanly
  if (
    previousPage &&
    previousPage.volumeNumber === page.volumeNumber &&
    previousPage.chapterNumber === page.chapterNumber &&
    previousPage.locationId === page.locationId &&
    (previousPage.activeSwords.length > 0 || Boolean(previousPage.combatPhysics)) &&
    (page.activeSwords.length > 0 || Boolean(page.combatPhysics))
  ) {
    if (!page.combatPhysics?.forceDirection) {
      errors.push(
        `Sequential bout page ${page.id} (continuing from ${previousPage.id}) missing directional combatPhysics flow`
      );
    }
  }

  return {
    gateId: 'G11',
    name: 'Sequential Fight Flow & Two-Arm Anatomy',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? isCombatPage
          ? 'Bout continuity, 2-arm lock & clean panel-contained sword framing verified'
          : 'Non-combat transition clean'
        : errors.join('; '),
    details: errors,
  };
}

export function checkDarkFrameUniformityGate(page: ComicPage): GateCheckResult {
  const errors: string[] = [];
  const prompt = buildPagePrompt(page);

  if (!prompt.includes('[DARK_FRAME_AND_BORDER_LOCK]')) {
    errors.push('Compiled prompt missing [DARK_FRAME_AND_BORDER_LOCK]');
  }

  const scriptText = `${page.summary} ${page.panels
    .map((p) => p.visualDirection)
    .join(' ')}`;

  if (
    /\b(white page border|white outer margin|cream outer border|white gutters|white comic margin)\b/i.test(
      scriptText
    )
  ) {
    errors.push(
      `Frame mismatch on ${page.id}: white/cream comic borders forbidden; must use dark #0D0F14 margins & gutters`
    );
  }

  return {
    gateId: 'G12',
    name: 'Dark Frame & Gutter Uniformity',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? 'Solid dark #0D0F14 outer page border & gutters locked'
        : errors.join('; '),
    details: errors,
  };
}

export function checkCrowdCountConsistencyGate(
  page: ComicPage,
  previousPage?: ComicPage
): GateCheckResult {
  const errors: string[] = [];
  const loc = LOCATIONS[page.locationId];

  if (!loc?.crowdRule || loc.crowdRule.trim().length < 12) {
    errors.push(`Location "${page.locationId}" missing canonical crowdRule`);
  }
  if (!loc?.defaultCrowdDensity) {
    errors.push(`Location "${page.locationId}" missing defaultCrowdDensity`);
  }

  const density = page.crowdDensity ?? loc?.defaultCrowdDensity;
  const validDensities = new Set([
    'isolated',
    'sparse-patrons',
    'moderate-street',
    'packed-arena',
  ]);
  if (!density || !validDensities.has(density)) {
    errors.push(`Invalid or missing crowdDensity on ${page.id}`);
  }

  const prompt = buildPagePrompt(page, [], previousPage);
  if (!prompt.includes('[CROWD_DENSITY_AND_ENVIRONMENT_LOCK]')) {
    errors.push('Compiled prompt missing [CROWD_DENSITY_AND_ENVIRONMENT_LOCK]');
  }

  const scriptText = `${page.summary} ${page.panels
    .map((p) => p.visualDirection)
    .join(' ')}`;

  if (
    density === 'packed-arena' &&
    /\b(empty stands|deserted bleachers|no spectators|vacant arena|empty stadium)\b/i.test(
      scriptText
    )
  ) {
    errors.push(
      `Crowd count contradiction on ${page.id}: packed-arena page depicts empty stands/no spectators`
    );
  }

  if (
    density === 'isolated' &&
    /\b(packed crowd|cheering crowd|hundreds of spectators|crowded bleachers|teeming crowd)\b/i.test(
      scriptText
    )
  ) {
    errors.push(
      `Crowd count contradiction on ${page.id}: isolated scene suddenly introduces a packed cheering crowd`
    );
  }

  if (
    previousPage &&
    previousPage.volumeNumber === page.volumeNumber &&
    previousPage.chapterNumber === page.chapterNumber &&
    previousPage.locationId === page.locationId
  ) {
    const prevDensity =
      previousPage.crowdDensity ?? LOCATIONS[previousPage.locationId]?.defaultCrowdDensity;
    const transitionText = `${previousPage.title} ${previousPage.summary} ${page.title} ${page.summary}`;
    const hasExplicitSceneTransition =
      /\b(locker|changing|suite|corridor|vault|stair|balcony|hallway|room|alley|aftermath|evacuat|dawn|closing|emerge|enter|step out|step into|backstage|tunnel|passage|outside|inside|roof|private|street|bridge)\b/i.test(
        transitionText
      );
    if (prevDensity && density && prevDensity !== density && !hasExplicitSceneTransition) {
      errors.push(
        `Sudden crowd jump on ${page.id} (${prevDensity} on ${previousPage.id} -> ${density}) without an explicit room/area transition`
      );
    }
  }

  return {
    gateId: 'G13',
    name: 'Crowd Count & Environment Sheet Lock',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? `Crowd tier "${density}" & ${loc?.name ?? page.locationId} reference locked`
        : errors.join('; '),
    details: errors,
  };
}

export function checkEtherealWeaponManifestationGate(
  page: ComicPage
): GateCheckResult {
  const errors: string[] = [];
  const prompt = buildPagePrompt(page);

  if (page.activeSwords.length > 0) {
    if (page.manifestationMode !== 'ethereal-floating') {
      errors.push(
        `Active-sword page ${page.id} must use manifestationMode="ethereal-floating" (found "${page.manifestationMode ?? 'unset'}")`
      );
    }
    if (!prompt.includes('[ETHEREAL_FLOATING_SWORD_MANIFESTATION]')) {
      errors.push(
        'Compiled prompt missing [ETHEREAL_FLOATING_SWORD_MANIFESTATION]'
      );
    }
    if (!prompt.includes('[PANEL_WEAPON_STATE_CHAIN]')) {
      errors.push('Compiled prompt missing [PANEL_WEAPON_STATE_CHAIN]');
    }
    for (const panel of page.panels) {
      if (!panel.weaponState || panel.weaponState.trim().length < 12) {
        errors.push(
          `${page.id} Panel ${panel.panelNumber} missing explicit panel-to-panel weaponState custody lock`
        );
      }
    }
  }

  // Present-day Han Jiu NEVER wears a physical belt/hip scabbard or phantom waist katana
  const isPresentHanJiu =
    page.charactersPresent.includes('han_jiu') &&
    !page.charactersPresent.includes('han_jiu_young');
  if (isPresentHanJiu) {
    const scriptText = `${page.summary} ${page.panels
      .map((p) => `${p.visualDirection} ${p.weaponState ?? ''}`)
      .join(' ')}`;
    const sanitized = scriptText.replace(
      /\b(?:zero|no|without|bare of|free of|empty of)\s+(?:(?:extra|hip|belt|waist|phantom|stray)\s+)*(?:scabbards?|katanas?|sheaths?)(?:\s+(?:or|\/)\s+(?:extra\s+)?(?:hip|belt|waist)?\s*(?:scabbards?|katanas?|sheaths?))*/gi,
      ''
    );
    if (
      /\b(hip scabbard|belt scabbard|waist katana|katana at his waist|from its scabbard|(?:sword|blade|katana|weapon)\s+(?:sheathed\s+|tucked\s+|slung\s+)?in(?:to)?\s+his\s+sash|sheathed at his hip|hand resting near heaven[’']s fang)\b/i.test(
        sanitized
      )
    ) {
      errors.push(
        `Weapon manifestation violation on ${page.id}: present-day Han Jiu cannot wear or draw from a hip/belt scabbard`
      );
    }
  }

  // Canonical Rival Character Sheet Enforcement
  const hasRivalId = page.charactersPresent.some((c) => c.startsWith('rival_'));
  if (hasRivalId && !prompt.includes('[RIVAL_CHARACTER_SHEETS]')) {
    errors.push('Compiled prompt missing [RIVAL_CHARACTER_SHEETS] anchor');
  }

  let expectedRival: string | null = null;
  if (page.volumeNumber === 1) {
    if (page.pageNumber >= 10 && page.pageNumber <= 12) expectedRival = 'rival_alley_disciples';
    if (page.pageNumber >= 18 && page.pageNumber <= 21) expectedRival = 'rival_young_master';
    if (page.pageNumber >= 24 && page.pageNumber <= 29) expectedRival = 'rival_veteran';
  } else if (page.volumeNumber === 2) {
    if (page.pageNumber >= 7 && page.pageNumber <= 13) expectedRival = 'rival_jade_prince';
    if (page.pageNumber >= 15 && page.pageNumber <= 18) expectedRival = 'rival_iron_buddha';
    if (page.pageNumber >= 19 && page.pageNumber <= 23) expectedRival = 'rival_widow';
  } else if (page.volumeNumber === 3) {
    if (page.pageNumber >= 14 && page.pageNumber <= 16) expectedRival = 'rival_vault_androids';
  }

  if (expectedRival && !page.charactersPresent.includes(expectedRival as ComicPage['charactersPresent'][number])) {
    errors.push(
      `Missing canonical rival character sheet "${expectedRival}" in ${page.id}.charactersPresent`
    );
  }

  return {
    gateId: 'G14',
    name: 'Ethereal Sword Aura, Weapon Custody & Rival Sheets',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? page.activeSwords.length > 0
          ? 'Ethereal floating sword aura, panel custody chain & rival sheet verified'
          : 'Zero phantom scabbards & canonical rival sheet checks verified'
        : errors.join('; '),
    details: errors,
  };
}

export function checkWorldToolsConsistencyGate(page: ComicPage): GateCheckResult {
  const errors: string[] = [];
  const prompt = buildPagePrompt(page);

  if (!prompt.includes('[UNIFIED_SILK_TECH_TOOL_LOCK]')) {
    errors.push('Compiled prompt missing [UNIFIED_SILK_TECH_TOOL_LOCK]');
  }

  const loc = LOCATIONS[page.locationId];
  const combinedScript = `${page.summary} ${loc?.environmentLock ?? ''} ${(
    loc?.landmarks ?? []
  ).join(' ')} ${page.panels
    .map((p) => `${p.shotType} ${p.visualDirection} ${p.weaponState ?? ''}`)
    .join(' ')}`;

  const sanitized = combinedScript.replace(
    /\b(?:zero|no|never|without)\s+(?:physical\s+|printed\s+|long\s+)?(?:paper\s+)?(?:scrolls?|books?|bills?|ledgers?|umbrellas?|lanterns?|parchments?|stationery)\b/gi,
    ''
  );

  if (
    /\b(paper-and-ink|paper scroll|paper bill|paper contract|paper receipt|paper book|hardcover book|paperback|oiled-paper|paper umbrella|paper lantern|paper lanterns|loose paper|parchment scroll|printed flyer)\b/i.test(
      sanitized
    )
  ) {
    errors.push(
      `Tech-era prop contradiction on ${page.id}: physical paper items conflict with Silk-Tech & Jade-Brass Optical Hardware; replace with silk-membrane lanterns, oiled-silk umbrellas, woven silk scrolls, or jade-brass optical slates`
    );
  }

  return {
    gateId: 'G15',
    name: 'Unified World Tools & Tech Material Consistency',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? 'Unified Silk-Tech & Jade-Brass Optical Hardware enforced (zero paper/digital clash)'
        : errors.join('; '),
    details: errors,
  };
}

export function checkCombatSeparationGate(page: ComicPage): GateCheckResult {
  const errors: string[] = [];
  const prompt = buildPagePrompt(page);
  const isMultiCombatScene =
    page.charactersPresent.length >= 2 ||
    page.activeSwords.length > 0 ||
    Boolean(page.combatPhysics) ||
    Boolean(page.opponentLock);

  if (isMultiCombatScene && !prompt.includes('[COMBATANT_SEPARATION_AND_ANTI_MERGE_LOCK]')) {
    errors.push('Compiled prompt missing [COMBATANT_SEPARATION_AND_ANTI_MERGE_LOCK]');
  }

  const scriptText = `${page.summary} ${page.fightFlowNote ?? ''} ${
    page.opponentLock ?? ''
  } ${page.panels.map((p) => `${p.visualDirection} ${p.weaponState ?? ''}`).join(' ')}`;

  const sanitized = scriptText.replace(
    /\b(?:zero|no|never|without)\s+(?:head\s+swaps?|graft|fused|welded|melting|merged|torso\s+impalement|mech\s+helmets?|clone\s+rivals?)\b/gi,
    ''
  );

  if (
    /\b(heads? swapped|buzz-cut head on han jiu|merged torso|fused torsos|swords? melted together|blades? fused together|welded to (?:his |the )?(?:wrist|forearm)|enclosed mech helmet|iron-man visor)\b/i.test(
      sanitized
    )
  ) {
    errors.push(
      `Combatant separation violation on ${page.id}: silhouettes, heads, or weapons improperly merged or helmet-swapped`
    );
  }

  return {
    gateId: 'G16',
    name: 'Combatant Separation & Anti-Merge Lock',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? isMultiCombatScene
          ? 'Distinct non-overlapping fighter silhouettes, head-to-body ownership & anti-merge lock verified'
          : 'Single-focus framing verified'
        : errors.join('; '),
    details: errors,
  };
}

export function checkFacialLandmarkLockGate(page: ComicPage): GateCheckResult {
  const errors: string[] = [];
  const prompt = buildPagePrompt(page);

  if (
    page.charactersPresent.length > 0 &&
    !prompt.includes('[FACIAL_LANDMARK_AND_SCAR_LOCK]')
  ) {
    errors.push('Compiled prompt missing [FACIAL_LANDMARK_AND_SCAR_LOCK]');
  }

  const fullText = `${page.summary} ${page.opponentLock ?? ''} ${page.panels
    .map((p) => p.visualDirection)
    .join(' ')}`;

  // Check for scar/wound left-right flip contradictions inside the same page
  const hasLeftCheek = /\bleft cheek(?:bone)?\b/i.test(fullText);
  const hasRightCheek = /\bright cheek(?:bone)?\b/i.test(fullText);
  if (hasLeftCheek && hasRightCheek) {
    errors.push(
      `Facial wound lateral drift on ${page.id}: same cheek wound shifts between left and right cheek`
    );
  }

  if (
    page.charactersPresent.includes('han_jiu') &&
    !page.charactersPresent.includes('han_jiu_young') &&
    /\b(clean-shaven chin|smooth boyish jaw|slender pretty boy|teenage face)\b/i.test(
      fullText
    )
  ) {
    errors.push(
      `Facial landmark drift on ${page.id}: present-day Han Jiu must preserve his square stubbled jaw and weathered brows`
    );
  }

  if (
    page.charactersPresent.includes('rival_iron_buddha') &&
    /\b(wears a metal helmet|gold faceplate|full helm|visor covers his face)\b/i.test(
      fullText
    )
  ) {
    errors.push(
      `Rival landmark drift on ${page.id}: Iron Buddha must stay 100% bare-headed bald Shaolin monk (no enclosed helmet)`
    );
  }

  return {
    gateId: 'G17',
    name: 'Facial Landmark, Scar Side & Rival Head Lock',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? 'Facial jawline, brow, beard & lateral wound landmarks locked across panels'
        : errors.join('; '),
    details: errors,
  };
}

export function checkHeavySwordFramingGate(page: ComicPage): GateCheckResult {
  const errors: string[] = [];
  const prompt = buildPagePrompt(page);
  const fullText = `${page.summary} ${page.fightFlowNote ?? ''} ${page.panels
    .map((p) => `${p.visualDirection} ${p.weaponState ?? ''}`)
    .join(' ')}`;

  const hasHeavySword =
    page.activeSwords.includes('iron_funeral') ||
    /\b(iron funeral|broadsword|zhongjian|slab sword|greatsword|heavy[\s-]+(?:tungsten|kinetic|black|dark|cybernetic|broad)[\s-]+(?:sword|blade|saber))\b/i.test(
      fullText
    );

  if (hasHeavySword) {
    if (!prompt.includes('[HEAVY_GREATSWORD_FRAMING_LOCK]')) {
      errors.push('Compiled prompt missing [HEAVY_GREATSWORD_FRAMING_LOCK]');
    }
    const sanitized = fullText.replace(
      /\b(?:zero|no|never|without)\s+(?:blade\s+bending|melted\s+blade|blade-to-blade\s+fusion|chest\s+impalement|curved\s+slab)\b/gi,
      ''
    );
    if (
      /\b(bends? around (?:his |the )?knee|melts? into the saber|curved floppy slab|pierces straight through his chestplate)\b/i.test(
        sanitized
      )
    ) {
      errors.push(
        `Heavy greatsword distortion on ${page.id}: Iron Funeral must stay rigid rectangular steel cleanly separated at impact`
      );
    }
  }

  return {
    gateId: 'G18',
    name: 'Heavy Greatsword Geometry & Generator Safeguards',
    passed: errors.length === 0,
    severity: errors.length === 0 ? 'info' : 'error',
    message:
      errors.length === 0
        ? hasHeavySword
          ? 'Iron Funeral rigid rectangular silhouette, point-contact & sightline checks verified'
          : 'No greatsword geometry distortion'
        : errors.join('; '),
    details: errors,
  };
}

export function checkAntiDuplicationGate(
  pages: ComicPage[],
  generatedMap: Record<string, GeneratedPageRecord> = {}
): {
  duplicateImages: string[];
  duplicateFingerprints: string[];
  consecutiveLayoutRuns: string[];
  draftReferenceLeaks: string[];
} {
  const seenImages = new Map<string, string>();
  const seenFingerprints = new Map<string, string>();
  const duplicateImages: string[] = [];
  const duplicateFingerprints: string[] = [];
  const consecutiveLayoutRuns: string[] = [];
  const draftReferenceLeaks: string[] = [];

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const effectiveImg = generatedMap[page.id]?.imageUrl ?? page.referenceImage;
    if (effectiveImg) {
      if (
        effectiveImg.includes('/assets/aistudio/') ||
        effectiveImg.includes('/assets/sheets/')
      ) {
        draftReferenceLeaks.push(
          `${page.id} embeds backstage reference/sheet image (${effectiveImg}) — strip and replace with single-page comic artwork`
        );
      }
      const existing = seenImages.get(effectiveImg);
      if (existing) {
        duplicateImages.push(
          `${page.id} duplicates image of ${existing} (${effectiveImg})`
        );
      } else {
        seenImages.set(effectiveImg, page.id);
      }
    }

    if (
      page.spreadLabel &&
      /(initial draft|reference plate|anchor plate)/i.test(page.spreadLabel)
    ) {
      draftReferenceLeaks.push(
        `${page.id} exposes internal draft/reference label "${page.spreadLabel}" in reader`
      );
    }

    const fp = computePromptFingerprint(page);
    const existingFp = seenFingerprints.get(fp);
    if (existingFp) {
      duplicateFingerprints.push(
        `${page.id} shares composition fingerprint with ${existingFp}`
      );
    } else {
      seenFingerprints.set(fp, page.id);
    }

    if (
      i >= 2 &&
      pages[i - 1].volumeNumber === page.volumeNumber &&
      pages[i - 2].volumeNumber === page.volumeNumber &&
      pages[i - 1].layout === page.layout &&
      pages[i - 2].layout === page.layout &&
      page.layout !== 'splash'
    ) {
      consecutiveLayoutRuns.push(
        `${pages[i - 2].id}, ${pages[i - 1].id}, ${page.id} repeat identical layout "${page.layout}"`
      );
    }
  }

  return {
    duplicateImages,
    duplicateFingerprints,
    consecutiveLayoutRuns,
    draftReferenceLeaks,
  };
}

export function auditPage(
  page: ComicPage,
  previousPage?: ComicPage,
  dupContext?: {
    duplicateImages: Set<string>;
    duplicateFingerprints: Set<string>;
    draftReferenceLeaks: Set<string>;
  }
): PageAudit {
  const g1 = checkStoryFidelityGate(page);
  const g2 = checkCharacterNoDriftGate(page);
  const g3 = checkContinuityStateGate(page, previousPage);
  const g5 = checkWuxiaStyleGate(page);
  const g8 = checkWeaponMechanicsGate(page);
  const g9 = checkStyleCohesivenessGate(page);
  const g10 = checkEnvironmentPersistenceGate(page, previousPage);
  const g11 = checkFightFlowAndAnatomyGate(page, previousPage);
  const g12 = checkDarkFrameUniformityGate(page);
  const g13 = checkCrowdCountConsistencyGate(page, previousPage);
  const g14 = checkEtherealWeaponManifestationGate(page);
  const g15 = checkWorldToolsConsistencyGate(page);
  const g16 = checkCombatSeparationGate(page);
  const g17 = checkFacialLandmarkLockGate(page);
  const g18 = checkHeavySwordFramingGate(page);

  const fp = computePromptFingerprint(page);
  const dupErrors: string[] = [];
  if (dupContext?.duplicateImages.has(page.id)) {
    dupErrors.push('Duplicate image asset across pages');
  }
  if (dupContext?.duplicateFingerprints.has(page.id)) {
    dupErrors.push('Duplicate panel composition fingerprint');
  }
  if (dupContext?.draftReferenceLeaks.has(page.id)) {
    dupErrors.push('Raw draft reference asset or internal label exposed in comic reader');
  }
  const g4: GateCheckResult = {
    gateId: 'G4',
    name: 'Anti-Duplication & No-Draft-Leak',
    passed: dupErrors.length === 0,
    severity: dupErrors.length === 0 ? 'info' : 'error',
    message:
      dupErrors.length === 0
        ? `Unique single-page composition (${fp})`
        : dupErrors.join('; '),
    details: dupErrors,
  };

  const gates = [g1, g2, g3, g4, g5, g8, g9, g10, g11, g12, g13, g14, g15, g16, g17, g18];
  return {
    pageId: page.id,
    passed: gates.every((g) => g.passed),
    gates,
    promptFingerprint: fp,
  };
}

export function auditFullSeries(
  pages: ComicPage[],
  generatedMap: Record<string, GeneratedPageRecord> = {}
): SeriesAudit {
  const dup = checkAntiDuplicationGate(pages, generatedMap);
  const globalErrors = [
    ...dup.duplicateImages,
    ...dup.duplicateFingerprints,
    ...dup.consecutiveLayoutRuns,
    ...dup.draftReferenceLeaks,
  ];

  const dupImgPageIds = new Set<string>();
  for (const msg of dup.duplicateImages) {
    const id = msg.split(' ')[0];
    if (id) dupImgPageIds.add(id);
  }
  const dupFpPageIds = new Set<string>();
  for (const msg of dup.duplicateFingerprints) {
    const id = msg.split(' ')[0];
    if (id) dupFpPageIds.add(id);
  }
  const leakPageIds = new Set<string>();
  for (const msg of dup.draftReferenceLeaks) {
    const id = msg.split(' ')[0];
    if (id) leakPageIds.add(id);
  }

  let illustratedPages = 0;
  let passingDeterministicPages = 0;
  let heartContinuityValid = true;
  let characterLockValid = true;
  let weaponAnatomyValid = true;
  let styleCohesivenessValid = true;
  let environmentConsistencyValid = true;
  let fightFlowValid = true;
  let borderFrameValid = true;
  let crowdConsistencyValid = true;
  let etherealManifestationValid = true;
  let worldToolsValid = true;
  let combatSeparationValid = true;
  let facialLandmarkValid = true;
  let heavySwordFramingValid = true;

  const pageAuditsByVol = new Map<number, PageAudit[]>();
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const prev = i > 0 ? pages[i - 1] : undefined;
    const audit = auditPage(page, prev, {
      duplicateImages: dupImgPageIds,
      duplicateFingerprints: dupFpPageIds,
      draftReferenceLeaks: leakPageIds,
    });
    if (audit.passed) passingDeterministicPages++;
    if (!audit.gates.find((g) => g.gateId === 'G3')?.passed) {
      heartContinuityValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G2')?.passed) {
      characterLockValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G8')?.passed) {
      weaponAnatomyValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G9')?.passed) {
      styleCohesivenessValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G10')?.passed) {
      environmentConsistencyValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G11')?.passed) {
      fightFlowValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G12')?.passed) {
      borderFrameValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G13')?.passed) {
      crowdConsistencyValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G14')?.passed) {
      etherealManifestationValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G15')?.passed) {
      worldToolsValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G16')?.passed) {
      combatSeparationValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G17')?.passed) {
      facialLandmarkValid = false;
    }
    if (!audit.gates.find((g) => g.gateId === 'G18')?.passed) {
      heavySwordFramingValid = false;
    }
    if (generatedMap[page.id]?.imageUrl || page.referenceImage) {
      illustratedPages++;
    }
    const list = pageAuditsByVol.get(page.volumeNumber) ?? [];
    list.push(audit);
    pageAuditsByVol.set(page.volumeNumber, list);
  }

  const volumeAudits: VolumeAudit[] = VOLUME_METAS.map((meta) => {
    const volPages = pages.filter((p) => p.volumeNumber === meta.volumeNumber);
    const volAudits = pageAuditsByVol.get(meta.volumeNumber) ?? [];
    const volIllustrated = volPages.filter(
      (p) => Boolean(generatedMap[p.id]?.imageUrl || p.referenceImage)
    ).length;
    const passing = volAudits.filter((a) => a.passed).length;
    const expectedCount = volPages.length;
    const errors: string[] = [];
    if (expectedCount < 28) {
      errors.push(`Expected at least 28 pages, found ${expectedCount}`);
    }
    for (const a of volAudits) {
      for (const g of a.gates) {
        if (!g.passed) errors.push(`${a.pageId} [${g.gateId}]: ${g.message}`);
      }
    }
    return {
      volumeNumber: meta.volumeNumber,
      title: meta.title,
      totalPages: expectedCount,
      scriptedPages: expectedCount,
      illustratedPages: volIllustrated,
      passingGatePages: passing,
      isComplete:
        expectedCount >= 28 &&
        volIllustrated === expectedCount &&
        passing === expectedCount,
      errors,
    };
  });

  if (pages.length < 280) {
    globalErrors.push(
      `Expected at least 280 total pages across 10 volumes, found ${pages.length}`
    );
  }

  return {
    totalVolumes: 10,
    totalPages: pages.length,
    scriptedPages: pages.length,
    illustratedPages,
    passingDeterministicPages,
    duplicateImagesFound: dup.duplicateImages.length,
    heartContinuityValid,
    characterLockValid,
    weaponAnatomyValid,
    styleCohesivenessValid,
    environmentConsistencyValid,
    fightFlowValid,
    borderFrameValid,
    crowdConsistencyValid,
    etherealManifestationValid,
    worldToolsValid,
    combatSeparationValid,
    facialLandmarkValid,
    heavySwordFramingValid,
    volumeAudits,
    globalErrors,
  };
}
