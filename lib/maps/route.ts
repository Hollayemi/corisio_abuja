export type Point = { lat: number; lng: number };

/** When a moving traveller gets a new route. Each one is a paid Google call. */
export const REROUTE = {
  /** How far off the line counts as having left the route */
  offRouteMetres: 250,
  /** Never ask more often than this */
  minGapMs: 60_000,
  /** And never more than this many times in one trip */
  max: 5,
};

/** Google's encoded polyline format. */
export function decodePolyline(encoded: string): Point[] {
  const points: Point[] = [];
  let i = 0;
  let lat = 0;
  let lng = 0;
  const next = () => {
    let result = 0;
    let shift = 0;
    let byte: number;
    do {
      byte = encoded.charCodeAt(i++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (i < encoded.length) {
    lat += next();
    lng += next();
    points.push({ lat: lat / 1e5, lng: lng / 1e5 });
  }
  return points;
}

/** Shortest distance from a point to the route line, in metres. Accurate enough for city trips. */
export function metresFromPath(p: Point, path: Point[]) {
  const mPerLat = 111_320;
  const mPerLng = mPerLat * Math.cos((p.lat * Math.PI) / 180);
  const xy = (q: Point) => [(q.lng - p.lng) * mPerLng, (q.lat - p.lat) * mPerLat] as const;
  let best = Infinity;
  for (let i = 0; i < path.length; i++) {
    const [ax, ay] = xy(path[i]);
    const [bx, by] = xy(path[Math.min(i + 1, path.length - 1)]);
    const dx = bx - ax;
    const dy = by - ay;
    const length = dx * dx + dy * dy;
    const t = length ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / length)) : 0;
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}

export function shouldReroute(at: Point, path: Point[], lastAskedAt: number, reroutes: number, now: number) {
  return (
    path.length > 0 &&
    reroutes < REROUTE.max &&
    now - lastAskedAt >= REROUTE.minGapMs &&
    metresFromPath(at, path) > REROUTE.offRouteMetres
  );
}
