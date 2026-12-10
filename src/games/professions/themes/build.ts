/* Para escribir los temas sin repetir la forma de cada grupo y cada cosa */
import type { Group, Item } from '../rules.ts';

export const item = (id: string, es: string, en: string, art: string): Item => ({ id, name: { es, en }, art });
export const group = (id: string, es: string, en: string, art: string, items: Item[]): Group => ({ id, name: { es, en }, art, items });
