import { CITIES } from "./taxonomy";

export type GeoPoint = { lat: number; lng: number; label: string };

/** Turn a UK postcode, postcode district or town name into coordinates using postcodes.io (free, OGL data). */
export async function geocodeUk(input: string): Promise<GeoPoint | null> {
  const q = input.trim();
  if (!q) return null;

  const city = CITIES.find((c) => c.name.toLowerCase() === q.toLowerCase() || c.slug === q.toLowerCase());
  if (city) return { lat: city.lat, lng: city.lng, label: city.name };

  const compact = q.replace(/\s+/g, "").toUpperCase();
  const opts = { next: { revalidate: 60 * 60 * 24 * 30 } } as const;
  try {
    if (/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(compact)) {
      const r = await fetch(`https://api.postcodes.io/postcodes/${compact}`, opts);
      if (r.ok) {
        const { result } = await r.json();
        return { lat: result.latitude, lng: result.longitude, label: result.postcode };
      }
    }
    if (/^[A-Z]{1,2}\d[A-Z\d]?$/.test(compact)) {
      const r = await fetch(`https://api.postcodes.io/outcodes/${compact}`, opts);
      if (r.ok) {
        const { result } = await r.json();
        return { lat: result.latitude, lng: result.longitude, label: result.outcode };
      }
    }
    const r = await fetch(`https://api.postcodes.io/places?q=${encodeURIComponent(q)}&limit=1`, opts);
    if (r.ok) {
      const { result } = await r.json();
      if (result?.[0]) return { lat: result[0].latitude, lng: result[0].longitude, label: result[0].name_1 };
    }
  } catch {
    // network failure: fall through
  }
  return null;
}

export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 3958.8;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/**
 * Exact distance in miles over the ground (Vincenty's formula on the WGS84 earth shape), matching the distances the
 * database search uses to within a metre. milesBetween() treats the earth as a ball and can be 0.5% out, enough for a
 * town's headline count to disagree with the list under it.
 */
export function exactMiles(p: { lat: number; lng: number }, q: { lat: number; lng: number }): number {
  const a = 6378137, f = 1 / 298.257223563, b = a * (1 - f), rad = Math.PI / 180;
  const L = (q.lng - p.lng) * rad;
  const U1 = Math.atan((1 - f) * Math.tan(p.lat * rad)), U2 = Math.atan((1 - f) * Math.tan(q.lat * rad));
  const sinU1 = Math.sin(U1), cosU1 = Math.cos(U1), sinU2 = Math.sin(U2), cosU2 = Math.cos(U2);
  let lambda = L;
  for (let i = 0; i < 100; i++) {
    const sinL = Math.sin(lambda), cosL = Math.cos(lambda);
    const sinS = Math.hypot(cosU2 * sinL, cosU1 * sinU2 - sinU1 * cosU2 * cosL);
    if (sinS === 0) return 0;
    const cosS = sinU1 * sinU2 + cosU1 * cosU2 * cosL;
    const sigma = Math.atan2(sinS, cosS);
    const sinA = (cosU1 * cosU2 * sinL) / sinS;
    const cos2A = 1 - sinA * sinA;
    const cosM = cos2A ? cosS - (2 * sinU1 * sinU2) / cos2A : 0;
    const C = (f / 16) * cos2A * (4 + f * (4 - 3 * cos2A));
    const next = L + (1 - C) * f * sinA * (sigma + C * sinS * (cosM + C * cosS * (2 * cosM * cosM - 1)));
    const settled = Math.abs(next - lambda) < 1e-12;
    lambda = next;
    if (!settled) continue;
    const u2 = (cos2A * (a * a - b * b)) / (b * b);
    const A = 1 + (u2 / 16384) * (4096 + u2 * (-768 + u2 * (320 - 175 * u2)));
    const B = (u2 / 1024) * (256 + u2 * (-128 + u2 * (74 - 47 * u2)));
    const dS = B * sinS * (cosM + (B / 4) * (cosS * (2 * cosM * cosM - 1) - (B / 6) * cosM * (4 * sinS * sinS - 3) * (4 * cosM * cosM - 3)));
    return (b * A * (sigma - dS)) / 1609.344;
  }
  return milesBetween(p, q); // only for points on opposite sides of the world
}
