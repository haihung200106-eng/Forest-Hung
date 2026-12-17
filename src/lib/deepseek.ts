// DeepSeek chat client (OpenAI-compatible API).
// Server only: the API key must never reach the browser.
// Config comes from the environment: DEEPSEEK_API_KEY (required),
// DEEPSEEK_MODEL and DEEPSEEK_BASE_URL (optional).

import "server-only";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export function deepseekEnabled(): boolean {
  return !!process.env.DEEPSEEK_API_KEY;
}

export async function deepseekChat(
  messages: ChatMessage[],
  opts: { temperature?: number; maxTokens?: number; json?: boolean; thinking?: boolean; timeoutMs?: number } = {},
): Promise<string> {
  const key = process.env.DEEPSEEK_API_KEY;
  if (!key) throw new Error("DEEPSEEK_API_KEY is not set");
  const baseUrl = (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, "");
  const model = process.env.DEEPSEEK_MODEL || "deepseek-flash";

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages,
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 1024,
      stream: false,
      // deepseek-flash thinks by default, which is slow and can leave the JSON answer empty or
      // cut off. The agent's tasks are simple extraction and ranking, so turn it off.
      thinking: { type: opts.thinking ? "enabled" : "disabled" },
      // JSON mode: the prompt must also mention "json" and describe the shape.
      ...(opts.json ? { response_format: { type: "json_object" } } : {}),
    }),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 30_000),
  });

  if (!res.ok) {
    // Never echo the request (it carries the key); the response body is safe to log.
    const detail = await res.text().catch(() => "");
    throw new Error(`DeepSeek API error ${res.status}: ${detail.slice(0, 300)}`);
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return data.choices?.[0]?.message?.content ?? "";
}

/** Parse a JSON object from a model reply, tolerating ```json fences. Returns null when it is not an object. */
export function parseJsonObject(text: string): Record<string, unknown> | null {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    const v = JSON.parse(trimmed.slice(start, end + 1));
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
