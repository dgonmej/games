/* Las reglas de Profesiones, sin nada de pantalla: qué material es de cada profesión, los niveles y la baraja. */
import type { ProfessionId, ToolId } from './art.ts';

export const TOOLS: Record<ProfessionId, ToolId[]> = {
  carpenter: ['nails', 'wood', 'hammer', 'tape'],
  cook: ['pot', 'cutlery', 'hat', 'pan'],
  fisherman: ['hook', 'rod', 'reel', 'bait'],
  programmer: ['search', 'laptop', 'mouse', 'keyboard'],
};

export const PROFESSIONS = Object.keys(TOOLS) as ProfessionId[];

export type Level = 'easy' | 'medium' | 'hard';

/** Materiales de cada profesión, y si se ven sus nombres */
export const LEVELS: Record<Level, { each: number; names: boolean }> = {
  easy: { each: 2, names: true },
  medium: { each: 3, names: true },
  hard: { each: 4, names: false },
};

/** Materiales a la vista */
export const HAND = 4;
/** Segundos que suma cada fallo */
export const PENALTY = 5;

export const ownerOf = (tool: ToolId) => PROFESSIONS.find((p) => TOOLS[p].includes(tool))!;

function shuffle<T>(list: T[], random: () => number) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Los materiales de la partida, mezclados: los mismos de cada profesión */
export function createDeck(level: Level, random = Math.random): ToolId[] {
  return shuffle(PROFESSIONS.flatMap((p) => shuffle(TOOLS[p], random).slice(0, LEVELS[level].each)), random);
}
