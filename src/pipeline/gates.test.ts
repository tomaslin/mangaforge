import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_PAGES, ALL_VOLUMES } from '../data/volumes/index';
import {
  auditFullSeries,
  checkAntiDuplicationGate,
  checkCharacterNoDriftGate,
  checkCombatSeparationGate,
  checkContinuityStateGate,
  checkCrowdCountConsistencyGate,
  checkDarkFrameUniformityGate,
  checkEnvironmentPersistenceGate,
  checkEtherealWeaponManifestationGate,
  checkFacialLandmarkLockGate,
  checkFightFlowAndAnatomyGate,
  checkHeavySwordFramingGate,
  checkStyleCohesivenessGate,
  checkWorldToolsConsistencyGate,
  checkWuxiaStyleGate,
  checkWeaponMechanicsGate,
} from './gates';
import { buildPagePrompt } from './promptBuilder';

test('series contains 10 volumes totaling 288 pages with expanded Vol 1-3 wuxia pacing', () => {
  assert.equal(ALL_VOLUMES.length, 10);
  const expectedCounts = [32, 30, 30, 28, 28, 28, 28, 28, 28, 28];
  for (let v = 0; v < 10; v++) {
    assert.equal(
      ALL_VOLUMES[v].length,
      expectedCounts[v],
      `Volume ${v + 1} must have ${expectedCounts[v]} pages`
    );
  }
  assert.equal(ALL_PAGES.length, 288);
});

test('all 288 pages pass anti-duplication and exclude raw /assets/aistudio/ and /assets/sheets/ backstage assets', () => {
  const dup = checkAntiDuplicationGate(ALL_PAGES);
  assert.deepEqual(dup.duplicateImages, []);
  assert.deepEqual(dup.duplicateFingerprints, []);
  assert.deepEqual(dup.draftReferenceLeaks, []);
  for (const p of ALL_PAGES) {
    assert.ok(
      !p.referenceImage?.includes('/assets/aistudio/') &&
        !p.referenceImage?.includes('/assets/sheets/'),
      `Page ${p.id} must not render backstage asset ${p.referenceImage}`
    );
    assert.ok(
      !/(initial draft|reference plate|anchor plate)/i.test(p.spreadLabel ?? ''),
      `Page ${p.id} spreadLabel must not expose reference/anchor label`
    );
  }
});

test('all 288 pages pass all 18 deterministic gates (G1–G5, G8–G18)', () => {
  const audit = auditFullSeries(ALL_PAGES);
  assert.equal(audit.heartContinuityValid, true);
  assert.equal(audit.characterLockValid, true);
  assert.equal(audit.weaponAnatomyValid, true);
  assert.equal(audit.styleCohesivenessValid, true);
  assert.equal(audit.environmentConsistencyValid, true);
  assert.equal(audit.fightFlowValid, true);
  assert.equal(audit.borderFrameValid, true);
  assert.equal(audit.crowdConsistencyValid, true);
  assert.equal(audit.etherealManifestationValid, true);
  assert.equal(audit.worldToolsValid, true);
  assert.equal(audit.combatSeparationValid, true);
  assert.equal(audit.facialLandmarkValid, true);
  assert.equal(audit.heavySwordFramingValid, true);
  assert.deepEqual(audit.globalErrors, []);
  assert.equal(audit.passingDeterministicPages, ALL_PAGES.length);
});

test('negative drift check: rejects young Han Jiu in present-day Volume II', () => {
  const vol2Page = ALL_PAGES.find((p) => p.volumeNumber === 2 && p.pageNumber === 2)!;
  const drifted = {
    ...vol2Page,
    charactersPresent: ['han_jiu_young' as const],
  };
  const gate = checkCharacterNoDriftGate(drifted);
  assert.equal(gate.passed, false);
});

test('negative drift check: rejects Dark Qi Master full transformation before Volume X', () => {
  const vol3Page = ALL_PAGES.find((p) => p.volumeNumber === 3 && p.pageNumber === 20)!;
  const drifted = {
    ...vol3Page,
    darkQiMasterForm: 'transforming' as const,
  };
  const gate = checkCharacterNoDriftGate(drifted);
  assert.equal(gate.passed, false);
});

test('negative drift check: rejects duplicate image across two pages and rejects backstage /assets/aistudio/ & /assets/sheets/', () => {
  const p1 = { ...ALL_PAGES[0], referenceImage: '/assets/shared.jpg' };
  const p2 = { ...ALL_PAGES[1], referenceImage: '/assets/shared.jpg' };
  const dup = checkAntiDuplicationGate([p1, p2]);
  assert.equal(dup.duplicateImages.length, 1);

  const pDraft = {
    ...ALL_PAGES[0],
    referenceImage: '/assets/aistudio/57CDFD9D-DE70-4876-9CD9-6AFB64F3914D_85f102f8.jpeg',
  };
  assert.equal(checkAntiDuplicationGate([pDraft]).draftReferenceLeaks.length, 1);

  const pSheet = {
    ...ALL_PAGES[0],
    referenceImage: '/assets/sheets/sheet_han_jiu_canonical.jpg',
  };
  assert.equal(checkAntiDuplicationGate([pSheet]).draftReferenceLeaks.length, 1);
});

test('negative drift check: rejects healed heart regression', () => {
  const vol5Page = ALL_PAGES.find((p) => p.volumeNumber === 5)!;
  const regressedVol6Page = { ...ALL_PAGES.find((p) => p.volumeNumber === 6)!, heartStage: 2 };
  const gate = checkContinuityStateGate(regressedVol6Page, vol5Page);
  assert.equal(gate.passed, false);
});

test('negative drift check: Gate 8 rejects Seven Blades deployed without Han Jiu or Xiao Bai', () => {
  const p10 = ALL_PAGES.find((p) => p.id === 'vol01-p10')!;
  const drifted = {
    ...p10,
    activeSwords: ['drunken_moon' as const],
    charactersPresent: ['minor_cast' as const],
  };
  const gate = checkWeaponMechanicsGate(drifted);
  assert.equal(gate.passed, false);
});

test('negative drift check: Gate 8 enforces Tier 1 streamlined cybernetic blades only in Vol 1 Ch 1-3', () => {
  const p10 = ALL_PAGES.find((p) => p.id === 'vol01-p10')!;
  const driftedTier2 = {
    ...p10,
    activeSwords: ['whispering_silk' as const],
  };
  const gate = checkWeaponMechanicsGate(driftedTier2);
  assert.equal(gate.passed, false);
});

test('negative drift check: Gate 2 rejects straw hat, topknot, white undershirt, or three-arm/metal prosthetic drift', () => {
  const p17 = ALL_PAGES.find((p) => p.id === 'vol01-p17')!;
  const strawHatDrift = {
    ...p17,
    summary: 'Han Jiu wears a straw hat over his eyes.',
  };
  assert.equal(checkCharacterNoDriftGate(strawHatDrift).passed, false);

  const topknotDrift = {
    ...p17,
    panels: [
      {
        ...p17.panels[0],
        visualDirection: 'Han Jiu ties his hair into a neat topknot and wears a white undershirt.',
      },
    ],
  };
  assert.equal(checkCharacterNoDriftGate(topknotDrift).passed, false);

  const threeArmDrift = {
    ...p17,
    panels: [
      {
        ...p17.panels[0],
        visualDirection: 'A fighter with three arms and a metal prosthetic arm blocks the blade.',
      },
    ],
  };
  assert.equal(checkCharacterNoDriftGate(threeArmDrift).passed, false);
});

test('negative drift check: Gate 9 rejects silver/white/gray hair drift, bright pastel cel-shading, golden angel halo, and mid-fight 16:9 break', () => {
  const p18 = ALL_PAGES.find((p) => p.id === 'vol01-p18')!;
  assert.equal(checkStyleCohesivenessGate(p18).passed, true);

  const silverHairDrift = {
    ...p18,
    panels: [
      {
        ...p18.panels[0],
        visualDirection: 'Han Jiu has bright silver hair in flat cel-shading.',
      },
    ],
  };
  assert.equal(checkStyleCohesivenessGate(silverHairDrift).passed, false);

  const grayHairDrift = {
    ...p18,
    summary: 'Han Jiu has gray-streaked hair under stage lights.',
  };
  assert.equal(checkStyleCohesivenessGate(grayHairDrift).passed, false);

  const haloWideBreak = {
    ...ALL_PAGES.find((p) => p.id === 'vol01-p28')!,
    aspectRatio: '16:9' as const,
  };
  assert.equal(checkStyleCohesivenessGate(haloWideBreak).passed, false);
});

test('negative drift check: Gate 8 rejects missing combatPhysics or > 7 blades in frame', () => {
  const p12 = ALL_PAGES.find((p) => p.id === 'vol01-p12')!;
  const missingPhysics = { ...p12, combatPhysics: undefined };
  assert.equal(checkWeaponMechanicsGate(missingPhysics).passed, false);

  const tooManyBlades = {
    ...p12,
    combatPhysics: {
      ...p12.combatPhysics!,
      maxBladesInFrame: 8,
    },
  };
  assert.equal(checkWeaponMechanicsGate(tooManyBlades).passed, false);
});

test('negative drift check: Gate 5 rejects literal SFX label in panel sfx', () => {
  const p21 = ALL_PAGES.find((p) => p.id === 'vol01-p21')!;
  const sfxLeak = {
    ...p21,
    panels: [
      {
        ...p21.panels[0],
        sfx: 'SFX: CLANG!',
      },
    ],
  };
  assert.equal(checkWuxiaStyleGate(sfxLeak).passed, false);
});

test('negative drift check: Gate 10 rejects blank void backgrounds, tournament scenery contamination, and sudden mid-fight location teleports', () => {
  const p25 = ALL_PAGES.find((p) => p.id === 'vol01-p25')!;
  const p26 = ALL_PAGES.find((p) => p.id === 'vol01-p26')!;
  assert.equal(checkEnvironmentPersistenceGate(p26, p25).passed, true);

  const voidDrift = {
    ...p26,
    panels: [
      {
        ...p26.panels[0],
        visualDirection: 'A blank gray void surrounds them as the sword clashes.',
      },
    ],
  };
  assert.equal(checkEnvironmentPersistenceGate(voidDrift, p25).passed, false);

  const contaminated = {
    ...p26,
    summary: 'They fight in a desert wasteland next to a turnip cart.',
  };
  assert.equal(checkEnvironmentPersistenceGate(contaminated, p25).passed, false);

  const teleported = {
    ...p26,
    locationId: 'loc_old_canal' as const,
  };
  assert.equal(checkEnvironmentPersistenceGate(teleported, p25).passed, false);
});

test('negative drift check: Gate 11 & Gate 12 reject forked/gutter-piercing swords and white outer page margins', () => {
  const p21 = ALL_PAGES.find((p) => p.id === 'vol01-p21')!;
  const p20 = ALL_PAGES.find((p) => p.id === 'vol01-p20')!;
  assert.equal(checkFightFlowAndAnatomyGate(p21, p20).passed, true);

  const forkedSword = {
    ...p21,
    panels: [
      {
        ...p21.panels[0],
        visualDirection: 'The fighter swings a forked blade that pierces across the panel gutter.',
      },
    ],
  };
  assert.equal(checkFightFlowAndAnatomyGate(forkedSword, p20).passed, false);

  const whiteFrame = {
    ...p21,
    summary: 'Drawn with crisp white page border and white gutters.',
  };
  assert.equal(checkDarkFrameUniformityGate(whiteFrame).passed, false);
});

test('negative drift check: Gate 13 rejects crowd count contradictions and abrupt same-room crowd jumps', () => {
  const arenaP19 = ALL_PAGES.find((p) => p.id === 'vol01-p19')!;
  const arenaP20 = ALL_PAGES.find((p) => p.id === 'vol01-p20')!;
  assert.equal(checkCrowdCountConsistencyGate(arenaP20, arenaP19).passed, true);

  const emptyArena = {
    ...arenaP20,
    summary: 'Wide shot showing empty stands and no spectators watching the duel.',
  };
  assert.equal(checkCrowdCountConsistencyGate(emptyArena, arenaP19).passed, false);

  const suddenCrowdJump = {
    ...arenaP20,
    crowdDensity: 'isolated' as const,
    title: 'Sudden Silence',
    summary: 'They trade sword blows across the exact same tournament ring.',
  };
  assert.equal(checkCrowdCountConsistencyGate(suddenCrowdJump, arenaP19).passed, false);

  const vaultP15 = ALL_PAGES.find((p) => p.id === 'vol03-p15')!;
  const packedVault = {
    ...vaultP15,
    summary: 'Hundreds of spectators cheer inside a teeming crowd in the secret vault.',
  };
  assert.equal(checkCrowdCountConsistencyGate(packedVault).passed, false);
});

test('negative drift check: Gate 14 rejects phantom hip scabbards, missing panel weaponState, non-ethereal active swords, and missing rival sheets', () => {
  const p10 = ALL_PAGES.find((p) => p.id === 'vol01-p10')!;
  assert.equal(checkEtherealWeaponManifestationGate(p10).passed, true);

  const phantomScabbard = {
    ...p10,
    panels: [
      {
        ...p10.panels[0],
        visualDirection: 'Han Jiu draws a katana from its scabbard strapped to his belt.',
      },
      ...p10.panels.slice(1),
    ],
  };
  assert.equal(checkEtherealWeaponManifestationGate(phantomScabbard).passed, false);

  const missingCustody = {
    ...p10,
    panels: [
      {
        ...p10.panels[0],
        weaponState: '',
      },
      ...p10.panels.slice(1),
    ],
  };
  assert.equal(checkEtherealWeaponManifestationGate(missingCustody).passed, false);

  const missingRivalSheet = {
    ...p10,
    charactersPresent: ['han_jiu' as const, 'xiao_bai' as const],
  };
  assert.equal(checkEtherealWeaponManifestationGate(missingRivalSheet).passed, false);

  const concealedSword = {
    ...p10,
    manifestationMode: 'concealed' as const,
  };
  assert.equal(checkEtherealWeaponManifestationGate(concealedSword).passed, false);
});

test('prompt builder enforces 14-gate locks, rival sheets, crowd/environment sheets, ethereal sword manifestation, weaponState chain, and zero GATE X leaks', () => {
  const prompt = buildPagePrompt(ALL_PAGES[0]);
  assert.match(prompt, /heavy, broad-waisted/i);
  assert.match(prompt, /\[IMMUTABLE_APPEARANCE_LOCK — HAN JIU \(AGE 53\)\]/);
  assert.match(prompt, /SOLID JET-BLACK/i);
  assert.match(prompt, /\[STYLE_COHESIVENESS_AND_REFERENCE_TRUTH\]/);
  assert.match(prompt, /\[CROWD_DENSITY_AND_ENVIRONMENT_LOCK\]/);
  assert.match(prompt, /\[DARK_FRAME_AND_BORDER_LOCK\]/);
  assert.match(prompt, /\[ENVIRONMENT_PERSISTENCE_LOCK\]/);
  assert.match(prompt, /100% HATLESS IN EVERY PANEL/i);
  assert.match(prompt, /NO generic anime cel-shading/i);
  assert.match(prompt, /STAGE 1\/10/i);

  const p11 = ALL_PAGES.find((p) => p.id === 'vol01-p11')!;
  const p10 = ALL_PAGES.find((p) => p.id === 'vol01-p10')!;
  const p11Prompt = buildPagePrompt(p11, [], p10);
  assert.match(p11Prompt, /\[RIVAL_CHARACTER_SHEETS\]/);
  assert.match(p11Prompt, /\[ETHEREAL_FLOATING_SWORD_MANIFESTATION\]/);
  assert.match(p11Prompt, /\[PANEL_WEAPON_STATE_CHAIN\]/);
  assert.match(p11Prompt, /\[SEQUENTIAL_FIGHT_FLOW_AND_TWO_ARM_LOCK\]/);
  assert.match(p11Prompt, /Previous Page Spatial Handoff \(Page 10/i);
  assert.match(p11Prompt, /\[WEAPON_SHAPE_OWNERSHIP_AND_FORCE_VECTOR\]/);
  assert.match(p11Prompt, /Futuristic Cybernetic \/ Digital Weapon World/i);
  assert.doesNotMatch(p11Prompt, /GATE\s*(?:[1-9]|1[0-8])\b/i);
  assert.equal(checkWuxiaStyleGate(p11).passed, true);

  const vol2P10 = ALL_PAGES.find((p) => p.id === 'vol02-p10')!;
  const vol2Prompt = buildPagePrompt(vol2P10);
  assert.match(vol2Prompt, /rival_jade_prince/);

  const vol2P11 = ALL_PAGES.find((p) => p.id === 'vol02-p11')!;
  const vol2P11Prompt = buildPagePrompt(vol2P11);
  assert.match(vol2P11Prompt, /ethereal-floating/);

  const vol3P15 = ALL_PAGES.find((p) => p.id === 'vol03-p15')!;
  const vol3Prompt = buildPagePrompt(vol3P15);
  assert.match(vol3Prompt, /env_jade_phoenix_brothel\.jpg/);
  assert.match(vol3Prompt, /rival_vault_androids/);

  const p28 = ALL_PAGES.find((p) => p.id === 'vol01-p28')!;
  const swordPrompt = buildPagePrompt(p28);
  assert.match(swordPrompt, /Calling Swords from the Heavens/i);
  assert.match(swordPrompt, /ZERO severed\/floating hands/i);
  assert.match(swordPrompt, /\[KINETIC_WUXIA_CHOREOGRAPHY_AND_DISARM_FOCUS\]/);
});

test('negative drift check: Gate 2 rejects duplicate held props (two umbrellas) and 3-arm enemies outside Vol X transformation', () => {
  const suYanP3 = ALL_PAGES.find((p) => p.id === 'vol02-p03')!;
  assert.equal(checkCharacterNoDriftGate(suYanP3).passed, true);

  const twoUmbrellaDrift = {
    ...suYanP3,
    panels: [
      {
        ...suYanP3.panels[0],
        visualDirection: 'Su Yan enters carrying two umbrellas—one closed in her right hand and an open second umbrella in her left.',
      },
      ...suYanP3.panels.slice(1),
    ],
  };
  assert.equal(checkCharacterNoDriftGate(twoUmbrellaDrift).passed, false);

  const widowP19 = ALL_PAGES.find((p) => p.id === 'vol02-p19')!;
  const threeArmEnemy = {
    ...widowP19,
    panels: [
      {
        ...widowP19.panels[0],
        visualDirection: 'The Thousand-Handed Widow attacks with three arms and wrist-mounted fan blades.',
      },
    ],
  };
  assert.equal(checkCharacterNoDriftGate(threeArmEnemy).passed, false);

  const vol10Transform = ALL_PAGES.find((p) => p.id === 'vol10-p01')!;
  assert.equal(vol10Transform.darkQiMasterForm, 'transforming');
  assert.equal(checkCharacterNoDriftGate(vol10Transform).passed, true);
});

test('negative drift check: Gate 5 enforces alien vicious obsidian Dark Qi spec and rejects soft black smoke', () => {
  const vol9P24 = ALL_PAGES.find((p) => p.id === 'vol09-p24')!;
  assert.equal(checkWuxiaStyleGate(vol9P24).passed, true);
  assert.match(buildPagePrompt(vol9P24), /\[ALIEN_VICIOUS_DARK_QI_SPEC\]/);

  const softSmokeDrift = {
    ...vol9P24,
    summary: 'Soft black smoke and timid mist curl gently around the Master.',
  };
  assert.equal(checkWuxiaStyleGate(softSmokeDrift).passed, false);
});

test('negative drift check: Gate 15 enforces Silk-Tech tool consistency and rejects paper scrolls, paper books, or paper bills', () => {
  const p06 = ALL_PAGES.find((p) => p.id === 'vol01-p06')!;
  assert.equal(checkWorldToolsConsistencyGate(p06).passed, true);
  assert.match(buildPagePrompt(p06), /\[UNIFIED_SILK_TECH_TOOL_LOCK\]/);

  const paperScrollDrift = {
    ...p06,
    panels: [
      {
        ...p06.panels[0],
        visualDirection: 'Master Wen unrolls a long paper scroll and reads from a hardcover book.',
      },
    ],
  };
  assert.equal(checkWorldToolsConsistencyGate(paperScrollDrift).passed, false);

  const paperUmbrellaDrift = {
    ...ALL_PAGES.find((p) => p.id === 'vol02-p03')!,
    summary: 'Su Yan carries an oiled-paper umbrella and paper bill.',
  };
  assert.equal(checkWorldToolsConsistencyGate(paperUmbrellaDrift).passed, false);
});

test('negative drift check: Gate 16–18 reject enemy head grafts, helmet swaps, lateral scar flips, and Iron Funeral blade melting', () => {
  const p25 = ALL_PAGES.find((p) => p.id === 'vol01-p25')!;
  const p26 = ALL_PAGES.find((p) => p.id === 'vol01-p26')!;
  const vol2P17 = ALL_PAGES.find((p) => p.id === 'vol02-p17')!;
  const vol2P20 = ALL_PAGES.find((p) => p.id === 'vol02-p20')!;

  assert.equal(checkCombatSeparationGate(p25).passed, true);
  assert.equal(checkHeavySwordFramingGate(p26).passed, true);
  assert.equal(checkFacialLandmarkLockGate(vol2P20).passed, true);

  const mergedCombatDrift = {
    ...p25,
    panels: [
      {
        ...p25.panels[0],
        visualDirection: 'Han Jiu appears with a buzz-cut head on Han Jiu and a merged torso.',
      },
    ],
  };
  assert.equal(checkCombatSeparationGate(mergedCombatDrift).passed, false);

  const mechHelmetDrift = {
    ...vol2P17,
    panels: [
      {
        ...vol2P17.panels[0],
        visualDirection: 'Iron Buddha wears a metal helmet with an iron-man visor.',
      },
    ],
  };
  assert.equal(checkCombatSeparationGate(mechHelmetDrift).passed, false);
  assert.equal(checkFacialLandmarkLockGate(mechHelmetDrift).passed, false);

  const woundFlipDrift = {
    ...vol2P20,
    panels: [
      {
        ...vol2P20.panels[0],
        visualDirection: 'Needle cuts Han Jiu on the left cheek.',
      },
      {
        ...vol2P20.panels[1],
        visualDirection: 'Han Jiu wipes the cut off his right cheek.',
      },
    ],
  };
  assert.equal(checkFacialLandmarkLockGate(woundFlipDrift).passed, false);

  const meltedGreatswordDrift = {
    ...p26,
    panels: [
      {
        ...p26.panels[0],
        visualDirection: 'Iron Funeral melts into the saber and bends around his knee.',
      },
    ],
  };
  assert.equal(checkHeavySwordFramingGate(meltedGreatswordDrift).passed, false);
});
