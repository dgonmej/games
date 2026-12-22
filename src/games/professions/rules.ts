/*
 * Clasifica's rules, with nothing about the screen: the themes, the levels and the game. Each theme has its groups
 * (in themes/), and each game picks four at random with a few items from each.
 */
import type { Lang } from '../../lib/i18n.ts';
import { THEMES } from './themes/index.ts';

export type Names = Record<Lang, string>;

export interface Item {
  /** Unique within its theme */
  id: string;
  name: Names;
  art: string;
}

export interface Group {
  id: string;
  name: Names;
  art: string;
  items: Item[];
}

export interface Theme {
  id: string;
  name: Names;
  groups: Group[];
  /** Whether the names are always shown, on hard too: when without them there would be no way to tell what it is */
  alwaysNames?: boolean;
}

export { THEMES };
export type ThemeId = (typeof THEMES)[number]['id'];
export const themeOf = (id: string) => THEMES.find((t) => t.id === id);

export type Level = 'easy' | 'medium' | 'hard';

/** Items per group, and whether their names are shown */
export const LEVELS: Record<Level, { each: number; names: boolean }> = {
  easy: { each: 2, names: true },
  medium: { each: 3, names: true },
  hard: { each: 4, names: false },
};

/** Groups per game, and items in view */
export const GROUPS = 4;
export const HAND = 4;
/** Seconds each mistake adds */
export const PENALTY = 5;

export const showNames = (theme: Theme, level: Level) => theme.alwaysNames === true || LEVELS[level].names;

export const itemOf = (theme: Theme, id: string) => theme.groups.flatMap((g) => g.items).find((i) => i.id === id);
export const groupOfItem = (theme: Theme, id: string) => theme.groups.find((g) => g.items.some((i) => i.id === id));
export const groupOf = (theme: Theme, id: string) => theme.groups.find((g) => g.id === id);

function shuffle<T>(list: T[], random: () => number) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export interface Round {
  /** The game's groups, in the order of the slots */
  groups: string[];
  /** The game's items, shuffled: the same number from each group */
  deck: string[];
}

/** Four random groups from the theme and, from each, the items the level asks for */
export function createRound(theme: Theme, level: Level, random = Math.random): Round {
  const groups = shuffle(theme.groups, random).slice(0, GROUPS);
  const deck = shuffle(groups.flatMap((g) => shuffle(g.items, random).slice(0, LEVELS[level].each).map((i) => i.id)), random);
  return { groups: groups.map((g) => g.id), deck };
}
