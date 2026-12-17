// Downloads food places in the launch area from OpenStreetMap (Overpass API)
// and saves a snapshot to data/osm-hoan-kiem.json.
//
// Usage: npm run fetch:osm
//
// The public Overpass servers are often busy, so the area is split into tiles
// and each tile is retried with exponential backoff. The app reads only the
// saved snapshot; it never calls Overpass at runtime.
//
// Data © OpenStreetMap contributors, available under the ODbL.

import { writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "data", "osm-hoan-kiem.json");

// Hoàn Kiếm district, Hà Nội (south, west, north, east)
const BBOX = { s: 21.012, w: 105.838, n: 21.04, e: 105.866 };
const TILES = 3; // 3 x 3 tiles
const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];
const USER_AGENT = "FoodNearby-MVP/0.1 (OSM snapshot import)";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchTile(s, w, n, e) {
  const query = `[out:json][timeout:60];nwr["amenity"~"^(restaurant|fast_food|cafe|food_court|ice_cream|bar|pub)$"](${s},${w},${n},${e});out center tags;`;
  let wait = 4000;
  for (let attempt = 0; attempt < 8; attempt++) {
    const url = ENDPOINTS[attempt % ENDPOINTS.length];
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": USER_AGENT },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(90_000),
      });
      const text = await res.text();
      if (!res.ok || !text.trimStart().startsWith("{")) throw new Error(`HTTP ${res.status}`);
      const json = JSON.parse(text);
      if (json.remark && /error/i.test(json.remark)) throw new Error(json.remark);
      return json.elements ?? [];
    } catch (err) {
      console.warn(`  tile failed (${url.split("/")[2]}, attempt ${attempt + 1}): ${err.message}; retrying in ${wait / 1000}s`);
      await sleep(wait);
      wait = Math.min(wait * 2, 60_000);
    }
  }
  throw new Error("Tile failed after all retries");
}

const byKey = new Map();
const dLat = (BBOX.n - BBOX.s) / TILES;
const dLng = (BBOX.e - BBOX.w) / TILES;
for (let i = 0; i < TILES; i++) {
  for (let j = 0; j < TILES; j++) {
    const s = +(BBOX.s + i * dLat).toFixed(5);
    const w = +(BBOX.w + j * dLng).toFixed(5);
    const n = +(s + dLat).toFixed(5);
    const e = +(w + dLng).toFixed(5);
    console.log(`Tile ${i * TILES + j + 1}/${TILES * TILES}: ${s},${w},${n},${e}`);
    const elements = await fetchTile(s, w, n, e);
    for (const el of elements) byKey.set(`${el.type}/${el.id}`, el);
    console.log(`  ${elements.length} elements (total unique ${byKey.size})`);
    await sleep(1500); // be polite to the public server
  }
}

await mkdir(dirname(OUT), { recursive: true });
await writeFile(
  OUT,
  JSON.stringify(
    {
      source: "OpenStreetMap via Overpass API",
      attribution: "© OpenStreetMap contributors (ODbL)",
      fetched_at: new Date().toISOString(),
      bbox: BBOX,
      elements: [...byKey.values()],
    },
    null,
    0,
  ),
);
console.log(`Saved ${byKey.size} places to ${OUT}`);
