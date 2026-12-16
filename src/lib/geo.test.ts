import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { boundingBox, distanceKm, formatDistance, isValidLatLng } from "./geo";

describe("distanceKm (BR-003)", () => {
  it("is zero for the same point", () => {
    assert.equal(distanceKm({ lat: 21.0287, lng: 105.8524 }, { lat: 21.0287, lng: 105.8524 }), 0);
  });
  it("matches a known distance (Hoàn Kiếm Lake to Opera House, about 0.75 km)", () => {
    const d = distanceKm({ lat: 21.0287, lng: 105.8524 }, { lat: 21.0242, lng: 105.8577 });
    assert.ok(d > 0.6 && d < 0.85, `got ${d}`);
  });
});

describe("isValidLatLng", () => {
  it("rejects missing, out-of-range and 0,0 coordinates", () => {
    assert.equal(isValidLatLng(null), false);
    assert.equal(isValidLatLng({ lat: NaN, lng: 1 }), false);
    assert.equal(isValidLatLng({ lat: 91, lng: 0 }), false);
    assert.equal(isValidLatLng({ lat: 0, lng: 0 }), false);
    assert.equal(isValidLatLng({ lat: 21, lng: 105 }), true);
  });
});

describe("formatDistance", () => {
  it("uses meters below 1 km and km above", () => {
    assert.equal(formatDistance(0.347), "350 m");
    assert.equal(formatDistance(0.001), "10 m");
    assert.equal(formatDistance(1.234), "1.2 km");
    assert.equal(formatDistance(12.6), "13 km");
  });
});

describe("boundingBox", () => {
  it("contains points on the circle edge", () => {
    const c = { lat: 21.0287, lng: 105.8524 };
    const b = boundingBox(c, 1);
    const east = { lat: c.lat, lng: c.lng + 0.0095 }; // ~0.99 km east
    assert.ok(distanceKm(c, east) < 1);
    assert.ok(east.lng <= b.maxLng);
    assert.ok(c.lat + 1 / 111.32 <= b.maxLat + 1e-9);
  });
});
