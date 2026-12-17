import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { effectiveStatus, isPubliclyVisible, publicLabel } from "./verification";

const now = new Date("2026-12-17T00:00:00Z");

describe("effectiveStatus (BR-017)", () => {
  it("keeps recent verification", () => {
    assert.equal(effectiveStatus("verified", "2026-12-01T00:00:00Z", now, 90), "verified");
  });
  it("expires old verification", () => {
    assert.equal(effectiveStatus("verified", "2026-08-01T00:00:00Z", now, 90), "expired");
  });
  it("treats verified without a check date as expired", () => {
    assert.equal(effectiveStatus("verified", null, now, 90), "expired");
  });
  it("leaves other statuses alone", () => {
    assert.equal(effectiveStatus("unverified", null, now), "unverified");
    assert.equal(effectiveStatus("rejected", "2020-01-01", now), "rejected");
  });
});

describe("public wording (BR-016)", () => {
  it("never claims an unverified link serves the dish", () => {
    assert.match(publicLabel("unverified") ?? "", /may serve/i);
    assert.doesNotMatch(publicLabel("unverified") ?? "", /^serves/i);
    assert.match(publicLabel("expired") ?? "", /may serve/i);
  });
  it("hides rejected links", () => {
    assert.equal(publicLabel("rejected"), null);
    assert.equal(isPubliclyVisible("rejected"), false);
    assert.equal(isPubliclyVisible("unverified"), true);
  });
});
