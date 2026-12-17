import { NextResponse, type NextRequest } from "next/server";
import { runAgent } from "@/lib/agent";
import { MAX_HISTORY_TURNS, MAX_MESSAGE_CHARS, type ChatTurn } from "@/lib/agent-core";
import { config } from "@/lib/config";
import { isValidLatLng } from "@/lib/geo";

export const dynamic = "force-dynamic";

// Simple per-IP rate limit (in memory, one server instance): each request can
// make two paid DeepSeek calls.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  return recent.length > MAX_PER_WINDOW;
}

function parseTurns(v: unknown): ChatTurn[] | null {
  if (!Array.isArray(v) || v.length === 0) return null;
  const turns: ChatTurn[] = [];
  for (const t of v.slice(-MAX_HISTORY_TURNS)) {
    const role = (t as { role?: unknown })?.role;
    const content = (t as { content?: unknown })?.content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    const text = content.trim().slice(0, 2000);
    if (text) turns.push({ role, content: text });
  }
  const last = turns[turns.length - 1];
  if (!last || last.role !== "user" || last.content.length > MAX_MESSAGE_CHARS) return null;
  return turns;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Bạn gửi hơi nhanh. Vui lòng đợi một phút rồi thử lại." }, { status: 429 });
  }

  let body: { messages?: unknown; location?: { lat?: unknown; lng?: unknown } };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 400 });
  }
  const turns = parseTurns(body.messages);
  if (!turns) {
    return NextResponse.json(
      { error: `Tin nhắn không hợp lệ hoặc dài quá ${MAX_MESSAGE_CHARS} ký tự.` },
      { status: 400 },
    );
  }
  const loc = { lat: Number(body.location?.lat), lng: Number(body.location?.lng) };
  const center = isValidLatLng(loc) ? loc : config.launchArea.center;

  try {
    return NextResponse.json(await runAgent(turns, center));
  } catch (err) {
    console.error("[api/chat]", err);
    return NextResponse.json({ error: "Có lỗi khi tìm quán. Vui lòng thử lại." }, { status: 500 });
  }
}
