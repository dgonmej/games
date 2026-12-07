/* El cartel de cada película de films.ts, por su id */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/films/*.jpg', { eager: true });

export const posterOf = (id: string) => files[`../assets/films/${id}.jpg`].default;
