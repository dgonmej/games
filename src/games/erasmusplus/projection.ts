/*
 * The map projection: Lambert azimuthal equal-area, the one the European Union uses for its maps. The map
 * (europe.json) comes from scripts/europe.mjs with this same formula, so the cities land in place.
 */
export interface Point {
  x: number;
  y: number;
}

const RADIUS = 6371;
const RAD = Math.PI / 180;
const CENTER = { lat: 52, lon: 10 };

/** What is visible, in kilometers: from the Canaries to northern Norway */
export const FRAME = { left: -2750, top: -2080, width: 3750, height: 4750 };

/** From latitude and longitude to kilometers from the map's corner */
export function project(lat: number, lon: number): Point {
  const [p, p0, d] = [lat * RAD, CENTER.lat * RAD, (lon - CENTER.lon) * RAD];
  const k = Math.sqrt(2 / (1 + Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(d)));
  return {
    x: RADIUS * k * Math.cos(p) * Math.sin(d) - FRAME.left,
    y: -RADIUS * k * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(d)) - FRAME.top,
  };
}
