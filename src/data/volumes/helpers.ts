import { LOCATIONS, SEVEN_SWORDS } from '../bible';
import type {
  CharacterId,
  CombatPhysicsSpec,
  ComicPage,
  ComicPanel,
  CrowdDensity,
  DarkQiForm,
  LocationId,
  PageLayout,
  SwordId,
} from '../../types/comic';

export interface PageSeed {
  pageNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  title: string;
  summary: string;
  locationId: LocationId;
  layout: PageLayout;
  aspectRatio?: '3:4' | '16:9';
  activeSwords?: SwordId[];
  manifestationMode?: 'ethereal-floating' | 'concealed';
  crowdDensity?: CrowdDensity;
  combatPhysics?: CombatPhysicsSpec;
  opponentLock?: string;
  fightFlowNote?: string;
  charactersPresent: CharacterId[];
  darkQiMasterForm?: DarkQiForm;
  narration?: string[];
  panels: ComicPanel[];
  referenceImage?: string;
  isReferenceSpread?: boolean;
  spreadLabel?: string;
}

const RHYTHM_ROTATION: PageLayout[] = [
  'grid-3',
  'grid-4',
  'strip-4',
  'cinematic-3',
  'grid-5',
];

const OPENING_SHOTS = [
  'Low-Angle Establishing',
  'Rain-Washed Wide',
  'Lantern-Lit Medium',
  'Over-Shoulder Approach',
  'Architectural Framing',
  'Ink-Shadow Silhouette',
];

const CLOSING_SHOTS_SWORDS = [
  'Steel & Silk Recoil',
  'Suspended Blade Stillness',
  'Kinetic Follow-Through',
  'Sheathed Resonance',
];

const CLOSING_SHOTS_QUIET = [
  'Silent Reaction Close-Up',
  'Ember & Rain Detail',
  'Lingering Gaze Frame',
  'Threshold Beat',
];

function ensureMinimumCinematicPanels(
  seed: PageSeed,
  volumeNumber: number
): ComicPanel[] {
  if (seed.layout === 'splash' || seed.layout === 'split-wide') {
    return seed.panels;
  }
  if (seed.panels.length >= 3) {
    return seed.panels;
  }

  const locName = LOCATIONS[seed.locationId]?.name ?? seed.locationId;
  const base = [...seed.panels];
  const cadenceIndex = (volumeNumber * 28 + seed.pageNumber) % OPENING_SHOTS.length;
  const leadSummary = seed.summary.split('.')[0].trim();

  if (base.length === 1) {
    const primary = base[0];
    const hasXiaoBai = seed.charactersPresent.includes('xiao_bai');
    const hasSwords = (seed.activeSwords?.length ?? 0) > 0;
    const openingDirections = [
      `Wide ink-wash framing across ${locName}: ${leadSummary}.`,
      `Lantern-amber light cuts through mist over ${locName} as the scene opens on ${seed.title}.`,
      `Tight architectural perspective inside ${locName} anchors the opening beat of ${seed.title}.`,
      `Rain and smoke drift past the timber eaves of ${locName} before the turn of ${seed.title}.`,
      `Deep shadow lines carve out ${locName}, drawing focus toward the confrontation in ${seed.title}.`,
      `High vantage point above ${locName} reveals the spatial tension driving ${seed.title}.`,
    ];

    const swordClosing = [
      `Azure neural-silk threads slacken across ${locName} as the drawn steel settles after ${seed.title}.`,
      `Sparks and torn dust hang in the frame of ${locName}, marking the trajectory of the exchange.`,
      `Cold steel catches the amber lantern glow in ${locName} while the combatants hold their breath.`,
      `Vibration fades along the blade edge as silence returns to ${locName}.`,
    ];

    const quietClosing = hasXiaoBai
      ? [
          `Xiao Bai's ears flick beside the edge of the frame, weighing the quiet toll on Han Jiu (Stage ${volumeNumber}/10).`,
          `Golden fox eyes track the lingering tremor in Han Jiu's chest inside ${locName}.`,
          `Xiao Bai steps neatly into the shadow margin of ${locName} as the beat of ${seed.title} lands.`,
          `A quiet glance from Xiao Bai underscores the unspoken cost inside ${locName}.`,
        ]
      : [
          `Weathered stone and lantern reflections across ${locName} hold the weight of ${seed.title}.`,
          `The camera lingers on a telling detail in ${locName} before momentum shifts to the next page.`,
          `Heavy stillness settles over ${locName} as the echoes of ${seed.title} fade.`,
          `Shadow deepens across ${locName}, sealing the emotional turn of ${seed.title}.`,
        ];

    const establishing: ComicPanel = {
      panelNumber: 1,
      shotType: OPENING_SHOTS[cadenceIndex],
      visualDirection: openingDirections[cadenceIndex],
      narration: seed.narration?.[0],
      dialogue: [],
    };
    const core: ComicPanel = {
      ...primary,
      panelNumber: 2,
      narration: undefined,
    };
    const beat3: ComicPanel = {
      panelNumber: 3,
      shotType: hasSwords
        ? CLOSING_SHOTS_SWORDS[cadenceIndex % CLOSING_SHOTS_SWORDS.length]
        : CLOSING_SHOTS_QUIET[cadenceIndex % CLOSING_SHOTS_QUIET.length],
      visualDirection: hasSwords
        ? swordClosing[cadenceIndex % swordClosing.length]
        : quietClosing[cadenceIndex % quietClosing.length],
      dialogue: [],
    };
    return [establishing, core, beat3];
  }

  // length === 2
  const first = { ...base[0], panelNumber: 1 };
  const second = { ...base[1], panelNumber: 2 };
  const third: ComicPanel = {
    panelNumber: 3,
    shotType: CLOSING_SHOTS_QUIET[cadenceIndex % CLOSING_SHOTS_QUIET.length],
    visualDirection: `Aftermath framing in ${locName} seals "${seed.title}" as the gaze turns toward page ${seed.pageNumber + 1}.`,
    dialogue: [],
  };
  return [first, second, third];
}

export function buildVolumePages(
  volumeNumber: number,
  seeds: PageSeed[]
): ComicPage[] {
  const layouts: PageLayout[] = [];

  return seeds.map((s, idx) => {
    let layout = s.layout;
    if (
      layout !== 'splash' &&
      layout !== 'split-wide' &&
      idx >= 2 &&
      layouts[idx - 1] === layout &&
      layouts[idx - 2] === layout
    ) {
      const alt = RHYTHM_ROTATION.find(
        (candidate) => candidate !== layouts[idx - 1]
      );
      if (alt) layout = alt;
    }
    layouts.push(layout);

    const id = `vol${String(volumeNumber).padStart(2, '0')}-p${String(
      s.pageNumber
    ).padStart(2, '0')}`;
    const xiaoBaiTailsActive =
      volumeNumber === 10 && s.pageNumber >= 11 ? 8 : 9;

    const normalizedSeed: PageSeed = { ...s, layout };
    const rawPanels = ensureMinimumCinematicPanels(normalizedSeed, volumeNumber);
    const activeSwordNames = (s.activeSwords ?? [])
      .map((sid) => SEVEN_SWORDS.find((item) => item.id === sid)?.name ?? sid)
      .join(', ');
    const hasActiveSwords = (s.activeSwords?.length ?? 0) > 0;
    const manifestationMode =
      s.manifestationMode ?? (hasActiveSwords ? 'ethereal-floating' : 'concealed');
    const crowdDensity =
      s.crowdDensity ?? LOCATIONS[s.locationId]?.defaultCrowdDensity ?? 'sparse-patrons';

    const panels = rawPanels.map((p) => {
      if (p.weaponState && p.weaponState.trim().length > 0) return p;
      if (!hasActiveSwords) return p;
      return {
        ...p,
        weaponState: `${activeSwordNames} manifest ethereally floating mid-air around Han Jiu on sweeping luminous cyan-indigo spirit-circuit aura trails (ZERO waist scabbard on Han Jiu); opponent weapons stay strictly accounted for in hand or knocked visibly onto the ground.`,
      };
    });

    return {
      id,
      volumeNumber,
      chapterNumber: s.chapterNumber,
      chapterTitle: s.chapterTitle,
      pageNumber: s.pageNumber,
      title: s.title,
      summary: s.summary,
      locationId: s.locationId,
      layout,
      aspectRatio: s.aspectRatio ?? '3:4',
      heartStage: volumeNumber,
      activeSwords: s.activeSwords ?? [],
      manifestationMode,
      crowdDensity,
      combatPhysics: s.combatPhysics,
      opponentLock: s.opponentLock,
      fightFlowNote: s.fightFlowNote,
      charactersPresent: s.charactersPresent,
      xiaoBaiTailsActive,
      darkQiMasterForm: s.darkQiMasterForm ?? 'absent',
      narration: s.narration ?? [],
      panels,
      referenceImage: s.referenceImage,
      isReferenceSpread: s.isReferenceSpread,
      spreadLabel: s.spreadLabel,
    };
  });
}
