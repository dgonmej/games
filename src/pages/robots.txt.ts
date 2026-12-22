// robots.txt with the sitemap
import { site } from '../lib/i18n.ts';

export function GET() {
  const sitemap = new URL('sitemap.xml', site.url).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
