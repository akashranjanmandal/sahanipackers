/** Free map services for the showcase: Photon (search) and the OSRM demo server (routes). Both fall back to local data. */
import { CITIES, roadKm } from "@/lib/cities";

export type Place = { label: string; sub: string; lat: number; lon: number };
export type Route = { km: number; coords: [number, number][]; real: boolean };

const IN_BBOX = "68.1,6.5,97.4,35.7";
type PhotonFeature = { geometry: { coordinates: [number, number] }; properties: Record<string, string | undefined> };

const toPlace = (f: PhotonFeature): Place => {
  const p = f.properties, [lon, lat] = f.geometry.coordinates;
  const label = p.name || [p.housenumber, p.street].filter(Boolean).join(" ") || p.city || "Pinned location";
  const sub = [p.district !== label ? p.district : "", p.city !== label ? p.city : "", p.state].filter(Boolean).join(", ");
  return { label, sub, lat, lon };
};

export const localCities = (q: string): Place[] => {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return CITIES.filter((c) => c.name.toLowerCase().startsWith(s) || c.areas.some((a) => a.toLowerCase().startsWith(s)))
    .slice(0, 4)
    .map((c) => ({ label: c.name, sub: c.state, lat: c.lat, lon: c.lon }));
};

export async function search(q: string, signal: AbortSignal): Promise<Place[]> {
  const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lang=en&bbox=${IN_BBOX}`, { signal });
  if (!r.ok) throw new Error("search");
  const j = await r.json();
  return (j.features as PhotonFeature[]).map(toPlace);
}

export async function reverse(lat: number, lon: number): Promise<Place> {
  try {
    const r = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}&lang=en`);
    const f = (await r.json()).features?.[0];
    if (f) return { ...toPlace(f), lat, lon };
  } catch {}
  return { label: "Pinned location", sub: `${lat.toFixed(4)}, ${lon.toFixed(4)}`, lat, lon };
}

export async function route(a: Place, b: Place, signal: AbortSignal): Promise<Route> {
  try {
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=simplified&geometries=geojson`, { signal });
    const j = await r.json();
    const rt = j.routes?.[0];
    if (rt) return { km: Math.max(1, Math.round(rt.distance / 1000)), coords: rt.geometry.coordinates.map(([x, y]: [number, number]) => [y, x]), real: true };
  } catch (e) { if ((e as Error).name === "AbortError") throw e; }
  return { km: roadKm(a, b), coords: [[a.lat, a.lon], [b.lat, b.lon]], real: false };
}

/** Point a fraction t (0 to 1) of the way along a polyline. */
export function along(coords: [number, number][], t: number): [number, number] {
  if (coords.length < 2) return coords[0];
  const seg = coords.slice(1).map((c, i) => Math.hypot(c[0] - coords[i][0], c[1] - coords[i][1]));
  let d = seg.reduce((s, x) => s + x, 0) * t;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) { const f = seg[i] ? d / seg[i] : 0; return [coords[i][0] + (coords[i + 1][0] - coords[i][0]) * f, coords[i][1] + (coords[i + 1][1] - coords[i][1]) * f]; }
    d -= seg[i];
  }
  return coords[coords.length - 1];
}
