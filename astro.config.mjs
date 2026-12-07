import { defineConfig } from 'astro/config';

// Web estática de games.dgonmej.com
export default defineConfig({
  site: 'https://games.dgonmej.com',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
