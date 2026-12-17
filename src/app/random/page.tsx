import type { Metadata } from "next";
import { listCategories } from "@/lib/queries";
import { RandomPicker } from "@/components/RandomPicker";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pick for me" };

export default function RandomPage() {
  return <RandomPicker categories={listCategories().filter((c) => c.foodCount > 0)} />;
}
