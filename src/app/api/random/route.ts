import { NextResponse, type NextRequest } from "next/server";
import { randomPickerPool } from "@/lib/queries";
import { pickRandom } from "@/lib/random";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category") || undefined;
  if (category && !/^[a-z0-9-]{1,80}$/.test(category)) {
    return NextResponse.json({ error: "Invalid category." }, { status: 400 });
  }
  const recent = (sp.get("recent") ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 50);
  try {
    const pool = randomPickerPool(category);
    const food = pickRandom(pool, recent);
    return NextResponse.json({ food, poolSize: pool.length });
  } catch (err) {
    console.error("[api/random]", err);
    return NextResponse.json({ error: "Could not pick a dish. Please try again." }, { status: 500 });
  }
}
