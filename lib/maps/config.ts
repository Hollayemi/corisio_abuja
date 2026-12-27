/**
 * Browser key for Google Maps. Restrict it in Google Cloud to your website's address and
 * to "Maps JavaScript API" and "Places API (New)". Routes use a separate server key.
 */
export const MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
export const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";

/**
 * Which map the site shows. Set NEXT_PUBLIC_MAP_PROVIDER=osm (and redeploy) to go back to
 * OpenStreetMap, for example when the Google budget runs out. OpenStreetMap is also used
 * when there is no Google key.
 */
export const USE_GOOGLE_MAPS = !!MAPS_KEY && process.env.NEXT_PUBLIC_MAP_PROVIDER?.toLowerCase() !== "osm";

export type Destination = { lat?: number | null; lng?: number | null; address?: string | null };

/** OpenStreetMap's own directions page. */
export function osmDirectionsUrl(to: Destination) {
  if (to.lat != null && to.lng != null) return `https://www.openstreetmap.org/directions?to=${to.lat}%2C${to.lng}`;
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(to.address ?? "")}`;
}

/** Opens turn-by-turn directions in Google Maps. A plain link, so it costs nothing. */
export function googleDirectionsUrl(to: Destination) {
  const where = to.lat != null && to.lng != null ? `${to.lat},${to.lng}` : (to.address ?? "");
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(where)}`;
}
