import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  finalizePicks,
  keywordIntent,
  mergeMatch,
  parseDistanceKm,
  rankCandidates,
  sanitizeIntent,
  type Catalog,
  type Candidate,
  type Intent,
} from "./agent-core";
import type { Match, RestaurantResult } from "./queries";

const catalog: Catalog = {
  foods: [
    { slug: "pho-bo", name: "Phở bò", categorySlug: "noodles-soups" },
    { slug: "pho-ga", name: "Phở gà", categorySlug: "noodles-soups" },
    { slug: "bun-cha", name: "Bún chả", categorySlug: "noodles-soups" },
  ],
  categories: ["noodles-soups", "drinks"],
  placeTypes: ["restaurant", "cafe", "bar"],
};

const intent = (over: Partial<Intent> = {}): Intent => ({
  foods: [],
  categories: [],
  placeTypes: [],
  keywords: [],
  maxDistanceKm: null,
  summary: "",
  offTopic: false,
  reply: "",
  ...over,
});

const place = (id: number, over: Partial<RestaurantResult> = {}): RestaurantResult => ({
  id,
  name: `Place ${id}`,
  address: null,
  lat: 21.03,
  lng: 105.85,
  amenity: "restaurant",
  cuisine: null,
  openingHours: null,
  distanceKm: 1,
  match: null,
  score: 0,
  reasons: [],
  ...over,
});

const match = (status: Match["status"], foods: string[]): Match => ({ status, label: "", foods, price: null });

describe("sanitizeIntent", () => {
  it("drops slugs that are not in the catalog and clamps distance", () => {
    const i = sanitizeIntent(
      { foods: ["pho-bo", "made-up"], categories: ["drinks", "x"], placeTypes: ["cafe", "spa"], maxDistanceKm: 50, keywords: ["Chay", "a"] },
      catalog,
      10,
    );
    assert.deepEqual(i.foods, ["pho-bo"]);
    assert.deepEqual(i.categories, ["drinks"]);
    assert.deepEqual(i.placeTypes, ["cafe"]);
    assert.equal(i.maxDistanceKm, 10);
    assert.deepEqual(i.keywords, ["chay"]);
  });
  it("survives a null or malformed model reply", () => {
    const i = sanitizeIntent(null, catalog, 10);
    assert.deepEqual(i.foods, []);
    assert.equal(i.maxDistanceKm, null);
    assert.equal(sanitizeIntent({ foods: "pho-bo", maxDistanceKm: -1 }, catalog, 10).foods.length, 0);
  });
});

describe("keywordIntent (fallback without AI)", () => {
  it("finds dishes with or without accents, and distance", () => {
    const i = keywordIntent("muon an pho bo trong vong 500m", catalog, 10);
    assert.deepEqual(i.foods, ["pho-bo"]);
    assert.equal(i.maxDistanceKm, 0.5);
  });
  it("does not match a dish from a partial word", () => {
    assert.deepEqual(keywordIntent("phố cổ", catalog, 10).foods, []);
  });
  it("respects accents when the user typed them", () => {
    const withChao: Catalog = { ...catalog, foods: [...catalog.foods, { slug: "chao", name: "Cháo", categorySlug: "rice" }] };
    assert.deepEqual(keywordIntent("xin chào", withChao, 10).foods, []);
    assert.deepEqual(keywordIntent("muốn ăn cháo", withChao, 10).foods, ["chao"]);
    assert.deepEqual(keywordIntent("Phở Bò nhé", catalog, 10).foods, ["pho-bo"]);
  });
  it("recognises a café request", () => {
    assert.deepEqual(keywordIntent("quán cà phê yên tĩnh", catalog, 10).placeTypes, ["cafe"]);
  });
});

describe("parseDistanceKm", () => {
  it("parses km and m", () => {
    assert.equal(parseDistanceKm("trong 2 km"), 2);
    assert.equal(parseDistanceKm("1,5km"), 1.5);
    assert.equal(parseDistanceKm("300 m"), 0.3);
    assert.equal(parseDistanceKm("5 món"), null);
    assert.equal(parseDistanceKm("không có số"), null);
  });
});

describe("mergeMatch", () => {
  it("keeps the strongest status and all dish names", () => {
    const m = mergeMatch(match("unverified", ["Phở bò"]), match("verified", ["Phở gà"]))!;
    assert.equal(m.status, "verified");
    assert.deepEqual(m.foods.sort(), ["Phở bò", "Phở gà"]);
  });
});

describe("rankCandidates", () => {
  it("keeps only matching places when the wish is specific, verified first", () => {
    const pool = [place(1, { distanceKm: 0.1 }), place(2, { distanceKm: 2 }), place(3, { distanceKm: 1 })];
    const matches = new Map([
      [2, match("verified", ["Phở bò"])],
      [3, match("unverified", ["Phở bò"])],
    ]);
    const out = rankCandidates(pool, matches, intent({ foods: ["pho-bo"] }), 3);
    assert.deepEqual(out.map((c) => c.id), [2, 3]);
  });
  it("matches keywords in names and cuisine", () => {
    const pool = [place(1, { name: "Cơm Chay An Lạc" }), place(2, { cuisine: "vegetarian;vietnamese" }), place(3)];
    const out = rankCandidates(pool, new Map(), intent({ keywords: ["chay", "vegetarian"] }), 3);
    assert.deepEqual(out.map((c) => c.id).sort(), [1, 2]);
  });
  it("returns the nearest places when nothing specific is asked", () => {
    const pool = [place(1, { distanceKm: 2 }), place(2, { distanceKm: 0.2 })];
    assert.deepEqual(rankCandidates(pool, new Map(), intent(), 3).map((c) => c.id), [2, 1]);
  });
});

describe("finalizePicks", () => {
  const cands = [1, 2, 3, 4, 5, 6].map((id) => ({ ...place(id), relevance: 0, keywordHits: [] }) as Candidate);
  it("ignores ids the model invented and duplicates, then fills to 5", () => {
    const picks = finalizePicks(cands, [{ id: 3, reason: "ok" }, { id: 99, reason: "fake" }, { id: 3 }, { id: "x" }]);
    assert.deepEqual(picks.map((p) => p.id), [3, 1, 2, 4, 5]);
    assert.equal(picks[0].reason, "ok");
  });
  it("handles a missing picks array", () => {
    assert.equal(finalizePicks(cands, undefined).length, 5);
  });
});
