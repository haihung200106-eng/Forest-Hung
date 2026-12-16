import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { inferFoodNames, parseOsmElement } from "./osm";
import { FOODS } from "@/data/catalog";

describe("parseOsmElement (BR-010, BR-012)", () => {
  it("parses a node with address", () => {
    const r = parseOsmElement({
      type: "node",
      id: 1,
      lat: 21.03,
      lon: 105.85,
      tags: { name: "Phở Gia Truyền", amenity: "restaurant", "addr:housenumber": "49", "addr:street": "Bát Đàn" },
    });
    assert.equal(r?.name, "Phở Gia Truyền");
    assert.equal(r?.address, "49 Bát Đàn");
    assert.equal(r?.lat, 21.03);
    assert.equal(r?.lng, 105.85);
    assert.equal(r?.status, "active");
  });
  it("uses the center of ways", () => {
    const r = parseOsmElement({ type: "way", id: 2, center: { lat: 21.02, lon: 105.84 }, tags: { name: "X", amenity: "cafe" } });
    assert.equal(r?.lat, 21.02);
  });
  it("skips places without a name or coordinates (never invent them)", () => {
    assert.equal(parseOsmElement({ type: "node", id: 3, lat: 21, lon: 105, tags: { amenity: "cafe" } }), null);
    assert.equal(parseOsmElement({ type: "way", id: 4, tags: { name: "No coords" } }), null);
  });
});

describe("inferFoodNames (BR-062)", () => {
  const infer = (name: string, cuisine: string | null = null, amenity: string | null = "restaurant") =>
    inferFoodNames({ name, cuisine, amenity }, FOODS);

  it("matches dish names in restaurant names", () => {
    assert.ok(infer("Phở Thìn").includes("Phở bò"));
    assert.ok(infer("Bún Chả Đắc Kim").includes("Bún chả"));
  });
  it("respects exclusions", () => {
    assert.ok(infer("Phở cuốn Hưng Bền").includes("Phở cuốn"));
    assert.ok(!infer("Phở cuốn Hưng Bền").includes("Phở bò"));
  });
  it("does not match phố (street) as phở", () => {
    assert.deepEqual(infer("Nhà hàng Phố Cổ"), []);
  });
  it("uses cuisine and amenity tags", () => {
    assert.ok(infer("Luigi's", "pizza").includes("Pizza"));
    assert.ok(infer("Highlands", null, "cafe").includes("Cà phê"));
  });
});
