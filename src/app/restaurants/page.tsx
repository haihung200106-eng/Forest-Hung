import type { Metadata } from "next";
import { getCategory, getFoodBySlug, listCategories } from "@/lib/queries";
import { RestaurantFinder } from "@/components/RestaurantFinder";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Places nearby" };

type Props = { searchParams: Promise<{ food?: string; category?: string }> };

export default async function RestaurantsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const food = sp.food ? getFoodBySlug(sp.food) : null;
  const category = sp.category ? getCategory(sp.category) : null;
  return (
    <div className="stack">
      <div>
        <h1>{food ? `Where to eat ${food.name}` : "Places nearby"}</h1>
        <p className="muted">
          {food
            ? "Verified places are listed first. Others may serve this dish, but it has not been confirmed."
            : "Restaurants, cafés and food stalls around you."}
        </p>
      </div>
      <RestaurantFinder
        key={food?.slug ?? "all"}
        categories={listCategories()}
        foodSlug={food?.slug}
        foodName={food?.name}
        lockFood={false}
        initialCategory={category?.slug}
      />
    </div>
  );
}
