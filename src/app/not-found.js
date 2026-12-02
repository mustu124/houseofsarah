import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="wrap" style={{ minHeight: "70vh", display: "grid", placeItems: "center", textAlign: "center" }}>
      <div>
        <Link href="/" aria-label="House of Sarah, home">
          <img src="/brand/logo.webp" alt="House of Sarah" width="700" height="395" decoding="async" style={{ height: 80, width: "auto", margin: "0 auto 32px" }} />
        </Link>
        <h1 style={{ fontSize: 36, fontWeight: 300, marginBottom: 12 }}>Page not found</h1>
        <p style={{ color: "var(--muted)", marginBottom: 28 }}>This page may have moved or is no longer available.</p>
        <Link href="/shop" className="btn">
          Shop the collection
        </Link>
      </div>
    </div>
  );
}
