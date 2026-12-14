type LonLat = readonly [lon: number, lat: number];
export type Point = [x: number, y: number];

const WORLD_SCALE = 480 / 155;

/** Europe to Japan in a 480x480 box, Mercator. */
export function projectWorld([lon, lat]: LonLat): Point {
  const y = (Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) * 180) / Math.PI;
  return [(lon + 5) * WORLD_SCALE, 400 - y * WORLD_SCALE];
}

/** A curved line between two points, bent by a share of their distance. */
export function arc([x1, y1]: Point, [x2, y2]: Point, bend: number): string {
  const cx = (x1 + x2) / 2 + (y2 - y1) * bend;
  const cy = (y1 + y2) / 2 - (x2 - x1) * bend;
  const r = (n: number) => Math.round(n * 10) / 10;
  return `M${r(x1)} ${r(y1)}Q${r(cx)} ${r(cy)} ${r(x2)} ${r(y2)}`;
}
