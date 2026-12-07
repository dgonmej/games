// Imagen de la vista previa al compartir el enlace (1200 × 630), generada al compilar
import { ogPng } from '../../lib/og.ts';

export async function GET() {
  return new Response(new Uint8Array(await ogPng('en')), { headers: { 'Content-Type': 'image/png' } });
}
