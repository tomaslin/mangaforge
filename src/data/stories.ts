import { ALL_PAGES } from './volumes/index';
import { SERIES_META } from './bible';
import { VOL_01_PAGES as ASHEN_01 } from '../../stories/ashen-throne/volumes/vol01';
import { VOL_02_PAGES as ASHEN_02 } from '../../stories/ashen-throne/volumes/vol02';
import { VOL_03_PAGES as ASHEN_03 } from '../../stories/ashen-throne/volumes/vol03';
import { VOL_04_PAGES as ASHEN_04 } from '../../stories/ashen-throne/volumes/vol04';
import { VOL_05_PAGES as ASHEN_05 } from '../../stories/ashen-throne/volumes/vol05';
import { VOL_06_PAGES as ASHEN_06 } from '../../stories/ashen-throne/volumes/vol06';
import { VOL_07_PAGES as ASHEN_07 } from '../../stories/ashen-throne/volumes/vol07';
import { VOL_08_PAGES as ASHEN_08 } from '../../stories/ashen-throne/volumes/vol08';
import { VOL_09_PAGES as ASHEN_09 } from '../../stories/ashen-throne/volumes/vol09';
import { VOL_01_PAGES as MENAGERIE_01 } from '../../stories/little-menagerie/volumes/vol01';
import { VOL_02_PAGES as MENAGERIE_02 } from '../../stories/little-menagerie/volumes/vol02';
import { VOL_03_PAGES as MENAGERIE_03 } from '../../stories/little-menagerie/volumes/vol03';
import { VOL_04_PAGES as MENAGERIE_04 } from '../../stories/little-menagerie/volumes/vol04';
import { VOL_05_PAGES as MENAGERIE_05 } from '../../stories/little-menagerie/volumes/vol05';
import { VOL_01_PAGES as RED_01 } from '../../stories/last-red-lantern/volumes/vol01';
import { VOL_02_PAGES as RED_02 } from '../../stories/last-red-lantern/volumes/vol02';
import { VOL_03_PAGES as RED_03 } from '../../stories/last-red-lantern/volumes/vol03';
import { VOL_04_PAGES as RED_04 } from '../../stories/last-red-lantern/volumes/vol04';
import { VOL_05_PAGES as RED_05 } from '../../stories/last-red-lantern/volumes/vol05';
import { VOL_01_PAGES as THOUSAND_01 } from '../../stories/thousand-dead-sword/volumes/vol01';
import { VOL_02_PAGES as THOUSAND_02 } from '../../stories/thousand-dead-sword/volumes/vol02';
import { VOL_03_PAGES as THOUSAND_03 } from '../../stories/thousand-dead-sword/volumes/vol03';
import { VOL_04_PAGES as THOUSAND_04 } from '../../stories/thousand-dead-sword/volumes/vol04';
import { VOL_05_PAGES as THOUSAND_05 } from '../../stories/thousand-dead-sword/volumes/vol05';
import { VOL_01_PAGES as VILLAGE_01 } from '../../stories/village-no-second-death/volumes/vol01';
import { VOL_02_PAGES as VILLAGE_02 } from '../../stories/village-no-second-death/volumes/vol02';
import { VOL_03_PAGES as VILLAGE_03 } from '../../stories/village-no-second-death/volumes/vol03';
import { VOL_04_PAGES as VILLAGE_04 } from '../../stories/village-no-second-death/volumes/vol04';
import { VOL_05_PAGES as VILLAGE_05 } from '../../stories/village-no-second-death/volumes/vol05';
import { VOL_01_PAGES as MONSTER_01 } from '../../stories/last-monster-makers/volumes/vol01';
import { VOL_02_PAGES as MONSTER_02 } from '../../stories/last-monster-makers/volumes/vol02';
import { VOL_03_PAGES as MONSTER_03 } from '../../stories/last-monster-makers/volumes/vol03';
import { VOL_04_PAGES as MONSTER_04 } from '../../stories/last-monster-makers/volumes/vol04';
import { VOL_05_PAGES as MONSTER_05 } from '../../stories/last-monster-makers/volumes/vol05';
import { VOL_01_PAGES as LIBRARY_01 } from '../../stories/library-borrowed-lives/volumes/vol01';
import { VOL_02_PAGES as LIBRARY_02 } from '../../stories/library-borrowed-lives/volumes/vol02';
import { VOL_03_PAGES as LIBRARY_03 } from '../../stories/library-borrowed-lives/volumes/vol03';
import { VOL_04_PAGES as LIBRARY_04 } from '../../stories/library-borrowed-lives/volumes/vol04';
import { VOL_05_PAGES as LIBRARY_05 } from '../../stories/library-borrowed-lives/volumes/vol05';
import { VOL_01_PAGES as YESTERDAY_01 } from '../../stories/la-mujer-que-vendia-ayer/volumes/vol01';

export interface StoryPanelLike {
  panelNumber: number;
  shotType: string;
  visualDirection: string;
  narration?: string;
  dialogue?: Array<{ speaker: string; line: string }>;
  sfx?: string;
}

export interface StoryPageLike {
  id: string;
  volumeNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  pageNumber: number;
  title: string;
  summary: string;
  layout: string;
  aspectRatio: '3:4' | '16:9';
  referenceImage?: string;
  panels: StoryPanelLike[];
}

export interface StoryDefinition {
  id: string;
  title: string;
  nativeTitle: string;
  description: string;
  tone: string;
  palette: string;
  pages: StoryPageLike[];
}

type RawPage = Pick<StoryPageLike, 'chapterNumber' | 'chapterTitle' | 'pageNumber' | 'title' | 'summary' | 'layout' | 'panels'> & {
  id?: string;
  volumeNumber?: number;
  aspectRatio?: string;
  referenceImage?: string;
};

function normalizeImagePath(referenceImage: string | undefined): string | undefined {
  if (!referenceImage) return undefined;
  if (referenceImage.startsWith('/stories/')) {
    return `/story-assets/${referenceImage.slice('/stories/'.length)}`;
  }
  if (referenceImage.startsWith('/')) return referenceImage;
  if (referenceImage.startsWith('stories/')) {
    return `/story-assets/${referenceImage.slice('stories/'.length)}`;
  }
  return referenceImage;
}

function normalizePages(storyId: string, pages: readonly RawPage[]): StoryPageLike[] {
  return pages.map((page) => ({
    id: page.id ?? `${storyId}-vol${String(page.volumeNumber).padStart(2, '0')}-p${String(page.pageNumber).padStart(2, '0')}`,
    volumeNumber: page.volumeNumber ?? 1,
    chapterNumber: page.chapterNumber,
    chapterTitle: page.chapterTitle,
    pageNumber: page.pageNumber,
    title: page.title,
    summary: page.summary,
    layout: page.layout,
    aspectRatio: page.aspectRatio === '16:9' ? '16:9' : '3:4',
    referenceImage: normalizeImagePath(page.referenceImage),
    panels: page.panels,
  }));
}

const storyPages = (storyId: string, volumes: readonly (readonly (RawPage | undefined)[])[]) =>
  volumes.flatMap((volume, index) =>
    normalizePages(
      storyId,
      volume
        .filter((page): page is RawPage => Boolean(page))
        .map((page) => ({ ...page, volumeNumber: page.volumeNumber ?? index + 1 }))
    )
  );

export const STORY_DEFINITIONS: StoryDefinition[] = [
  {
    id: 'seven-blades',
    title: SERIES_META.title,
    nativeTitle: '醉天七刃',
    description: SERIES_META.centralThesis,
    tone: 'Silkpunk wuxia noir · dark comedy · tragic action',
    palette: 'Rain-slate indigo, lantern amber, cyan spirit-circuit, crimson ink',
    // Keep the complete ComicPage shape for the production reader. Reducing
    // these pages to StoryPageLike drops fields used by ComicPageCard such as
    // activeSwords, locationId, and charactersPresent.
    pages: ALL_PAGES,
  },
  {
    id: 'ashen-throne',
    title: 'The Ashen Throne',
    nativeTitle: '灰烬王座',
    description: 'Immortal criminals, dead moons, and a kingdom that mistakes ownership for power.',
    tone: 'Desert science-fantasy · brutal survival · cosmic martial revenge',
    palette: 'Ochre, rust, bone-white, black, faded jade, oxidized copper',
    pages: storyPages('ashen-throne', [ASHEN_01, ASHEN_02, ASHEN_03, ASHEN_04, ASHEN_05, ASHEN_06, ASHEN_07, ASHEN_08, ASHEN_09]),
  },
  {
    id: 'little-menagerie',
    title: 'The Little Menagerie',
    nativeTitle: '百鬼匣',
    description: 'A gentle tradesman makes little mechanical creatures until grief turns his craft into a weapon.',
    tone: 'Intimate mountain fable · grief · handmade monsters',
    palette: 'Tea-brown, ink-black, paper-cream, brass, faded jade, vermilion',
    pages: storyPages('little-menagerie', [MENAGERIE_01, MENAGERIE_02, MENAGERIE_03, MENAGERIE_04, MENAGERIE_05]),
  },
  {
    id: 'last-red-lantern',
    title: 'The Brothel at the End of the World',
    nativeTitle: '末世红灯',
    description: 'The last lit house beside the last reservoir becomes a refuge, government, and battlefield.',
    tone: 'Desert noir · siege drama · ensemble tragedy',
    palette: 'Sand-ochre, bone, black lacquer, tarnished brass, faded teal, lantern crimson',
    pages: storyPages('last-red-lantern', [RED_01, RED_02, RED_03, RED_04, RED_05]),
  },
  {
    id: 'thousand-dead-sword',
    title: 'The Thousand-Dead Sword',
    nativeTitle: '千死剑',
    description: 'A junior archivist carries one sword forged from a thousand dying reflexes—and wins by naming the dead.',
    tone: 'Archive wuxia · haunted weapon · anti-chosen-one',
    palette: 'Cold iron-grey, ink-black, bone-white, rusted-blood red',
    pages: storyPages('thousand-dead-sword', [THOUSAND_01, THOUSAND_02, THOUSAND_03, THOUSAND_04, THOUSAND_05]),
  },
  {
    id: 'village-no-second-death',
    title: 'The Village Where Nobody Is Allowed to Die Twice',
    nativeTitle: '不许死两次的村子',
    description: 'A village turns its dead into household guardians until the unmarked dead begin to remember.',
    tone: 'Folk horror · village mystery · ritual grief',
    palette: 'Clay, moss, paper-cream, lacquer black, faded copper',
    pages: storyPages('village-no-second-death', [VILLAGE_01, VILLAGE_02, VILLAGE_03, VILLAGE_04, VILLAGE_05]),
  },
  {
    id: 'last-monster-makers',
    title: 'The Last Monster Makers',
    nativeTitle: 'Los Últimos Creadores de Monstruos',
    description: 'A dying monster-making guild builds a creature that refuses to fight, die, or belong to anyone.',
    tone: 'Mesoamerican silkpunk · craft drama · monster fable',
    palette: 'Obsidian, limestone bone, jade, aquifer teal, cochineal crimson',
    pages: storyPages('last-monster-makers', [MONSTER_01, MONSTER_02, MONSTER_03, MONSTER_04, MONSTER_05]),
  },
  {
    id: 'library-borrowed-lives',
    title: 'The Library of Borrowed Lives',
    nativeTitle: 'La Biblioteca de las Vidas Prestadas',
    description: 'In a Buenos Aires mansion, a library lends human lives instead of books—and one borrower never returned.',
    tone: 'Magical realism · paperwork comedy · memory mystery',
    palette: 'Ink-black, paper-cream, sepia, banker-lamp green, brass, tango red',
    pages: storyPages('library-borrowed-lives', [LIBRARY_01, LIBRARY_02, LIBRARY_03, LIBRARY_04, LIBRARY_05]),
  },
  {
    id: 'la-mujer-que-vendia-ayer',
    title: 'La mujer que vendía ayer',
    nativeTitle: 'La mujer que vendía ayer',
    description: 'En Qhapaq-9, Amaru vende ayeres reales hasta descubrir que alguien compró todos los días en que ella fue feliz.',
    tone: 'Ciencia ficción temporal · misterio íntimo · futurismo neoandino',
    palette: 'Obsidiana, turquesa eléctrico, magenta solar, cobre caliente, dorado andino',
    pages: storyPages('la-mujer-que-vendia-ayer', [YESTERDAY_01]),
  },
];

export const STORY_MAP = Object.fromEntries(
  STORY_DEFINITIONS.map((story) => [story.id, story])
) as Record<string, StoryDefinition>;

