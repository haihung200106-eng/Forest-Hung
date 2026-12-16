import Link from "next/link";
import type { Metadata } from "next";
import { getCategory, listCategories, searchFoods } from "@/lib/queries";
import { FoodSearchForm } from "@/components/FoodSearchForm";
import { FoodCard } from "@/components/FoodCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Foods" };

type Props = { searchParams: Promise<{ q?: string; category?: string }> };

export default async function FoodsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q ?? "").slice(0, 80);
  const categories = listCategories();
  const category = sp.category ? getCategory(sp.category) : null;
  const foods = searchFoods({ q, categorySlug: category?.slug });

  const hrefFor = (slug?: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (slug) p.set("category", slug);
    const s = p.toString();
    return s ? `/foods?${s}` : "/foods";
  };

  return (
    <div className="stack">
      <div>
        <h1>{category ? `${category.emoji} ${category.name}` : "Foods"}</h1>
        <p className="muted">Search by name with or without Vietnamese accents.</p>
      </div>
      <FoodSearchForm defaultValue={q} category={category?.slug} />

      <nav className="chips" aria-label="Filter by category">
        <Link href={hrefFor()} className={`chip ${!category ? "active" : ""}`} aria-current={!category ? "page" : undefined}>
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={hrefFor(c.slug)}
            className={`chip ${category?.id === c.id ? "active" : ""}`}
            aria-current={category?.id === c.id ? "page" : undefined}
          >
            <span aria-hidden>{c.emoji}</span> {c.name}
          </Link>
        ))}
      </nav>

      {(q || category) && (
        <div className="row small muted" aria-live="polite">
          {foods.length} {foods.length === 1 ? "result" : "results"}
          {q && <> for “{q}”</>}
          {category && <> in {category.name}</>}
          <Link href="/foods" className="chip">
            Clear all <span className="chip-x" aria-hidden>×</span>
          </Link>
        </div>
      )}

      {foods.length === 0 ? (
        <div className="card empty">
          <div className="empty-icon" aria-hidden>🔍</div>
          <p>
            <strong>No dishes found{q ? ` for “${q}”` : ""}.</strong>
          </p>
          <p>Check the spelling, try a shorter word, or browse another category.</p>
          <div className="row" style={{ justifyContent: "center" }}>
            {(q || category) && <Link href="/foods" className="btn">Show all foods</Link>}
            <Link href="/random" className="btn">Pick a random dish</Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-foods">
          {foods.map((f) => (
            <FoodCard key={f.id} food={f} />
          ))}
        </div>
      )}
    </div>
  );
}
