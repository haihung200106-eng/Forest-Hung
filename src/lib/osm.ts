// Converts OpenStreetMap elements into restaurant records (BR-010, BR-011)
// and infers unverified restaurant-food links (BR-062).

import { containsPhrase } from "./text";
import { isValidLatLng } from "./geo";
import type { SeedFood } from "@/data/catalog";

export type OsmElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

export type ParsedRestaurant = {
  osmType: string;
  osmId: number;
  name: string;
  address: string | null;
  lat: number;
  lng: number;
  amenity: string | null;
  cuisine: string | null;
  openingHours: string | null;
  phone: string | null;
  website: string | null;
  status: "active" | "temporarily_closed" | "permanently_closed";
};

/** Returns null for places without a name or valid coordinates (never invent them). */
export function parseOsmElement(el: OsmElement): ParsedRestaurant | null {
  const tags = el.tags ?? {};
  const name = (tags.name ?? tags["name:vi"] ?? tags["name:en"] ?? "").trim();
  if (!name) return null;
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (!isValidLatLng({ lat, lng })) return null;

  const street = tags["addr:street"];
  const house = tags["addr:housenumber"];
  const address = tags["addr:full"] ?? (street ? [house, street].filter(Boolean).join(" ") : null);

  let status: ParsedRestaurant["status"] = "active";
  if (tags["disused:amenity"] || tags["abandoned:amenity"] || tags["was:amenity"]) status = "permanently_closed";
  else if (tags["opening_hours"] === "closed" || tags["closed"] === "yes") status = "temporarily_closed";

  return {
    osmType: el.type,
    osmId: el.id,
    name,
    address: address || null,
    lat: lat as number,
    lng: lng as number,
    amenity: tags.amenity ?? null,
    cuisine: tags.cuisine ?? null,
    openingHours: tags.opening_hours ?? null,
    phone: tags.phone ?? tags["contact:phone"] ?? null,
    website: tags.website ?? tags["contact:website"] ?? null,
    status,
  };
}

/**
 * Foods a restaurant may serve, inferred from its OSM name, cuisine and
 * amenity tags. These are guesses: always store them as UNVERIFIED.
 */
export function inferFoodNames(r: Pick<ParsedRestaurant, "name" | "cuisine" | "amenity">, foods: SeedFood[]): string[] {
  const cuisines = (r.cuisine ?? "")
    .split(/[;,]/)
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);
  const matched: string[] = [];
  for (const f of foods) {
    const m = f.match;
    if (!m) continue;
    if (m.exclude?.some((x) => containsPhrase(r.name, x))) continue;
    const byName = m.keywords?.some((k) => containsPhrase(r.name, k)) ?? false;
    const byCuisine = m.cuisines?.some((c) => cuisines.includes(c)) ?? false;
    const byAmenity = !!r.amenity && (m.amenities?.includes(r.amenity) ?? false);
    if (byName || byCuisine || byAmenity) matched.push(f.name);
  }
  return matched;
}
