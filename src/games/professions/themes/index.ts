/* Clasifica's themes, in the order they are offered */
import { animals } from './animals.ts';
import { canarias } from './canarias.ts';
import { food } from './food.ts';
import { instruments } from './instruments.ts';
import { professions } from './professions.ts';
import { recycling } from './recycling.ts';
import { sports } from './sports.ts';

export const THEMES = [professions, animals, food, sports, instruments, recycling, canarias] as const;
