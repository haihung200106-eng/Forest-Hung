import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { containsPhrase, normalizeSearch, slugify } from "./text";

describe("normalizeSearch (BR-008)", () => {
  it("removes Vietnamese diacritics and lowercases", () => {
    assert.equal(normalizeSearch("Phở Bò"), "pho bo");
    assert.equal(normalizeSearch("Bún bò Huế"), "bun bo hue");
    assert.equal(normalizeSearch("Đồng Xuân"), "dong xuan");
    assert.equal(normalizeSearch("  Cà   phê trứng! "), "ca phe trung");
  });
  it("handles decomposed (NFD) input", () => {
    assert.equal(normalizeSearch("Phở".normalize("NFD")), "pho");
  });
  it("strips LIKE wildcards", () => {
    assert.equal(normalizeSearch("50%_off"), "50 off");
  });
});

describe("slugify", () => {
  it("makes URL-safe slugs", () => {
    assert.equal(slugify("Bún đậu mắm tôm"), "bun-dau-mam-tom");
    assert.equal(slugify("Cà phê"), "ca-phe");
  });
});

describe("containsPhrase", () => {
  it("matches whole phrases with diacritics", () => {
    assert.ok(containsPhrase("Phở Thìn Lò Đúc", "phở"));
    assert.ok(containsPhrase("Bún Chả Hương Liên", "bún chả"));
  });
  it("does not confuse phở with phố", () => {
    assert.ok(!containsPhrase("Nhà hàng Phố Cổ", "phở"));
  });
  it("does not match inside other words", () => {
    assert.ok(!containsPhrase("Kemp Bar", "kem"));
    assert.ok(containsPhrase("Kem Tràng Tiền", "kem"));
  });
});
