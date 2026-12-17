// Recommendation score (BR-025, BR-026).
// Each factor is a 0-100 score; null means "unknown for this result".
// Factors that are unknown for every result are dropped and their weight is
// redistributed. Factors unknown for only some results get a neutral 50.

import { config, type RecommendationFactor } from "./config";

export type FactorScores = Partial<Record<RecommendationFactor, number | null>>;

export const NEUTRAL_SCORE = 50;

export function activeFactors(results: FactorScores[]): RecommendationFactor[] {
  const all = Object.keys(config.recommendationWeights) as RecommendationFactor[];
  return all.filter((f) => results.some((r) => typeof r[f] === "number"));
}

export function recommendationScore(
  scores: FactorScores,
  factors: RecommendationFactor[],
  weights: Record<RecommendationFactor, number> = config.recommendationWeights,
): number {
  const total = factors.reduce((sum, f) => sum + weights[f], 0);
  if (total === 0) return 0;
  let score = 0;
  for (const f of factors) {
    const v = scores[f];
    const value = typeof v === "number" ? clamp(v) : NEUTRAL_SCORE;
    score += (value * weights[f]) / total;
  }
  return Math.round(score * 10) / 10;
}

/** Closer is better: 100 at 0 km, 0 at or beyond the search radius. */
export function distanceScore(distanceKm: number, radiusKm: number): number {
  if (radiusKm <= 0) return 0;
  return clamp(100 * (1 - distanceKm / radiusKm));
}

function clamp(v: number) {
  return Math.max(0, Math.min(100, v));
}
