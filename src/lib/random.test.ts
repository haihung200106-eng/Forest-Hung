import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pickRandom, pushRecent } from "./random";

const pool = [{ id: 1 }, { id: 2 }, { id: 3 }];

describe("pickRandom (BR-031 to BR-034)", () => {
  it("returns null for an empty pool, never an item outside it", () => {
    assert.equal(pickRandom([], [1]), null);
  });
  it("avoids recent items when others exist", () => {
    for (let i = 0; i < 50; i++) assert.equal(pickRandom(pool, [1, 2])?.id, 3);
  });
  it("falls back to the whole pool when everything is recent", () => {
    assert.ok([1, 2, 3].includes(pickRandom(pool, [1, 2, 3])!.id));
  });
  it("uses the random source uniformly", () => {
    assert.equal(pickRandom(pool, [], () => 0)?.id, 1);
    assert.equal(pickRandom(pool, [], () => 0.999)?.id, 3);
  });
});

describe("pushRecent", () => {
  it("keeps the newest ids without duplicates", () => {
    assert.deepEqual(pushRecent([1, 2, 3], 2, 3), [1, 3, 2]);
    assert.deepEqual(pushRecent([1, 2, 3], 4, 3), [2, 3, 4]);
  });
});
