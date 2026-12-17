import Link from "next/link";
import type { Food } from "@/lib/queries";

export function FoodThumb({ food, large = false }: { food: Pick<Food, "name" | "imageUrl" | "categoryEmoji">; large?: boolean }) {
  const cls = `food-thumb ${large ? "food-thumb-lg" : ""}`;
  if (food.imageUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={food.imageUrl} alt="" className={cls} style={{ objectFit: "cover" }} />;
  }
  return (
    <span className={cls} aria-hidden>
      {food.categoryEmoji}
    </span>
  );
}

export function FoodCard({ food }: { food: Food }) {
  return (
    <Link href={`/foods/${food.slug}`} className="card food-card">
      <FoodThumb food={food} />
      <span>
        <strong style={{ display: "block" }}>{food.name}</strong>
        <span className="muted small">{food.categoryName}</span>
      </span>
    </Link>
  );
}
