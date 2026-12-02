import 'dotenv/config';
import { execFile } from 'node:child_process';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { ALL_PAGES } from './src/data/volumes/index';
import { CHARACTERS, LOCATIONS, SERIES_META, VOLUME_METAS } from './src/data/bible';
import { auditFullSeries, auditPage } from './src/pipeline/gates';
import { buildPagePrompt } from './src/pipeline/promptBuilder';
import {
  buildComicArchiveBuffer,
  buildComicInfoXml,
  sanitizeSlug,
  type CbrArchiveEntry,
} from './src/utils/cbrArchive';
import type { GeneratedPageRecord, VisionGateResult } from './src/types/comic';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const execFileAsync = promisify(execFile);

const PORT = Number(process.env.PORT || 3000);
const TEMPLATES_DIR = path.resolve(__dirname, 'templates');
const GENERATED_DIR = path.resolve(__dirname, 'public', 'generated-pages');
const STORIES_DIR = path.resolve(__dirname, 'stories');
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? 'http://127.0.0.1:11434';
const LOCAL_TEXT_MODEL = process.env.LOCAL_TEXT_MODEL ?? 'qwen3:4b';
const LOCAL_VISION_MODEL = process.env.LOCAL_VISION_MODEL ?? 'gemma3:4b';
const MFLUX_BIN =
  process.env.MFLUX_BIN ??
  path.join(process.env.HOME ?? '/Users/tomaslin', '.local/bin/mflux-generate-z-image-turbo');
const MFLUX_MODEL =
  process.env.MFLUX_MODEL ?? 'filipstrand/Z-Image-Turbo-mflux-4bit';
const MFLUX_QUANTIZE = process.env.MFLUX_QUANTIZE;
const MFLUX_STEPS = Number(process.env.MFLUX_STEPS ?? 9);
const LOCAL_VISION_SCORE_KEYS = [
  'styleAlignment',
  'characterFidelity',
  'textLegibility',
  'panelStructure',
  'zeroDrift',
  'weaponPhysics',
  'styleCohesiveness',
  'environmentConsistency',
  'frameAndAnatomy',
  'crowdCountConsistency',
  'etherealSwordPresentation',
  'worldToolsConsistency',
  'combatantSeparation',
  'facialLandmarkStability',
  'heavySwordErgonomics',
] as const;
const MANIFEST_PATH = path.resolve(GENERATED_DIR, 'manifest.json');
const STYLE_ANCHOR_WIDE = path.resolve(
  __dirname,
  'public/assets/aistudio/587FA6B0-9169-4AC3-917A-25981F285756_471ffd74.webp'
);
const STYLE_ANCHOR_ACTION = path.resolve(
  __dirname,
  'public/assets/aistudio/41187A79-3939-4163-8720-04E1809923EC_8655ca0d.webp'
);
const STYLE_ANCHOR_DUEL = path.resolve(
  __dirname,
  'public/assets/aistudio/57CDFD9D-DE70-4876-9CD9-6AFB64F3914D_85f102f8.jpeg'
);
const SHEET_HAN_JIU = path.resolve(
  __dirname,
  'public/assets/sheets/sheet_han_jiu_canonical.jpg'
);
const SHEET_SEVEN_SWORDS = path.resolve(
  __dirname,
  'public/assets/sheets/sheet_seven_cyber_swords.jpg'
);
const SHEET_XIAO_BAI_CHALLENGERS = path.resolve(
  __dirname,
  'public/assets/sheets/sheet_xiao_bai_challengers.jpg'
);

if (!fs.existsSync(GENERATED_DIR)) {
  fs.mkdirSync(GENERATED_DIR, { recursive: true });
}

function readManifest(): Record<string, GeneratedPageRecord> {
  try {
    if (!fs.existsSync(MANIFEST_PATH)) return {};
    const raw = fs.readFileSync(MANIFEST_PATH, 'utf-8');
    return JSON.parse(raw) as Record<string, GeneratedPageRecord>;
  } catch {
    return {};
  }
}

function writeManifest(manifest: Record<string, GeneratedPageRecord>): void {
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf-8');
}

function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % 2_000_000_000;
}

function mfluxAvailable(): boolean {
  return fs.existsSync(MFLUX_BIN);
}

function mfluxDimensions(aspectRatio: '3:4' | '16:9'): [number, number] {
  return aspectRatio === '16:9' ? [1024, 576] : [768, 1024];
}

async function generateViaMflux(
  pageId: string,
  aspectRatio: '3:4' | '16:9',
  prompt: string
): Promise<{ data: string; mimeType: string }> {
  if (!mfluxAvailable()) {
    throw new Error(`MFLUX executable not found at ${MFLUX_BIN}.`);
  }

  const [width, height] = mfluxDimensions(aspectRatio);
  const seed = hashSeed(pageId);
  const outputPath = path.join(
    GENERATED_DIR,
    `.mflux-${pageId}-${Date.now()}-${seed}.png`
  );
  const args = [
    '--model',
    MFLUX_MODEL,
    '--prompt',
    `${prompt}\nCritical local production locks: render one finished manga raster bitmap page; never output SVG or vector art; no invented speech balloons, gibberish lettering, or random text; keep present-day Han Jiu hatless with solid black hair; preserve the described characters, locations, and panel borders exactly.`,
    '--width',
    String(width),
    '--height',
    String(height),
    '--seed',
    String(seed),
    '--steps',
    String(MFLUX_STEPS),
    '--compute-precision',
    'float16',
    '--low-ram',
    '--output',
    outputPath,
  ];
  if (MFLUX_QUANTIZE) {
    args.push('--quantize', MFLUX_QUANTIZE);
  }

  try {
    await execFileAsync(MFLUX_BIN, args, {
      cwd: GENERATED_DIR,
      env: {
        ...process.env,
        PATH: `${path.dirname(MFLUX_BIN)}:${process.env.PATH ?? ''}`,
      },
      maxBuffer: 16 * 1024 * 1024,
      timeout: 20 * 60 * 1000,
    });
    if (!fs.existsSync(outputPath)) {
      throw new Error('MFLUX completed without producing a bitmap output.');
    }
    const bytes = fs.readFileSync(outputPath);
    if (bytes.length < 16) {
      throw new Error('MFLUX produced an empty or invalid bitmap output.');
    }
    return { data: bytes.toString('base64'), mimeType: 'image/png' };
  } finally {
    if (fs.existsSync(outputPath)) {
      fs.unlinkSync(outputPath);
    }
  }
}

async function localVisionModelAvailable(): Promise<boolean> {
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
    if (!response.ok) return false;
    const payload = (await response.json()) as {
      models?: Array<{ name?: string; model?: string }>;
    };
    return (payload.models ?? []).some(
      (model) => model.name === LOCAL_VISION_MODEL || model.model === LOCAL_VISION_MODEL
    );
  } catch {
    return false;
  }
}

async function runLocalVisionGate(
  candidateBase64: string,
  pageId: string
): Promise<VisionGateResult | null> {
  if (!(await localVisionModelAvailable())) return null;
  const page = ALL_PAGES.find((item) => item.id === pageId);
  if (!page) return null;

  const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: LOCAL_VISION_MODEL,
      stream: false,
      format: {
        type: 'object',
        properties: {
          passed: { type: 'boolean' },
          scores: {
            type: 'object',
            properties: Object.fromEntries(
              LOCAL_VISION_SCORE_KEYS.map((key) => [key, { type: 'integer' }])
            ),
            required: [...LOCAL_VISION_SCORE_KEYS],
          },
          verdictSummary: { type: 'string' },
          correctionDirectives: { type: 'array', items: { type: 'string' } },
        },
        required: ['passed', 'scores', 'verdictSummary', 'correctionDirectives'],
      },
      options: { temperature: 0 },
      messages: [
        {
          role: 'system',
          content:
            'You are the local MangaForge bitmap gate. Inspect the attached generated manga page against the supplied page brief. Return JSON only with passed, scores, verdictSummary, and correctionDirectives. scores must contain styleAlignment, characterFidelity, textLegibility, panelStructure, zeroDrift, weaponPhysics, styleCohesiveness, environmentConsistency, frameAndAnatomy, crowdCountConsistency, etherealSwordPresentation, worldToolsConsistency, combatantSeparation, facialLandmarkStability, and heavySwordErgonomics. Use 0-100 scores. Set passed true only when every score is at least 80. Be strict about extra limbs, unreadable text, duplicate figures, wrong headgear, and non-manga rendering.',
        },
        {
          role: 'user',
          content: `Review page ${page.id}: "${page.title}". Layout: ${page.layout}. Summary: ${page.summary}. Characters: ${page.charactersPresent.join(', ')}. Active swords: ${page.activeSwords.join(', ') || 'none'}. The attached image must be a single finished raster comic page.`,
          images: [candidateBase64],
        },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error(`Local vision gate returned HTTP ${response.status}.`);
  }
  const payload = (await response.json()) as { message?: { content?: string } };
  const content = payload.message?.content;
  if (!content) throw new Error('Local vision gate returned no JSON content.');
  const parsed = JSON.parse(content) as VisionGateResult;
  const scores = Object.fromEntries(
    LOCAL_VISION_SCORE_KEYS.map((key) => [key, Number(parsed.scores?.[key] ?? 0)])
  ) as VisionGateResult['scores'];
  const scoreValues = Object.values(scores);
  const allScoresPresent = LOCAL_VISION_SCORE_KEYS.every(
    (key) => Number.isFinite(scores[key])
  );
  const allScoresPass = allScoresPresent && scoreValues.every((score) => score >= 80);
  return {
    ...parsed,
    scores,
    passed: Boolean(parsed.passed) && allScoresPass,
  };
}

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function loadInlineImage(filePath: string): { data: string; mimeType: string } | null {
  if (!fs.existsSync(filePath)) return null;
  const ext = path.extname(filePath).toLowerCase();
  const mimeType =
    ext === '.webp'
      ? 'image/webp'
      : ext === '.png'
      ? 'image/png'
      : 'image/jpeg';
  const data = fs.readFileSync(filePath).toString('base64');
  return { data, mimeType };
}

function loadEnvironmentSheet(
  locationId: keyof typeof LOCATIONS
): { data: string; mimeType: string } | null {
  const sheetPath = LOCATIONS[locationId]?.environmentSheetPath;
  if (!sheetPath) return null;
  const resolved = path.resolve(
    __dirname,
    'public',
    sheetPath.replace(/^\//, '')
  );
  return loadInlineImage(resolved);
}

async function runVisionConsistencyGate(
  ai: GoogleGenAI,
  candidateBase64: string,
  candidateMime: string,
  pageId: string
): Promise<VisionGateResult> {
  const page = ALL_PAGES.find((p) => p.id === pageId);
  if (!page) {
    throw new Error(`Unknown pageId: ${pageId}`);
  }

  const anchor = loadInlineImage(
    page.activeSwords.length > 0 ? STYLE_ANCHOR_ACTION : STYLE_ANCHOR_WIDE
  );
  const hanJiuSheet = page.charactersPresent.includes('han_jiu')
    ? loadInlineImage(SHEET_HAN_JIU)
    : null;
  const swordsSheet =
    page.activeSwords.length > 0 ? loadInlineImage(SHEET_SEVEN_SWORDS) : null;
  const castSheet = loadInlineImage(SHEET_XIAO_BAI_CHALLENGERS);
  const envSheet = loadEnvironmentSheet(page.locationId);

  const parts: Array<
    { text: string } | { inlineData: { data: string; mimeType: string } }
  > = [];

  if (anchor) {
    parts.push({ inlineData: anchor });
  }
  if (hanJiuSheet) {
    parts.push({ inlineData: hanJiuSheet });
  }
  if (swordsSheet) {
    parts.push({ inlineData: swordsSheet });
  } else if (castSheet) {
    parts.push({ inlineData: castSheet });
  }
  if (envSheet) {
    parts.push({ inlineData: envSheet });
  }
  parts.push({
    inlineData: {
      data: candidateBase64,
      mimeType: candidateMime,
    },
  });

  const loc = LOCATIONS[page.locationId];
  const crowdTier = page.crowdDensity ?? loc?.defaultCrowdDensity ?? 'sparse-patrons';
  const rivalSummary = page.charactersPresent
    .filter((cid) => cid.startsWith('rival_'))
    .map((cid) => CHARACTERS[cid])
    .filter(Boolean)
    .map((sheet) => `${sheet.name}: ${sheet.buildLock}`)
    .join(' | ');

  const isYoungFlashback = page.charactersPresent.includes('han_jiu_young');
  const physiqueExpectation = isYoungFlashback
    ? 'Flashback page: Han Jiu may appear young, lean, and clean-shaven in military uniform with solid black hair.'
    : 'Present-day page: Han Jiu MUST appear as a 53-year-old visibly fat, heavy-set man, ALWAYS 100% HATLESS (zero straw hats, bamboo hats, wide-brim hats, or caps), with unkempt medium-length wavy 100% SOLID JET-BLACK hair (#141210 — ZERO white, ZERO silver, ZERO gray hair in EVERY single panel, NEVER topknot/bun, NEVER cropped short), scruffy dark black stubble, weathered heavy cross-hatched bronze skin, and the EXACT SAME ragged charcoal-black outer coat hanging WIDE OPEN over his bare chest and large round protruding belly (NEVER closed robes and NEVER a white undershirt/t-shirt, ZERO hip scabbard / belt katana at his waist).';

  parts.push({
    text: `You are Gate 6 + Gate 9–18 (Multimodal Vision, World Tools, Anti-Merge, Facial Landmark, Heavy Greatsword & Environment Critic) for the graphic novel "The Seven Blades of Drunken Heaven".
The first reference images are the canonical cool master style plate, backstage Character/Weapon Truth Sheets, and Canonical Location Environment Sheet (${loc?.name ?? page.locationId}). The LAST image is the newly generated candidate comic page for ${page.id} ("${page.title}" — ${page.summary}).

Evaluate the candidate comic page strictly against these rules:
1. styleAlignment (0-100): Matches gritty hand-inked wuxia graphic novel cross-hatching, sweeping cyan/crimson ink-wash sword-aura trails, crisp black gutters, aged cream ink-bordered caption boxes, and white speech bubbles. If Dark Qi appears, it MUST look vicious, alien, and non-Euclidean (jagged obsidian liquid-ink fractal shards, barbed void spines, light-warping spatial tears) — FAIL (< 50) if it looks like soft puffy smoke.
2. characterFidelity (0-100): ${physiqueExpectation} Xiao Bai (if present) has ${page.xiaoBaiTailsActive} sleek white metallic fox tails. Dark Qi Master (if present) obeys restraint form "${page.darkQiMasterForm}". Rival Character Sheets: ${rivalSummary || page.opponentLock || 'All fighters and Su Yan keep identical hair, headgear, clothing, and facial wounds across every panel.'} Single-Prop Lock: FAIL IMMEDIATELY (< 50) if any character holds duplicate identical props (e.g. TWO umbrellas on Su Yan—one closed + one open—or duplicate flasks/slates).
3. textLegibility (0-100): Speech bubbles and caption boxes contain readable English or Chinese text with NO garbled gibberish, NO leaked prompt adjectives inside speech bubbles, NO literal word "SFX" beside sound glyphs, and NO clipped speech bubbles.
4. panelStructure (0-100): Clear sequential comic panels matching "${page.layout}" (${page.panels.length} panels) with high-tension kinetic fight flow (${page.fightFlowNote ?? 'vivid geometric weapon exchanges and attack/counterattack momentum rather than stiff talking poses'}).
5. zeroDrift (0-100): NO generic anime cel-shading, NO random neon cyberpunk wire clutter, NO glossy 3D plastic textures, NO duplicate clone figures in the same panel.
6. weaponPhysics (0-100): Gate 8 cybernetic weapon shape, ownership & force-vector check — must be a SINGLE standalone comic page (NEVER a two-page collage); ALL swords MUST look unmistakably futuristic/cybernetic/digital; gripped blades sit cleanly inside an attached 5-fingered hand below the guard (ZERO swords jutting from waists without a hand, ZERO forked double-headed blades on one hilt, exact count ${page.activeSwords.length} when deployed); blade silhouettes match the Seven Cybernetic Blades sheet.
7. styleCohesiveness (0-100): Gate 9 Look Cohesiveness check — FAIL IMMEDIATELY (< 50) if Han Jiu's hair turns white, silver, or gray in ANY panel instead of 100% SOLID JET-BLACK, or if there is bright flat cel-shading, fluorescent glow sticks, or golden angel halos.
8. environmentConsistency (0-100): Gate 10 Environment Persistence check — ALL panels match the attached Canonical Environment Sheet (${loc?.name ?? page.locationId}). FAIL IMMEDIATELY (< 50) if backgrounds turn into blank gray/white voids, or if an alley teleports to a bridge/plaza, or if the Tournament Arena switches to street stalls or wastelands.
9. frameAndAnatomy (0-100): Gate 11 + Gate 12 Fight Anatomy & Dark Frame check — FAIL IMMEDIATELY (< 50) if ANY humanoid character has three arms / 3+ arms / extra limbs / wrist-strapped double fan blades, if ANY sword points diagonally across a panel gutter into another panel, OR if outer comic borders are white/cream instead of dark (#0D0F14).
10. crowdCountConsistency (0-100): Gate 13 Crowd Count check — Crowd density MUST match "${crowdTier}" (${loc?.crowdRule ?? ''}) consistently across ALL panels. FAIL IMMEDIATELY (< 50) if one panel shows empty stands and an adjacent panel shows hundreds of spectators.
11. etherealSwordPresentation (0-100): Gate 14 Ethereal Sword Aura & Custody check — Manifestation mode="${page.manifestationMode ?? 'concealed'}". FAIL IMMEDIATELY (< 50) if present-day Han Jiu wears a phantom belt/hip scabbard, if Empty Mirror welds onto Han Jiu's wrist/forearm stump, or if swords vanish mid-clash without transition.
12. worldToolsConsistency (0-100): Gate 15 Unified Silk-Tech & Jade-Brass Hardware check — FAIL IMMEDIATELY (< 50) if the page mixes paper scrolls, paper currency bills, paper hardcover books, or loose stationery with digital slates/holograms. Everything must use unified Silk-Tech & Jade-Brass Optical Hardware (jade-brass optical slates, holograms, silk-membrane lanterns, oiled-silk umbrellas, silver/jade tokens).
13. combatantSeparation (0-100): Gate 16 Combatant Separation & Anti-Merge check — FAIL IMMEDIATELY (< 50) if Han Jiu's body merges into an enemy torso, if an opponent's gray buzz-cut or bald head is grafted onto Han Jiu's torso, if rival silhouettes clone twice around Han Jiu, OR if a bare-headed rival (Iron Buddha, Veteran) swaps into an enclosed mech helmet / Iron-Man visor.
14. facialLandmarkStability (0-100): Gate 17 Facial Landmark & Wound Side check — FAIL IMMEDIATELY (< 50) if Han Jiu's wide square stubbled jaw & thick horizontal scowling brows morph into an unrelated narrow chin or enemy face across panels, OR if facial cheek wounds jump between left cheek and right cheek across panels.
15. heavySwordErgonomics (0-100): Gate 18 Heavy Greatsword Geometry check — FAIL IMMEDIATELY (< 50) if Iron Funeral (or any greatsword) melts/welds together with an enemy saber into one continuous L/T metal blob, bends floppy around knees, stabs straight through an opponent's chestplate when meant to shatter stone/shoulder, or hides characters' faces.

Set passed = true ONLY if ALL 15 scores are >= 80. If false, provide concrete correctionDirectives targeting the exact defect for regeneration.`,
  });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: { parts },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          passed: { type: Type.BOOLEAN },
          scores: {
            type: Type.OBJECT,
            properties: {
              styleAlignment: { type: Type.INTEGER },
              characterFidelity: { type: Type.INTEGER },
              textLegibility: { type: Type.INTEGER },
              panelStructure: { type: Type.INTEGER },
              zeroDrift: { type: Type.INTEGER },
              weaponPhysics: { type: Type.INTEGER },
              styleCohesiveness: { type: Type.INTEGER },
              environmentConsistency: { type: Type.INTEGER },
              frameAndAnatomy: { type: Type.INTEGER },
              crowdCountConsistency: { type: Type.INTEGER },
              etherealSwordPresentation: { type: Type.INTEGER },
              worldToolsConsistency: { type: Type.INTEGER },
              combatantSeparation: { type: Type.INTEGER },
              facialLandmarkStability: { type: Type.INTEGER },
              heavySwordErgonomics: { type: Type.INTEGER },
            },
            required: [
              'styleAlignment',
              'characterFidelity',
              'textLegibility',
              'panelStructure',
              'zeroDrift',
              'weaponPhysics',
              'styleCohesiveness',
              'environmentConsistency',
              'frameAndAnatomy',
              'crowdCountConsistency',
              'etherealSwordPresentation',
              'worldToolsConsistency',
              'combatantSeparation',
              'facialLandmarkStability',
              'heavySwordErgonomics',
            ],
          },
          verdictSummary: { type: Type.STRING },
          correctionDirectives: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['passed', 'scores', 'verdictSummary', 'correctionDirectives'],
      },
    },
  });

  const parsed = JSON.parse(response.text ?? '{}') as VisionGateResult;
  return parsed;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  // Serve generated comic pages directly
  app.use('/generated-pages', express.static(GENERATED_DIR));
  // Story-owned raster pages stay isolated from the legacy Seven Blades assets.
  app.use('/story-assets', express.static(STORIES_DIR));

  // List reusable Markdown templates from /templates/
  app.get('/api/templates', (_req, res) => {
    try {
      const files = fs
        .readdirSync(TEMPLATES_DIR)
        .filter((f) => f.endsWith('.md'))
        .sort();
      const templates = files.map((filename) => ({
        filename,
        content: fs.readFileSync(path.join(TEMPLATES_DIR, filename), 'utf-8'),
      }));
      res.json({ templates });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load Markdown templates',
      });
    }
  });

  // Get live manifest & full deterministic series audit
  app.get('/api/produce/status', (_req, res) => {
    const manifest = readManifest();
    const audit = auditFullSeries(ALL_PAGES, manifest);
    res.json({
      manifest,
      audit,
      liveGenerationReady: mfluxAvailable() || Boolean(process.env.GEMINI_API_KEY),
      generationProviders: [
        ...(mfluxAvailable() ? ['mflux'] : []),
        ...(process.env.GEMINI_API_KEY ? ['gemini'] : []),
      ],
    });
  });

  app.get('/api/local/status', async (_req, res) => {
    const providers: Array<{ id: string; available: boolean; detail: string }> = [];
    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
      providers.push({
        id: 'ollama',
        available: response.ok,
        detail: response.ok ? `planner model: ${LOCAL_TEXT_MODEL}` : 'Ollama is not responding',
      });
    } catch {
      providers.push({ id: 'ollama', available: false, detail: 'Ollama is not running' });
    }
    providers.push({
      id: 'mflux',
      available: mfluxAvailable(),
      detail: mfluxAvailable()
        ? `local bitmap worker: ${path.basename(MFLUX_BIN)} · ${MFLUX_MODEL}`
        : `install MFLUX or set MFLUX_BIN (looked for ${MFLUX_BIN})`,
    });
    providers.push({
      id: 'ollama-vision',
      available: await localVisionModelAvailable(),
      detail: `local image gate: ${LOCAL_VISION_MODEL}`,
    });
    providers.push({
      id: 'comfyui',
      available: Boolean(process.env.COMFYUI_BASE_URL),
      detail: process.env.COMFYUI_BASE_URL
        ? `configured at ${process.env.COMFYUI_BASE_URL}`
        : 'set COMFYUI_BASE_URL after installing ComfyUI Desktop',
    });
    res.json({ hardware: 'Apple M2 · 16 GB unified memory', providers });
  });

  app.post('/api/local/story-breakdown', async (req, res) => {
    const story = typeof req.body?.story === 'string' ? req.body.story.trim() : '';
    if (!story) {
      res.status(400).json({ error: 'Send a story in the JSON body as { "story": "..." }.' });
      return;
    }
    try {
      const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          model: LOCAL_TEXT_MODEL,
          stream: false,
          format: 'json',
          messages: [
            {
              role: 'system',
              content: 'Break the supplied story into a production-ready manga plan. Return JSON with thesis, cast, locations, volumePlan, chapterBeats, pageSeeds, styleRules, continuityLocks, and negativeConstraints. Keep every invented detail grounded in the supplied story.',
            },
            { role: 'user', content: story },
          ],
        }),
      });
      if (!response.ok) {
        res.status(503).json({ error: `Local story planner returned HTTP ${response.status}.` });
        return;
      }
      const payload = (await response.json()) as { message?: { content?: string } };
      const content = payload.message?.content;
      if (!content) {
        res.status(502).json({ error: 'Local story planner returned no JSON content.' });
        return;
      }
      res.json({ model: LOCAL_TEXT_MODEL, plan: JSON.parse(content) });
    } catch (error) {
      res.status(503).json({
        error: error instanceof Error
          ? `Local story planner unavailable: ${error.message}`
          : 'Local story planner unavailable. Start Ollama and pull the configured model.',
      });
    }
  });

  // Export per-volume or full-series .cbr comic archive
  app.get('/api/export/cbr', (req, res) => {
    try {
      const volParam = String(req.query.volume ?? 'all').toLowerCase();
      const targetVol = volParam === 'all' ? null : Number.parseInt(volParam, 10);
      if (targetVol !== null && (Number.isNaN(targetVol) || targetVol < 1 || targetVol > 10)) {
        res.status(400).json({ error: 'Invalid volume parameter. Use 1-10 or all.' });
        return;
      }

      const selectedPages = targetVol
        ? ALL_PAGES.filter((p) => p.volumeNumber === targetVol)
        : ALL_PAGES;

      const manifest = readManifest();
      const entries: CbrArchiveEntry[] = [];
      const scriptSummaryLines: string[] = [];

      for (const page of selectedPages) {
        const candidateUrl =
          manifest[page.id]?.imageUrl?.split('?')[0] ?? page.referenceImage;
        if (!candidateUrl) {
          scriptSummaryLines.push(
            `Vol ${String(page.volumeNumber).padStart(2, '0')} P${String(page.pageNumber).padStart(2, '0')} (${page.title}) — Storyboard script`
          );
          continue;
        }

        const cleanRel = candidateUrl.replace(/^\//, '');
        const candidatePaths = candidateUrl.startsWith('/src/')
          ? [path.resolve(__dirname, cleanRel), path.resolve(__dirname, 'dist', cleanRel)]
          : [path.resolve(__dirname, 'public', cleanRel), path.resolve(__dirname, 'dist', cleanRel)];
        const resolvedPath = candidatePaths.find((p) => fs.existsSync(p));
        if (!resolvedPath) continue;

        const ext = path.extname(resolvedPath).toLowerCase() || '.jpg';
        const archiveFilename = `Vol${String(page.volumeNumber).padStart(2, '0')}_P${String(page.pageNumber).padStart(2, '0')}_${sanitizeSlug(page.title)}${ext}`;
        const bytes = fs.readFileSync(resolvedPath);
        entries.push({ filename: archiveFilename, data: new Uint8Array(bytes) });
      }

      const volMeta = targetVol
        ? VOLUME_METAS.find((v) => v.volumeNumber === targetVol)
        : null;
      const comicInfoXml = buildComicInfoXml({
        series: SERIES_META.title,
        title: volMeta
          ? `Volume ${String(volMeta.volumeNumber).padStart(2, '0')}: ${volMeta.title}`
          : `${SERIES_META.title} — Complete Edition`,
        volume: targetVol ?? undefined,
        pageCount: entries.length,
        summary: volMeta?.purpose ?? SERIES_META.centralThesis,
      });

      const allEntries: CbrArchiveEntry[] = [
        { filename: 'ComicInfo.xml', data: new TextEncoder().encode(comicInfoXml) },
        ...entries,
      ];

      if (scriptSummaryLines.length > 0) {
        allEntries.push({
          filename: 'Storyboard_Index.txt',
          data: new TextEncoder().encode(
            `${SERIES_META.title}\nUnillustrated Script Pages:\n${scriptSummaryLines.join('\n')}\n`
          ),
        });
      }

      const archiveBuffer = Buffer.from(buildComicArchiveBuffer(allEntries));
      const downloadFilename = targetVol
        ? `Seven_Blades_Vol${String(targetVol).padStart(2, '0')}.cbr`
        : 'Seven_Blades_Complete_Series.cbr';

      res.setHeader('Content-Type', 'application/vnd.comicbook+zip');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${downloadFilename}"`
      );
      res.setHeader('Content-Length', String(archiveBuffer.length));
      res.send(archiveBuffer);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to build CBR archive.',
      });
    }
  });

  // Generate a single comic page. MFLUX is the local, keyless default; Gemini remains optional.
  app.post('/api/produce/generate', async (req, res) => {
    try {
      const {
        pageId,
        model = 'gemini-3.1-flash-lite-image',
        maxRetries = 2,
      } = req.body as {
        pageId?: string;
        model?: 'gemini-3.1-flash-lite-image' | 'gemini-nano-banana-2.1';
        maxRetries?: number;
      };

      const pageIndex = ALL_PAGES.findIndex((p) => p.id === pageId);
      if (pageIndex === -1) {
        res.status(404).json({ error: `Page "${pageId}" not found.` });
        return;
      }

      const page = ALL_PAGES[pageIndex];
      const prevPage = pageIndex > 0 ? ALL_PAGES[pageIndex - 1] : undefined;

      // Step 1: Deterministic pre-generation gates (G1-G5)
      const preAudit = auditPage(page, prevPage);
      if (!preAudit.passed) {
        res.status(422).json({
          error: 'Pre-generation consistency gates failed.',
          audit: preAudit,
        });
        return;
      }

      const localPrompt = buildPagePrompt(page, [], prevPage);
      if (mfluxAvailable()) {
        try {
          const localImage = await generateViaMflux(
            page.id,
            page.aspectRatio,
            localPrompt
          );
          const filename = `${page.id}.png`;
          const diskPath = path.join(GENERATED_DIR, filename);
          let localVisionGate: VisionGateResult | null = null;
          try {
            localVisionGate = await runLocalVisionGate(localImage.data, page.id);
          } catch (error) {
            console.warn(
              `Local vision gate failed; keeping the bitmap with a reported skipped gate: ${
                error instanceof Error ? error.message : String(error)
              }`
            );
          }
          if (localVisionGate && !localVisionGate.passed) {
            res.status(422).json({
              error: `Local ${LOCAL_VISION_MODEL} vision gate rejected this MFLUX bitmap.`,
              pageId: page.id,
              provider: 'mflux',
              visionGate: localVisionGate,
            });
            return;
          }
          fs.writeFileSync(diskPath, Buffer.from(localImage.data, 'base64'));

          const record: GeneratedPageRecord = {
            pageId: page.id,
            imageUrl: `/generated-pages/${filename}?v=${Date.now()}`,
            createdAt: new Date().toISOString(),
            attempts: 1,
            provider: 'mflux',
            visionGate: localVisionGate,
          };
          const manifest = readManifest();
          manifest[page.id] = record;
          writeManifest(manifest);
          res.json({
            record,
            audit: auditFullSeries(ALL_PAGES, manifest),
            provider: 'mflux',
            gateNote: localVisionGate
              ? `Bitmap and deterministic gates passed; local ${LOCAL_VISION_MODEL} vision review completed without a remote key.`
              : 'Bitmap and deterministic pre-generation gates passed; local vision review was unavailable and no remote key was required.',
          });
          return;
        } catch (error) {
          console.warn(
            `MFLUX generation failed; checking optional Gemini fallback: ${
              error instanceof Error ? error.message : String(error)
            }`
          );
        }
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          error: 'Local MFLUX is unavailable and no optional Gemini key is configured. Install MFLUX or set MFLUX_BIN; the app never requires a key.',
        });
        return;
      }
      const primaryAnchor = loadInlineImage(
        page.activeSwords.length > 0 ? STYLE_ANCHOR_ACTION : STYLE_ANCHOR_WIDE
      );
      const secondaryAnchor = loadInlineImage(
        page.charactersPresent.includes('han_jiu')
          ? SHEET_HAN_JIU
          : STYLE_ANCHOR_DUEL
      );
      const weaponOrCastSheet = loadInlineImage(
        page.activeSwords.length > 0 || page.panels.some((p) => /sword|blade|saber/i.test(p.visualDirection))
          ? SHEET_SEVEN_SWORDS
          : SHEET_XIAO_BAI_CHALLENGERS
      );
      const envSheet = loadEnvironmentSheet(page.locationId);

      let attempts = 0;
      let corrections: string[] = [];
      let finalBase64 = '';
      let finalMime = 'image/png';
      let visionResult: VisionGateResult | null = null;

      const totalAllowedAttempts = Math.min(Math.max(1, maxRetries), 3);

      while (attempts < totalAllowedAttempts) {
        attempts++;
        const promptText = buildPagePrompt(page, corrections, prevPage);
        const parts: Array<
          { text: string } | { inlineData: { data: string; mimeType: string } }
        > = [];
        if (primaryAnchor) {
          parts.push({ inlineData: primaryAnchor });
        }
        if (secondaryAnchor) {
          parts.push({ inlineData: secondaryAnchor });
        }
        if (weaponOrCastSheet) {
          parts.push({ inlineData: weaponOrCastSheet });
        }
        if (envSheet) {
          parts.push({ inlineData: envSheet });
        }
        parts.push({ text: promptText });

        const imgConfig =
          model === 'gemini-nano-banana-2.1'
            ? { aspectRatio: page.aspectRatio, imageSize: '2K' }
            : { aspectRatio: page.aspectRatio };

        const response = await ai.models.generateContent({
          model,
          contents: { parts },
          config: {
            imageConfig: imgConfig,
          },
        });

        let foundData = '';
        let foundMime = 'image/png';
        for (const part of response.candidates?.[0]?.content?.parts ?? []) {
          if (part.inlineData?.data) {
            foundData = part.inlineData.data;
            foundMime = part.inlineData.mimeType ?? 'image/png';
            break;
          }
        }

        if (!foundData) {
          throw new Error(
            'Image generation model returned no image bytes for this request.'
          );
        }

        finalBase64 = foundData;
        finalMime = foundMime;

        // Step 2: Gate 6 Multimodal Vision Consistency Critic
        visionResult = await runVisionConsistencyGate(
          ai,
          finalBase64,
          finalMime,
          page.id
        );

        if (visionResult.passed) {
          break;
        }
        corrections = visionResult.correctionDirectives ?? [
          'Match the cross-hatched ink-wash aesthetic and crisp legible speech bubbles.',
        ];
      }

      // Persist image on disk with unique page filename
      const ext = finalMime.includes('jpeg')
        ? 'jpg'
        : finalMime.includes('webp')
        ? 'webp'
        : 'png';
      const filename = `${page.id}.${ext}`;
      const diskPath = path.join(GENERATED_DIR, filename);
      fs.writeFileSync(diskPath, Buffer.from(finalBase64, 'base64'));

      const record: GeneratedPageRecord = {
        pageId: page.id,
        imageUrl: `/generated-pages/${filename}?v=${Date.now()}`,
        createdAt: new Date().toISOString(),
        attempts,
        provider: 'gemini',
        visionGate: visionResult,
      };

      const manifest = readManifest();
      manifest[page.id] = record;
      writeManifest(manifest);

      const updatedAudit = auditFullSeries(ALL_PAGES, manifest);
      res.json({ record, audit: updatedAudit });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isQuotaLimit =
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('429');
      res.status(isQuotaLimit ? 429 : 500).json({
        error: isQuotaLimit
          ? 'Standard free image model rate limit reached; please wait a moment and try again.'
          : msg,
        raw: msg,
      });
    }
  });

  // Verify an existing reference or generated page image using Gate 6
  app.post('/api/produce/verify', async (req, res) => {
    try {
      const { pageId } = req.body as { pageId?: string };
      const page = ALL_PAGES.find((p) => p.id === pageId);
      if (!page) {
        res.status(404).json({ error: `Page "${pageId}" not found.` });
        return;
      }

      const manifest = readManifest();
      const candidateUrl =
        manifest[page.id]?.imageUrl?.split('?')[0] ?? page.referenceImage;

      if (!candidateUrl) {
        res.status(400).json({
          error: 'This page has no illustrated image yet. Generate page artwork first.',
        });
        return;
      }

      const resolvedPath = candidateUrl.startsWith('/src/')
        ? path.resolve(__dirname, candidateUrl.slice(1))
        : path.resolve(__dirname, 'public', candidateUrl.replace(/^\//, ''));

      const img = loadInlineImage(resolvedPath);
      if (!img) {
        res.status(404).json({ error: `Image file not found on disk: ${candidateUrl}` });
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          error: 'Live vision audit worker is idle in this environment; deterministic gates G1–G5 & G8–G18 remain active.',
        });
        return;
      }
      const visionGate = await runVisionConsistencyGate(
        ai,
        img.data,
        img.mimeType,
        page.id
      );

      if (manifest[page.id]) {
        manifest[page.id].visionGate = visionGate;
        writeManifest(manifest);
      }

      res.json({ pageId: page.id, visionGate });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Vision verification failed',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
