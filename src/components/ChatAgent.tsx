"use client";

// Chat UI for the food-finding agent: the user describes what they want, the
// agent answers with a short reply and the top 5 matching places.

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { formatDistance } from "@/lib/geo";
import { MAX_MESSAGE_CHARS, PLACE_TYPES_VI, type AgentPlace, type AgentResponse, type ChatTurn } from "@/lib/agent-core";
import { geoStatusMessage, PRESET_PLACES, useLocation } from "./useLocation";

type UiMessage =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; text: string; places: AgentPlace[]; notice: string | null; usedAi: boolean }
  | { id: number; role: "error"; text: string };

const SUGGESTIONS = [
  "Muốn ăn phở bò nóng gần Hồ Gươm",
  "Quán cà phê để ngồi làm việc",
  "Đi nhóm 4 người, muốn ăn lẩu hoặc đồ nướng",
  "Buổi tối thèm đồ ngọt, chè hoặc kem",
  "Bún chả trong vòng 1 km",
];

let nextId = 1;

/** History sent to the server: assistant turns carry the names of the places already suggested. */
function toTurns(messages: UiMessage[]): ChatTurn[] {
  const turns: ChatTurn[] = [];
  for (const m of messages) {
    if (m.role === "user") turns.push({ role: "user", content: m.text });
    else if (m.role === "assistant") {
      const names = m.places.map((p) => p.name).join("; ");
      turns.push({ role: "assistant", content: names ? `${m.text}\n(Đã gợi ý: ${names})` : m.text });
    }
  }
  return turns.slice(-10);
}

export function ChatAgent({ aiEnabled }: { aiEnabled: boolean }) {
  const { location, status, setLocation, requestGps, reset } = useLocation();
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const geoMsg = geoStatusMessage(status);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    const userMsg: UiMessage = { id: nextId++, role: "user", text: content };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: toTurns(next), location: { lat: location.lat, lng: location.lng } }),
      });
      const data = (await res.json().catch(() => null)) as (AgentResponse & { error?: string }) | null;
      if (!res.ok || !data || data.error) throw new Error(data?.error || "Có lỗi khi tìm quán. Vui lòng thử lại.");
      setMessages((m) => [
        ...m,
        { id: nextId++, role: "assistant", text: data.reply, places: data.places, notice: data.notice, usedAi: data.usedAi },
      ]);
    } catch (err) {
      setMessages((m) => [...m, { id: nextId++, role: "error", text: (err as Error).message }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  };

  return (
    <div className="chat">
      <div className="chat-location">
        <span className="small muted">Tìm quanh:</span>
        <strong className="small">📍 {location.label}</strong>
        <button type="button" className="btn btn-sm" onClick={requestGps} disabled={status === "requesting"}>
          {status === "requesting" ? "Đang định vị…" : "Dùng vị trí của tôi"}
        </button>
        <label htmlFor="chat-preset" className="sr-only">
          Chọn địa điểm
        </label>
        <select
          id="chat-preset"
          value=""
          onChange={(e) => {
            const p = PRESET_PLACES[Number(e.target.value)];
            if (p) setLocation(p);
          }}
          style={{ width: "auto" }}
          className="btn-sm"
        >
          <option value="">Chọn địa điểm…</option>
          {PRESET_PLACES.map((p, i) => (
            <option key={p.label} value={i}>
              {p.label}
            </option>
          ))}
        </select>
        {location.source !== "default" && (
          <button type="button" className="link-btn small" onClick={reset}>
            Đặt lại
          </button>
        )}
      </div>
      {geoMsg && (
        <div className="notice notice-warn small" role="status">
          {geoMsg}
        </div>
      )}

      <div className="chat-window" aria-live="polite">
        {messages.length === 0 && (
          <div className="chat-empty">
            <div className="empty-icon" aria-hidden>
              🍜
            </div>
            <h2>Hôm nay bạn muốn ăn gì?</h2>
            <p className="muted">
              Kể cho mình món bạn thèm, đi với ai, ngân sách hay khoảng cách. Mình sẽ tìm 5 quán phù hợp nhất ở Hoàn
              Kiếm.
            </p>
            <div className="chips" style={{ justifyContent: "center" }}>
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => void send(s)} disabled={loading}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="bubble bubble-user">
              {m.text}
            </div>
          ) : m.role === "error" ? (
            <div key={m.id} className="notice notice-error" role="alert">
              {m.text}
            </div>
          ) : (
            <div key={m.id} className="bubble-group">
              <div className="bubble bubble-agent">{m.text}</div>
              {m.notice && <div className="notice notice-info small">{m.notice}</div>}
              {m.places.length > 0 && (
                <ol className="place-list">
                  {m.places.map((p) => (
                    <PlaceCard key={p.id} place={p} />
                  ))}
                </ol>
              )}
              {!m.usedAi && m.places.length > 0 && (
                <p className="hint">Gợi ý theo dữ liệu (chế độ không dùng AI).</p>
              )}
            </div>
          ),
        )}

        {loading && (
          <div className="bubble bubble-agent typing" role="status">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
            <span className="sr-only">Đang tìm quán phù hợp…</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form className="chat-input" onSubmit={onSubmit}>
        <label htmlFor="chat-text" className="sr-only">
          Mô tả món bạn muốn ăn
        </label>
        <textarea
          id="chat-text"
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value.slice(0, MAX_MESSAGE_CHARS))}
          onKeyDown={onKeyDown}
          placeholder="Ví dụ: muốn ăn bún chả, đi 2 người, gần Hồ Gươm…"
          rows={2}
          maxLength={MAX_MESSAGE_CHARS}
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
          {loading ? "Đang tìm…" : "Gửi"}
        </button>
      </form>
      <div className="spread hint" style={{ marginTop: 0 }}>
        <span>
          {aiEnabled
            ? "Trợ lý dùng AI (DeepSeek): nội dung bạn gõ được gửi tới DeepSeek để xử lý, vị trí chính xác thì không. Đừng nhập thông tin cá nhân."
            : "Đang chạy chế độ không dùng AI: chỉ nhận ra tên món và khoảng cách."}
        </span>
        {messages.length > 0 && (
          <button type="button" className="link-btn small" onClick={() => setMessages([])} disabled={loading}>
            Cuộc trò chuyện mới
          </button>
        )}
      </div>
    </div>
  );
}

function PlaceCard({ place: p }: { place: AgentPlace }) {
  const type = p.amenity ? PLACE_TYPES_VI[p.amenity] : null;
  const verified = p.match?.status === "verified";
  return (
    <li className="card place-card">
      <span className="place-rank" aria-label={`Hạng ${p.rank}`}>
        {p.rank}
      </span>
      <div className="place-body">
        <h3>
          <Link href={`/restaurants/${p.id}`}>{p.name}</Link>
        </h3>
        <div className="result-meta">
          <span>📍 {formatDistance(p.distanceKm)}</span>
          {type && <span className="badge badge-neutral">{type}</span>}
          {p.cuisine && <span>{p.cuisine.replace(/_/g, " ").replace(/;/g, ", ")}</span>}
          {p.match?.price && (
            <span>
              {p.match.price.label}
              {p.match.price.estimated ? " (ước tính)" : ""}
            </span>
          )}
        </div>
        {p.match && (
          <div className="row" style={{ marginTop: "0.35rem" }}>
            <span className={`badge ${verified ? "badge-ok" : "badge-warn"}`}>
              {verified ? "✓ " : ""}
              {p.match.foods.join(", ")}
            </span>
            <span className="small muted">{p.match.label}</span>
          </div>
        )}
        <p className="place-reason">{p.reason}</p>
        {p.address && <div className="small muted">{p.address}</div>}
        <div className="row" style={{ marginTop: "0.5rem" }}>
          <a
            className="btn btn-primary btn-sm"
            href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`}
            target="_blank"
            rel="noreferrer"
          >
            Chỉ đường
          </a>
          <Link className="btn btn-sm" href={`/restaurants/${p.id}`}>
            Xem chi tiết
          </Link>
        </div>
      </div>
    </li>
  );
}
