import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { linkCounts, listLinks, type LinkFilter } from "@/lib/admin-data";
import { formatPrice } from "@/lib/price";
import { AdminShell, StatusBadge } from "@/components/admin/AdminShell";
import { Flash } from "@/components/admin/Flash";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const FILTERS: { key: LinkFilter; label: string }[] = [
  { key: "unverified", label: "Unverified" },
  { key: "needs-recheck", label: "Needs recheck" },
  { key: "verified", label: "Verified" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

type Props = { searchParams: Promise<{ filter?: string; q?: string; error?: string; ok?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const filter = (FILTERS.find((f) => f.key === sp.filter)?.key ?? "unverified") as LinkFilter;
  const q = (sp.q ?? "").slice(0, 80);
  const counts = linkCounts();
  const { total, links } = listLinks({ filter, q, limit: 100 });

  return (
    <AdminShell active="links">
      <div className="stack">
        <Flash error={sp.error} ok={sp.ok} />
        <p className="muted small" style={{ margin: 0 }}>
          Links connect a restaurant to a dish. Only <strong>verified</strong> links are shown publicly as “serves this
          dish”. Automatically inferred links start as unverified.
        </p>
        <div className="chips">
          {FILTERS.map((f) => (
            <Link
              key={f.key}
              href={`/admin?filter=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`chip ${filter === f.key ? "active" : ""}`}
            >
              {f.label} <span className="muted">({counts[f.key as keyof typeof counts] ?? 0})</span>
            </Link>
          ))}
        </div>
        <form method="get" className="search-bar" role="search">
          <input type="hidden" name="filter" value={filter} />
          <label htmlFor="q" className="sr-only">
            Search restaurant or dish
          </label>
          <input id="q" type="search" name="q" defaultValue={q} placeholder="Search restaurant or dish" />
          <button type="submit" className="btn">
            Search
          </button>
        </form>

        {links.length === 0 ? (
          <div className="card empty">No links match.</div>
        ) : (
          <>
            <div className="small muted">
              Showing {links.length} of {total}
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Restaurant</th>
                    <th>Dish</th>
                    <th>Status</th>
                    <th>Price</th>
                    <th>Last checked</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {links.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <Link href={`/restaurants/${l.restaurantId}`} target="_blank">
                          {l.restaurantName}
                        </Link>
                        {l.restaurantAddress && <div className="small muted">{l.restaurantAddress}</div>}
                      </td>
                      <td>{l.foodName}</td>
                      <td>
                        <StatusBadge status={l.effectiveStatus} />
                      </td>
                      <td>
                        {l.priceAmount ? (
                          <>
                            {formatPrice(l.priceAmount, l.priceCurrency ?? undefined)}
                            {l.priceVerification === "estimated" && <span className="muted small"> est.</span>}
                          </>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td className="small">{l.lastCheckedAt ? l.lastCheckedAt.slice(0, 10) : <span className="muted">Never</span>}</td>
                      <td>
                        <Link href={`/admin/links/${l.id}`} className="btn btn-sm">
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </AdminShell>
  );
}
