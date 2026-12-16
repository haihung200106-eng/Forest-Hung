import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { searchRestaurantsAdmin } from "@/lib/admin-data";
import { searchFoods } from "@/lib/queries";
import { getDb } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { Flash } from "@/components/admin/Flash";
import { LinkFields } from "@/components/admin/LinkFields";
import { createLinkAction } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Add link", robots: { index: false } };

type Props = { searchParams: Promise<{ rq?: string; restaurantId?: string; error?: string }> };

export default async function NewLinkPage({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const rq = (sp.rq ?? "").slice(0, 80);
  const matches = rq ? searchRestaurantsAdmin(rq) : [];
  const selectedId = Number(sp.restaurantId) || null;
  const selected = selectedId
    ? (getDb().prepare("SELECT id, name, address FROM restaurants WHERE id = ?").get(selectedId) as
        | { id: number; name: string; address: string | null }
        | undefined)
    : undefined;
  const foods = searchFoods();

  return (
    <AdminShell active="new">
      <div className="stack form-narrow">
        <Flash error={sp.error} />
        <section className="card">
          <h2>1. Find the restaurant</h2>
          <form method="get" className="search-bar">
            <label htmlFor="rq" className="sr-only">
              Restaurant name
            </label>
            <input id="rq" type="search" name="rq" defaultValue={rq} placeholder="Restaurant name, with or without accents" required />
            <button type="submit" className="btn">
              Search
            </button>
          </form>
          {rq && matches.length === 0 && <p className="muted small" style={{ marginTop: "0.75rem" }}>No restaurants found.</p>}
          {matches.length > 0 && (
            <form method="get" style={{ marginTop: "0.75rem" }}>
              <input type="hidden" name="rq" value={rq} />
              <div className="radio-list">
                {matches.map((m) => (
                  <label key={m.id}>
                    <input type="radio" name="restaurantId" value={m.id} defaultChecked={m.id === selectedId} required />
                    <span>
                      <strong>{m.name}</strong>
                      <span className="small muted" style={{ display: "block" }}>
                        {m.address ?? "No address"} · {m.amenity}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              <button type="submit" className="btn btn-sm" style={{ marginTop: "0.5rem" }}>
                Select
              </button>
            </form>
          )}
        </section>

        {selected && (
          <section className="card">
            <h2>2. Link a dish to {selected.name}</h2>
            {selected.address && <p className="muted small">{selected.address}</p>}
            <form action={createLinkAction}>
              <input type="hidden" name="restaurantId" value={selected.id} />
              <input type="hidden" name="rq" value={rq} />
              <div className="field">
                <label htmlFor="foodId">Dish</label>
                <select id="foodId" name="foodId" required defaultValue="">
                  <option value="" disabled>
                    Choose a dish…
                  </option>
                  {foods.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.categoryName})
                    </option>
                  ))}
                </select>
                <div className="hint">If this restaurant is already linked to the dish, the existing link is updated.</div>
              </div>
              <LinkFields />
              <button type="submit" className="btn btn-primary">
                Save link
              </button>
            </form>
          </section>
        )}
      </div>
    </AdminShell>
  );
}
