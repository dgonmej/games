/*
 * La proyección del mapa: azimutal equivalente de Lambert, la que usa la Unión Europea para sus mapas. El mapa
 * (europe.json) sale de scripts/europe.mjs con esta misma cuenta, así las ciudades caen en su sitio.
 */
export interface Point {
  x: number;
  y: number;
}

const RADIUS = 6371;
const RAD = Math.PI / 180;
const CENTER = { lat: 52, lon: 10 };

/** Lo que se ve, en kilómetros: de las Canarias al norte de Noruega */
export const FRAME = { left: -2750, top: -2080, width: 3750, height: 4750 };

/** De latitud y longitud a kilómetros desde la esquina del mapa */
export function project(lat: number, lon: number): Point {
  const [p, p0, d] = [lat * RAD, CENTER.lat * RAD, (lon - CENTER.lon) * RAD];
  const k = Math.sqrt(2 / (1 + Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(d)));
  return {
    x: RADIUS * k * Math.cos(p) * Math.sin(d) - FRAME.left,
    y: -RADIUS * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(d)) - FRAME.top,
  };
}
