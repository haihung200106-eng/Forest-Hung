// Restaurant-food verification rules (BR-015, BR-016, BR-017, BR-029).

import { config } from "./config";

export const LINK_STATUSES = ["unverified", "verified", "rejected", "expired"] as const;
export type LinkStatus = (typeof LINK_STATUSES)[number];

export function isLinkStatus(v: unknown): v is LinkStatus {
  return typeof v === "string" && (LINK_STATUSES as readonly string[]).includes(v);
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The status to use right now. A verified link whose last check is older than
 * the expiry period counts as expired until an administrator rechecks it.
 */
export function effectiveStatus(
  status: LinkStatus,
  lastCheckedAt: string | null,
  now: Date = new Date(),
  expiryDays: number = config.verification.expiryDays,
): LinkStatus {
  if (status !== "verified") return status;
  if (!lastCheckedAt) return "expired";
  const checked = Date.parse(lastCheckedAt);
  if (Number.isNaN(checked)) return "expired";
  return now.getTime() - checked > expiryDays * DAY_MS ? "expired" : "verified";
}

/** Public wording for a link. Never claims a restaurant serves a dish unless verified. */
export function publicLabel(status: LinkStatus): string | null {
  switch (status) {
    case "verified":
      return "Verified: serves this dish";
    case "unverified":
      return "May serve this dish. Availability not confirmed.";
    case "expired":
      return "May serve this dish. Last confirmation is out of date.";
    case "rejected":
      return null; // never shown publicly
  }
}

/** Whether a link may appear in public results at all. */
export function isPubliclyVisible(status: LinkStatus): boolean {
  return status !== "rejected";
}
