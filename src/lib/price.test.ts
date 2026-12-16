import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formatPrice, isPriceStale } from "./price";

describe("formatPrice", () => {
  it("formats VND without decimals", () => {
    assert.match(formatPrice(50000, "VND"), /50\.000/);
  });
});

describe("isPriceStale (BR-023)", () => {
  const now = new Date("2026-12-17T00:00:00Z");
  it("flags missing and old prices", () => {
    assert.equal(isPriceStale(null, now), true);
    assert.equal(isPriceStale("2026-01-01T00:00:00Z", now, 90), true);
  });
  it("accepts fresh prices", () => {
    assert.equal(isPriceStale("2026-12-01T00:00:00Z", now, 90), false);
  });
});
