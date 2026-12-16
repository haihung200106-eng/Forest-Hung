import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { activeFactors, distanceScore, recommendationScore, NEUTRAL_SCORE } from "./score";

const close = (a: number, b: number, eps = 0.1) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

describe("activeFactors (BR-026)", () => {
  it("drops factors unknown for every result", () => {
    assert.deepEqual(activeFactors([{ distance: 80 }, { distance: 20, searchContext: 100 }]), ["distance", "searchContext"]);
  });
});

describe("recommendationScore (BR-025, BR-026)", () => {
  it("redistributes weight when only distance is known", () => {
    assert.equal(recommendationScore({ distance: 80 }, ["distance"]), 80);
  });
  it("weights distance 35 vs search context 10", () => {
    close(recommendationScore({ distance: 100, searchContext: 0 }, ["distance", "searchContext"]), (100 * 35) / 45);
  });
  it("gives a missing factor a neutral score, never the maximum", () => {
    const s = recommendationScore({ distance: 100 }, ["distance", "searchContext"]);
    close(s, (100 * 35 + NEUTRAL_SCORE * 10) / 45);
    assert.ok(s < 100);
  });
  it("clamps scores to 0-100", () => {
    assert.equal(recommendationScore({ distance: 150 }, ["distance"]), 100);
  });
});

describe("distanceScore", () => {
  it("is 100 at the center and 0 at the radius", () => {
    assert.equal(distanceScore(0, 3), 100);
    assert.equal(distanceScore(3, 3), 0);
    assert.equal(distanceScore(1.5, 3), 50);
  });
});
