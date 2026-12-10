/*
 * Las reglas de Clasifica, sin nada de pantalla: los temas, los niveles y la partida. Cada tema tiene sus grupos
 * (en themes/), y en cada partida salen cuatro al azar con unas cuantas cosas de cada uno.
 */
import type { Lang } from '../../lib/i18n.ts';
import { THEMES } from './themes/index.ts';

export type Names = Record<Lang, string>;

export interface Item {
  /** Único en su tema */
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
  /** Si los nombres se ven siempre, también en difícil: cuando sin ellos no se podría saber qué es */
  alwaysNames?: boolean;
}

export { THEMES };
export type ThemeId = (typeof THEMES)[number]['id'];
export const themeOf = (id: string) => THEMES.find((t) => t.id === id);

export type Level = 'easy' | 'medium' | 'hard';

/** Cosas de cada grupo, y si se ven sus nombres */
export const LEVELS: Record<Level, { each: number; names: boolean }> = {
  easy: { each: 2, names: true },
  medium: { each: 3, names: true },
  hard: { each: 4, names: false },
};

/** Grupos de cada partida, y cosas a la vista */
export const GROUPS = 4;
export const HAND = 4;
/** Segundos que suma cada fallo */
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
  /** Los grupos de la partida, en el orden de las casillas */
  groups: string[];
  /** Las cosas de la partida, mezcladas: las mismas de cada grupo */
  deck: string[];
}

/** Cuatro grupos al azar del tema y, de cada uno, las cosas que pide el nivel */
export function createRound(theme: Theme, level: Level, random = Math.random): Round {
  const groups = shuffle(theme.groups, random).slice(0, GROUPS);
  const deck = shuffle(groups.flatMap((g) => shuffle(g.items, random).slice(0, LEVELS[level].each).map((i) => i.id)), random);
  return { groups: groups.map((g) => g.id), deck };
}
