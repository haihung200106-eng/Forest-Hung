import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getLink } from "@/lib/admin-data";
import { AdminShell, StatusBadge } from "@/components/admin/AdminShell";
import { Flash } from "@/components/admin/Flash";
import { LinkFields } from "@/components/admin/LinkFields";
import { deleteLinkAction, updateLinkAction } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit link", robots: { index: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; ok?: string }> };

export default async function EditLinkPage({ params, searchParams }: Props) {
  await requireAdmin();
  const link = getLink(Number((await params).id));
  if (!link) notFound();
  const sp = await searchParams;

  return (
    <AdminShell active="links">
      <div className="stack form-narrow">
        <Flash error={sp.error} ok={sp.ok} />
        <div>
          <h2 style={{ marginBottom: "0.25rem" }}>
            {link.restaurantName} → {link.foodName}
          </h2>
          <div className="row small muted">
            <StatusBadge status={link.effectiveStatus} />
            <span>Last checked: {link.lastCheckedAt?.slice(0, 10) ?? "never"}</span>
            <Link href={`/restaurants/${link.restaurantId}`} target="_blank">
              View public page
            </Link>
          </div>
        </div>
        <form action={updateLinkAction} className="card">
          <input type="hidden" name="id" value={link.id} />
          <LinkFields link={link} />
          <button type="submit" className="btn btn-primary">
            Save changes
          </button>
        </form>
        <form action={deleteLinkAction}>
          <input type="hidden" name="id" value={link.id} />
          <button type="submit" className="btn btn-danger btn-sm">
            Delete link
          </button>
          <span className="hint" style={{ marginLeft: "0.5rem" }}>
            Prefer “Rejected” to keep a record that this restaurant does not serve the dish.
          </span>
        </form>
      </div>
    </AdminShell>
  );
}
