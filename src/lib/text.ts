// Text helpers for diacritic-insensitive search (BR-008).

/** Lowercase, remove Vietnamese diacritics (including đ), collapse whitespace. */
export function normalizeSearch(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** URL-safe slug, e.g. "Bún bò Huế" -> "bun-bo-hue". */
export function slugify(input: string): string {
  return normalizeSearch(input).replace(/\s+/g, "-");
}

/** Lowercase while keeping diacritics, NFC-normalized. Used for exact Vietnamese keyword matching. */
export function lowerVi(input: string): string {
  return input.normalize("NFC").toLowerCase();
}

/** True if `keyword` appears in `text` as a whole word/phrase (Unicode-aware). */
export function containsPhrase(text: string, keyword: string): boolean {
  const escaped = lowerVi(keyword).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "u").test(lowerVi(text));
}
