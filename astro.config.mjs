import { defineConfig } from 'astro/config';

// Static site for games.dgonmej.com
export default defineConfig({
  site: 'https://games.dgonmej.com',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
