import Link from "next/link";
import { ChatAgent } from "@/components/ChatAgent";
import { deepseekEnabled } from "@/lib/deepseek";
import { config } from "@/lib/config";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <div className="chat-page">
      <header className="chat-head">
        <h1>Trợ lý tìm quán ăn</h1>
        <p className="muted">
          Nói cho mình biết bạn muốn ăn gì, mình sẽ gợi ý 5 địa điểm phù hợp nhất ở {config.launchArea.name}.
        </p>
      </header>
      <ChatAgent aiEnabled={deepseekEnabled()} />
      <nav className="row small muted chat-more" aria-label="Cách khác">
        <span>Hoặc:</span>
        <Link href="/foods">Xem danh sách món</Link>
        <span aria-hidden>·</span>
        <Link href="/restaurants">Bản đồ quán gần đây</Link>
        <span aria-hidden>·</span>
        <Link href="/random">Chọn ngẫu nhiên</Link>
      </nav>
    </div>
  );
}
