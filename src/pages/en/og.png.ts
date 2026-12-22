// Preview image shown when the link is shared (1200 × 630), generated at build time
import { ogPng } from '../../lib/og.ts';

export async function GET() {
  return new Response(new Uint8Array(await ogPng('en')), { headers: { 'Content-Type': 'image/png' } });
}
