import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card empty">
      <div className="empty-icon" aria-hidden>🍽️</div>
      <h1 style={{ fontSize: "1.4rem" }}>Page not found</h1>
      <p>This dish or place doesn&apos;t exist, or it is no longer listed.</p>
      <div className="row" style={{ justifyContent: "center" }}>
        <Link href="/foods" className="btn">Browse foods</Link>
        <Link href="/restaurants" className="btn">Places nearby</Link>
      </div>
    </div>
  );
}
