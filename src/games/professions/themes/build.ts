/* To write the themes without repeating the shape of each group and each item */
import type { Group, Item } from '../rules.ts';

export const item = (id: string, es: string, en: string, art: string): Item => ({ id, name: { es, en }, art });
export const group = (id: string, es: string, en: string, art: string, items: Item[]): Group => ({ id, name: { es, en }, art, items });
