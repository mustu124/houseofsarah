import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllProducts, getSettings } from "@/lib/data";
import { formatINR } from "@/lib/format";
import AddToCart from "@/components/AddToCart";
import { ProductGrid, SectionHead } from "@/components/Sections";

// All data comes from the cached catalogue (one products query shared by every
// page), filtered in memory. No per-product database calls.

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ slug: p.slug }));
}

/** "Label: text" at the start of a line becomes a bold label (plain text only, no HTML). */
const LABEL_LINE = /^([A-Za-z][A-Za-z &/'’-]{0,38}):\s+(.+)$/;

function descriptionLines(text) {
  return String(text || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function excerpt(text, max = 150) {
  // Search/share snippet: skip the care instructions line.
  const t = descriptionLines(text)
    .filter((l) => !/^(wash care|care instructions)\s*:/i.test(l))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (t.length <= max) return t;
  return t.slice(0, max).replace(/\s+\S*$/, "") + "…";
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = (await getAllProducts()).find((x) => x.slug === slug);
  if (!p) return { title: "Not found" };
  const description = excerpt(p.description);
  return {
    title: p.name,
    description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description, images: p.images.slice(0, 1) },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const [products, settings] = await Promise.all([getAllProducts(), getSettings()]);
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const related = product.category ? products.filter((p) => p.slug !== slug && p.category === product.category).slice(0, 4) : [];

  return (
    <div className="pdp-page">
      <div className="wrap">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link prefetch={false} href="/">Home</Link> / <Link prefetch={false} href="/shop">Shop</Link> / <span aria-current="page">{product.name}</span>
        </nav>

        <div className="pdp">
          {/* Gallery: every photo, first one eager (it is on screen), the rest lazy. No JavaScript. */}
          {/* On phones this row scrolls sideways: tabIndex lets keyboard users focus it and scroll with arrow keys. */}
          <div className="pgallery" role="region" aria-label={`${product.name} photos`} tabIndex={0}>
            {product.images.map((src, i) => (
              <div className="pgallery__item" key={src}>
                <img
                  src={src}
                  alt={`${product.name}, photo ${i + 1} of ${product.images.length}`}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                  decoding="async"
                />
              </div>
            ))}
            {product.images.length === 0 && <div className="pgallery__item" />}
          </div>

          <div className="pdp__info">
            {product.is_new && <span className="eyebrow pdp__eyebrow">New arrival</span>}
            <h1 className="pdp__title">{product.name}</h1>
            <div className="pdp__price">
              {formatINR(product.price)}
              <span className="pdp__tax">Tax included.</span>
            </div>

            <AddToCart
              product={{ id: product.id, slug: product.slug, name: product.name, price: product.price, images: product.images.slice(0, 1), sizes: product.sizes }}
              whatsappNumber={settings.whatsapp_number}
              greeting={settings.whatsapp_greeting}
              sizeChartUrl={settings.size_chart_url}
            />

            {product.description && (
              <details className="details pdp__desc" open>
                <summary>Product details</summary>
                <div className="details__body">
                {descriptionLines(product.description).map((line, i) => {
                  const m = line.match(LABEL_LINE);
                  return m ? (
                    <p key={i}>
                      <strong>{m[1]}:</strong> {m[2]}
                    </p>
                  ) : (
                    <p key={i}>{line}</p>
                  );
                })}
                </div>
              </details>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section section--tint">
          <div className="wrap">
            <SectionHead title="You might also like" />
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </div>
  );
}
