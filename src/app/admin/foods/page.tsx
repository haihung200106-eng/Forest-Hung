import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listFoodsAdmin } from "@/lib/admin-data";
import { listCategories } from "@/lib/queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { Flash } from "@/components/admin/Flash";
import { createFoodAction, toggleFoodAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Foods admin", robots: { index: false } };

type Props = { searchParams: Promise<{ error?: string; ok?: string }> };

export default async function AdminFoodsPage({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const foods = listFoodsAdmin();
  const categories = listCategories();

  return (
    <AdminShell active="foods">
      <div className="stack">
        <Flash error={sp.error} ok={sp.ok} />
        <details className="card">
          <summary style={{ cursor: "pointer", fontWeight: 600 }}>+ Add a food</summary>
          <form action={createFoodAction} className="form-narrow" style={{ marginTop: "1rem" }}>
            <div className="field">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" type="text" required maxLength={100} placeholder="e.g. Bánh đa cua" />
            </div>
            <div className="field">
              <label htmlFor="categoryId">Category</label>
              <select id="categoryId" name="categoryId" required defaultValue="">
                <option value="" disabled>
                  Choose…
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="description">Description</label>
              <textarea id="description" name="description" maxLength={1000} />
              <div className="hint">Describe the dish. Don&apos;t claim an origin or local specialty without a source.</div>
            </div>
            <button type="submit" className="btn btn-primary">
              Add food
            </button>
          </form>
        </details>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Food</th>
                <th>Category</th>
                <th>Links (verified / unverified)</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {foods.map((f) => (
                <tr key={f.id}>
                  <td>
                    <Link href={`/foods/${f.slug}`} target="_blank">
                      {f.name}
                    </Link>
                  </td>
                  <td>{f.categoryName}</td>
                  <td>
                    <span style={{ color: f.verifiedLinks ? "var(--ok)" : undefined }}>{f.verifiedLinks}</span> /{" "}
                    <span className="muted">{f.unverifiedLinks}</span>
                  </td>
                  <td>{f.active ? <span className="badge badge-ok">Active</span> : <span className="badge badge-neutral">Inactive</span>}</td>
                  <td>
                    <form action={toggleFoodAction}>
                      <input type="hidden" name="id" value={f.id} />
                      <input type="hidden" name="active" value={f.active ? "0" : "1"} />
                      <button type="submit" className="btn btn-sm">
                        {f.active ? "Deactivate" : "Activate"}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
