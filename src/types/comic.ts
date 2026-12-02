export type LocationId =
  | 'loc_jade_capital'
  | 'loc_rain_bell'
  | 'loc_old_canal'
  | 'loc_tournament_hall'
  | 'loc_jade_phoenix'
  | 'loc_memorial_district'
  | 'loc_bathhouse'
  | 'loc_memory_market'
  | 'loc_ninth_campaign'
  | 'loc_heavenly_meridian';

export type CharacterId =
  | 'han_jiu'
  | 'han_jiu_young'
  | 'xiao_bai'
  | 'su_yan'
  | 'master_wen'
  | 'dark_qi_master'
  | 'general_lu'
  | 'captain_mei'
  | 'old_fang'
  | 'little_yu'
  | 'sister_qian'
  | 'chen'
  | 'wei'
  | 'rival_alley_disciples'
  | 'rival_young_master'
  | 'rival_veteran'
  | 'rival_jade_prince'
  | 'rival_iron_buddha'
  | 'rival_widow'
  | 'rival_vault_androids'
  | 'minor_cast';

export type CrowdDensity =
  | 'isolated'
  | 'sparse-patrons'
  | 'moderate-street'
  | 'packed-arena';

export type SwordId =
  | 'heavens_fang'
  | 'drunken_moon'
  | 'iron_funeral'
  | 'whispering_silk'
  | 'red_thunder'
  | 'empty_mirror'
  | 'last_autumn';

export type PageLayout =
  | 'splash'
  | 'grid-3'
  | 'grid-4'
  | 'grid-5'
  | 'grid-6'
  | 'strip-4'
  | 'cinematic-3'
  | 'split-wide';

export type DarkQiForm =
  | 'absent'
  | 'silhouette'
  | 'restrained'
  | 'transforming'
  | 'human-defeated';

export interface DialogueLine {
  speaker: string;
  line: string;
  tone?: 'dry' | 'analytical' | 'quiet' | 'urgent' | 'memory';
}

export interface ComicPanel {
  panelNumber: number;
  shotType: string;
  visualDirection: string;
  weaponState?: string;
  narration?: string;
  dialogue: DialogueLine[];
  sfx?: string;
}

export type SwordTier = 1 | 2 | 3;

export interface CombatPhysicsSpec {
  attackerSide: 'opponent' | 'han_jiu' | 'mutual';
  victorGrounded: 'han_jiu' | 'xiao_bai' | 'stalemate';
  forceDirection: string;
  maxBladesInFrame: number;
}

export interface ComicPage {
  id: string;
  volumeNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  pageNumber: number;
  title: string;
  summary: string;
  locationId: LocationId;
  layout: PageLayout;
  aspectRatio: '3:4' | '16:9';
  heartStage: number; // 1..10 monotonic decline
  activeSwords: SwordId[];
  manifestationMode?: 'ethereal-floating' | 'concealed';
  crowdDensity?: CrowdDensity;
  combatPhysics?: CombatPhysicsSpec;
  opponentLock?: string;
  fightFlowNote?: string;
  charactersPresent: CharacterId[];
  xiaoBaiTailsActive: number; // 9 normally, 8 after Vol X P11
  darkQiMasterForm: DarkQiForm;
  narration: string[];
  panels: ComicPanel[];
  referenceImage?: string;
  isReferenceSpread?: boolean;
  spreadLabel?: string;
}

export interface VolumeMeta {
  volumeNumber: number;
  title: string;
  chineseTitle: string;
  tone: string;
  purpose: string;
  heartConditionLabel: string;
}

export interface LocationSheet {
  id: LocationId;
  name: string;
  storyFunction: string;
  landmarks: string[];
  environmentLock: string;
  environmentSheetPath?: string;
  crowdRule: string;
  defaultCrowdDensity: CrowdDensity;
  colorLanguage: string;
}

export interface CharacterSheet {
  id: CharacterId;
  name: string;
  chineseName?: string;
  role: string;
  age: string;
  buildLock: string;
  visualAnchors: string[];
  forbiddenDrift: string[];
  voiceStyle: string;
}

export interface SwordSpec {
  id: SwordId;
  name: string;
  chineseName: string;
  pinyin: string;
  tier: SwordTier;
  tierLabel: string;
  lengthCm: number;
  silhouette: string;
  shapeSpec: string;
  guardSpec: string;
  hiltSpec: string;
  forbiddenShape: string;
  colorHighlight: string;
  function: string;
}

export interface GateCheckResult {
  gateId:
    | 'G1'
    | 'G2'
    | 'G3'
    | 'G4'
    | 'G5'
    | 'G6'
    | 'G7'
    | 'G8'
    | 'G9'
    | 'G10'
    | 'G11'
    | 'G12'
    | 'G13'
    | 'G14'
    | 'G15'
    | 'G16'
    | 'G17'
    | 'G18';
  name: string;
  passed: boolean;
  severity: 'info' | 'warning' | 'error';
  message: string;
  details?: string[];
}

export interface PageAudit {
  pageId: string;
  passed: boolean;
  gates: GateCheckResult[];
  promptFingerprint: string;
}

export interface VolumeAudit {
  volumeNumber: number;
  title: string;
  totalPages: number;
  scriptedPages: number;
  illustratedPages: number;
  passingGatePages: number;
  isComplete: boolean;
  errors: string[];
}

export interface SeriesAudit {
  totalVolumes: number;
  totalPages: number;
  scriptedPages: number;
  illustratedPages: number;
  passingDeterministicPages: number;
  duplicateImagesFound: number;
  heartContinuityValid: boolean;
  characterLockValid: boolean;
  weaponAnatomyValid: boolean;
  styleCohesivenessValid: boolean;
  environmentConsistencyValid: boolean;
  fightFlowValid: boolean;
  borderFrameValid: boolean;
  crowdConsistencyValid: boolean;
  etherealManifestationValid: boolean;
  worldToolsValid: boolean;
  combatSeparationValid: boolean;
  facialLandmarkValid: boolean;
  heavySwordFramingValid: boolean;
  volumeAudits: VolumeAudit[];
  globalErrors: string[];
}

export interface VisionGateResult {
  passed: boolean;
  scores: {
    styleAlignment: number;
    characterFidelity: number;
    textLegibility: number;
    panelStructure: number;
    zeroDrift: number;
    weaponPhysics?: number;
    styleCohesiveness?: number;
    environmentConsistency?: number;
    frameAndAnatomy?: number;
    crowdCountConsistency?: number;
    etherealSwordPresentation?: number;
    worldToolsConsistency?: number;
    combatantSeparation?: number;
    facialLandmarkStability?: number;
    heavySwordErgonomics?: number;
  };
  verdictSummary: string;
  correctionDirectives: string[];
}

export interface GeneratedPageRecord {
  pageId: string;
  imageUrl: string;
  createdAt: string;
  attempts: number;
  provider?: 'mflux' | 'gemini';
  visionGate: VisionGateResult | null;
}
