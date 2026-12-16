// Price helpers (BR-019, BR-020, BR-023).

import { config } from "./config";

export function formatPrice(amount: number, currency: string = config.prices.currency): string {
  try {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${amount.toLocaleString("vi-VN")} ${currency}`;
  }
}

export function isPriceStale(
  updatedAt: string | null,
  now: Date = new Date(),
  freshnessDays: number = config.prices.freshnessDays,
): boolean {
  if (!updatedAt) return true;
  const t = Date.parse(updatedAt);
  if (Number.isNaN(t)) return true;
  return now.getTime() - t > freshnessDays * 24 * 60 * 60 * 1000;
}
