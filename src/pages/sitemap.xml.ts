// Sitemap: the home page and each project's page and its new version, each page with its other language
import { homePath, site, type Alternates } from '../lib/i18n.ts';
import { projectPaths, projects } from '../lib/projects.ts';

const abs = (path: string) => new URL(path, site.url).href;

function urls(page: Alternates) {
  const versions = Object.entries(page);
  const links = versions.map(([lang, path]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${abs(path)}"/>`).join('');
  return versions.map(([, path]) => `  <url><loc>${abs(path)}</loc>${links}</url>\n`).join('');
}

export function GET() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[homePath, ...projects.flatMap((p) => [projectPaths(p), ...(p.path ? [p.path] : [])])].map(urls).join('')}</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
