// Random food picker rules (BR-031 to BR-034).

/**
 * Pick one item uniformly from `pool`, avoiding recently shown ids when
 * enough other options exist (BR-033). Returns null if the pool is empty;
 * never returns an item outside the pool (BR-034).
 */
export function pickRandom<T extends { id: number }>(
  pool: T[],
  recentIds: number[] = [],
  rand: () => number = Math.random,
): T | null {
  if (pool.length === 0) return null;
  const recent = new Set(recentIds);
  const fresh = pool.filter((p) => !recent.has(p.id));
  const candidates = fresh.length > 0 ? fresh : pool;
  return candidates[Math.floor(rand() * candidates.length)] ?? null;
}

/** Keep the last `max` ids, newest last, without duplicates. */
export function pushRecent(recent: number[], id: number, max: number): number[] {
  return [...recent.filter((r) => r !== id), id].slice(-max);
}
