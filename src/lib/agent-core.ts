// Food-finding chat agent: pure logic shared by the server and the UI.
// No database or network access here, so it can be unit tested.
//
// Flow (see agent.ts): the model turns the chat into an Intent, the database
// returns real places, rankCandidates() keeps the relevant ones, the model
// picks the top 5 from those candidates only, and finalizePicks() discards any
// pick that is not a real candidate. The model never invents places.

import { containsPhrase, normalizeSearch } from "./text";
import { distanceScore } from "./score";
import type { LinkStatus } from "./verification";
import type { Match, RestaurantResult } from "./queries";

export const AGENT_TOP_N = 5;
export const AGENT_CANDIDATES = 25;
export const MAX_MESSAGE_CHARS = 500;
export const MAX_HISTORY_TURNS = 10;

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type Intent = {
  foods: string[]; // food slugs
  categories: string[]; // category slugs
  placeTypes: string[]; // OSM amenity values
  keywords: string[]; // normalized words matched against place names and cuisine tags
  maxDistanceKm: number | null;
  summary: string;
  offTopic: boolean;
  reply: string; // only used when offTopic
};

export type CatalogFood = { slug: string; name: string; categorySlug: string };
export type Catalog = { foods: CatalogFood[]; categories: string[]; placeTypes: string[] };

export type AgentPlace = {
  rank: number;
  id: number;
  name: string;
  address: string | null;
  lat: number;
  lng: number;
  amenity: string | null;
  cuisine: string | null;
  openingHours: string | null;
  distanceKm: number;
  match: Match | null;
  reason: string;
};

export type AgentResponse = {
  reply: string;
  places: AgentPlace[];
  notice: string | null;
  usedAi: boolean;
};

export const PLACE_TYPES_VI: Record<string, string> = {
  restaurant: "Nhà hàng",
  fast_food: "Đồ ăn nhanh",
  cafe: "Quán cà phê",
  food_court: "Khu ẩm thực",
  ice_cream: "Quán kem",
  bar: "Bar",
  pub: "Pub",
};

/** Vietnamese wording for a restaurant-food link. Never claims a dish is served unless verified (BR-016). */
export function matchLabelVi(status: LinkStatus): string | null {
  switch (status) {
    case "verified":
      return "Đã xác minh có món này";
    case "unverified":
      return "Có thể có món này, chưa được xác nhận";
    case "expired":
      return "Có thể có món này, thông tin xác nhận đã cũ";
    case "rejected":
      return null;
  }
}

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").map((x) => x.trim()) : [];

const unique = <T,>(xs: T[]) => [...new Set(xs)];

/** Validate a model-produced intent against the real catalog. Unknown slugs are dropped. */
export function sanitizeIntent(raw: Record<string, unknown> | null, catalog: Catalog, maxKm: number): Intent {
  const r = raw ?? {};
  const foodSlugs = new Set(catalog.foods.map((f) => f.slug));
  const categories = new Set(catalog.categories);
  const types = new Set(catalog.placeTypes);
  const km = typeof r.maxDistanceKm === "number" && Number.isFinite(r.maxDistanceKm) && r.maxDistanceKm > 0
    ? Math.min(r.maxDistanceKm, maxKm)
    : null;
  return {
    foods: unique(strings(r.foods).filter((s) => foodSlugs.has(s))).slice(0, 6),
    categories: unique(strings(r.categories).filter((s) => categories.has(s))).slice(0, 3),
    placeTypes: unique(strings(r.placeTypes).filter((s) => types.has(s))).slice(0, 4),
    keywords: unique(strings(r.keywords).map(normalizeSearch).filter((k) => k.length >= 2 && k.length <= 40)).slice(0, 6),
    maxDistanceKm: km,
    summary: typeof r.summary === "string" ? r.summary.trim().slice(0, 200) : "",
    offTopic: r.offTopic === true,
    reply: typeof r.reply === "string" ? r.reply.trim().slice(0, 500) : "",
  };
}

const TYPE_WORDS: [RegExp, string][] = [
  [/\b(ca phe|cafe|coffee)\b/, "cafe"],
  [/\b(do an nhanh|fast food)\b/, "fast_food"],
  [/\b(nha hang|restaurant)\b/, "restaurant"],
  [/\b(bar|quan bar)\b/, "bar"],
  [/\b(pub)\b/, "pub"],
  [/\b(kem|ice cream|gelato)\b/, "ice_cream"],
];

/** Parse "1km", "500 m", "2,5 km" into kilometres. */
export function parseDistanceKm(text: string): number | null {
  const m = text.toLowerCase().match(/(\d+(?:[.,]\d+)?)\s*(km|kilomet|cây số|m|met|mét)(?![a-zà-ỹ])/u);
  if (!m) return null;
  const n = Number(m[1].replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) return null;
  return /^(km|kilomet|cây số)$/.test(m[2]) ? n : n / 1000;
}

/** Fallback intent without the model: match dish names and simple words in the latest message. */
export function keywordIntent(text: string, catalog: Catalog, maxKm: number): Intent {
  const norm = ` ${normalizeSearch(text)} `;
  // Text typed with Vietnamese accents is matched with accents, so "xin chào" does not
  // find "Cháo". Text typed without accents ("pho bo") is matched without them.
  const typedWithAccents = /[^\x00-\x7F]/.test(text);
  const foods = catalog.foods
    .filter((f) => (typedWithAccents ? containsPhrase(text, f.name) : norm.includes(` ${normalizeSearch(f.name)} `)))
    .sort((a, b) => b.name.length - a.name.length)
    .map((f) => f.slug);
  const placeTypes = TYPE_WORDS.filter(([re]) => re.test(norm)).map(([, t]) => t);
  const km = parseDistanceKm(text);
  return {
    foods: unique(foods).slice(0, 6),
    categories: [],
    placeTypes: unique(placeTypes).filter((t) => catalog.placeTypes.includes(t)),
    keywords: [],
    maxDistanceKm: km ? Math.min(km, maxKm) : null,
    summary: text.trim().slice(0, 200),
    offTopic: false,
    reply: "",
  };
}

export function hasCriteria(i: Intent): boolean {
  return i.foods.length + i.categories.length + i.placeTypes.length + i.keywords.length > 0;
}

const STATUS_RANK: Record<LinkStatus, number> = { verified: 0, expired: 1, unverified: 2, rejected: 3 };

/** Combine dish matches for one place found through several dishes or categories. */
export function mergeMatch(a: Match | null, b: Match | null): Match | null {
  if (!a) return b;
  if (!b) return a;
  const best = STATUS_RANK[a.status] <= STATUS_RANK[b.status] ? a : b;
  return { ...best, foods: unique([...a.foods, ...b.foods]), price: best.price ?? a.price ?? b.price };
}

export type Candidate = RestaurantResult & { relevance: number; keywordHits: string[] };

/**
 * Score places against the intent. When the request names anything specific,
 * only places that match it are kept; otherwise the nearest places are returned.
 */
export function rankCandidates(
  pool: RestaurantResult[],
  matches: Map<number, Match>,
  intent: Intent,
  radiusKm: number,
  limit: number = AGENT_CANDIDATES,
): Candidate[] {
  const specific = hasCriteria(intent);
  const scored: Candidate[] = pool.map((r) => {
    const match = matches.get(r.id) ?? null;
    const haystack = ` ${normalizeSearch(`${r.name} ${(r.cuisine ?? "").replace(/[_;]/g, " ")}`)} `;
    const keywordHits = intent.keywords.filter((k) => haystack.includes(` ${k} `) || haystack.includes(` ${k}`));
    let relevance = 0;
    if (match) relevance += (match.status === "verified" ? 60 : 35) + Math.min(10, (match.foods.length - 1) * 5);
    if (keywordHits.length) relevance += Math.min(35, 25 + (keywordHits.length - 1) * 10);
    if (intent.placeTypes.length) relevance += r.amenity && intent.placeTypes.includes(r.amenity) ? 20 : -15;
    relevance += distanceScore(r.distanceKm, radiusKm) * 0.3;
    return { ...r, match, relevance: Math.round(relevance * 10) / 10, keywordHits };
  });

  const relevant = specific
    ? scored.filter(
        (c) => c.match || c.keywordHits.length > 0 || (intent.placeTypes.length > 0 && !!c.amenity && intent.placeTypes.includes(c.amenity)),
      )
    : scored;
  return relevant.sort((a, b) => b.relevance - a.relevance || a.distanceKm - b.distanceKm).slice(0, limit);
}

export type Pick = { id: number; reason: string };

/** Keep only real, unique candidate ids from the model, then fill up to n from the ranked list. */
export function finalizePicks(candidates: Candidate[], rawPicks: unknown, n: number = AGENT_TOP_N): Pick[] {
  const ids = new Set(candidates.map((c) => c.id));
  const out: Pick[] = [];
  const seen = new Set<number>();
  if (Array.isArray(rawPicks)) {
    for (const p of rawPicks) {
      if (out.length >= n) break;
      const id = Number((p as { id?: unknown })?.id);
      if (!Number.isInteger(id) || !ids.has(id) || seen.has(id)) continue;
      const reason = (p as { reason?: unknown }).reason;
      out.push({ id, reason: typeof reason === "string" ? reason.trim().slice(0, 300) : "" });
      seen.add(id);
    }
  }
  for (const c of candidates) {
    if (out.length >= n) break;
    if (!seen.has(c.id)) {
      out.push({ id: c.id, reason: "" });
      seen.add(c.id);
    }
  }
  return out;
}

/** A factual one-line reason built only from data, used when the model gives none. */
export function factualReason(c: Candidate): string {
  const parts: string[] = [];
  if (c.match) {
    const label = matchLabelVi(c.match.status);
    parts.push(`${c.match.foods.join(", ")}: ${label ?? ""}`.trim());
  }
  if (c.keywordHits.length) parts.push(`Tên hoặc loại quán khớp với "${c.keywordHits.join(", ")}"`);
  if (c.amenity && PLACE_TYPES_VI[c.amenity]) parts.push(PLACE_TYPES_VI[c.amenity]);
  return parts.join(". ") || "Gần vị trí của bạn";
}
