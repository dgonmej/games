/* The poster of each film in films.ts, by its id. They are our own drawings: scripts/posters.mjs */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/films/*.jpg', { eager: true });

export const posterOf = (id: string) => files[`../assets/films/${id}.jpg`].default;
