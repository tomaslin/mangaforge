import type { ComicPage } from '../../types/comic';
import { VOL_01_PAGES } from './vol01';
import { VOL_02_PAGES } from './vol02';
import { VOL_03_PAGES } from './vol03';
import { VOL_04_PAGES } from './vol04';
import { VOL_05_PAGES } from './vol05';
import { VOL_06_PAGES } from './vol06';
import { VOL_07_PAGES } from './vol07';
import { VOL_08_PAGES } from './vol08';
import { VOL_09_PAGES } from './vol09';
import { VOL_10_PAGES } from './vol10';

export const ALL_VOLUMES: ComicPage[][] = [
  VOL_01_PAGES,
  VOL_02_PAGES,
  VOL_03_PAGES,
  VOL_04_PAGES,
  VOL_05_PAGES,
  VOL_06_PAGES,
  VOL_07_PAGES,
  VOL_08_PAGES,
  VOL_09_PAGES,
  VOL_10_PAGES,
];

export const ALL_PAGES: ComicPage[] = ALL_VOLUMES.flat();
