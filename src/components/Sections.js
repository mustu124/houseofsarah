/*
 * Home page section renderers, one per homepage_sections.type.
 * All are server components: they ship no client JavaScript of their own.
 * Images use loading="lazy" + decoding="async" (except the hero, which is the
 * first thing on screen) and sit in boxes with a fixed aspect-ratio or
 * explicit width/height, so nothing jumps while they load.
 */
import Link from "next/link";
import { formatINR, whatsappUrl } from "@/lib/format";
import { WhatsAppIcon } from "./Icons";
import ReviewsCarousel from "./ReviewsCarousel";

export function SectionHead({ script, title }) {
  if (!script && !title) return null;
  return (
    <div className="section__head">
      {script && <span className="script">{script}</span>}
      {title && <h2 className="section__title">{title}</h2>}
    </div>
  );
}

/*
 * Every `config` below has already been through normalizeConfig() (see
 * src/lib/sections.js): only known fields, plain text, safe links/images.
 * Text is rendered as React text (escaped), never as HTML.
 */

/**
 * hero: image, eyebrow, heading, sub-heading, button.
 * layout "cover": the photo fills the width with the text on top.
 * layout "split": on computers, text on the left and the whole photo on the
 * right (for tall photos); on phones it looks the same as "cover".
 */
export function Hero({ config: c }) {
  return (
    <section className={`hero${c.layout === "split" ? " hero--split" : ""}`}>
      {c.image && <img className="hero__img" src={c.image} alt="" fetchPriority="high" decoding="async" />}
      <div className="hero__content">
        {c.eyebrow && <span className="hero__eyebrow">{c.eyebrow}</span>}
        {c.heading && <h1 className="hero__title">{c.heading}</h1>}
        {c.subheading && <p className="hero__sub">{c.subheading}</p>}
        {c.cta_label && c.cta_href && (
          <Link prefetch={false} href={c.cta_href} className="btn btn--light">
            {c.cta_label}
          </Link>
        )}
      </div>
    </section>
  );
}

/** marquee: CSS-only looping strip (stops under prefers-reduced-motion, see globals.css) */
export function Marquee({ config: c }) {
  const list = c.items || [];
  if (!list.length) return null;
  // Two identical halves; the track slides by -50% for a seamless loop.
  const group = Array.from({ length: Math.max(2, Math.ceil(8 / list.length)) }, () => list).flat();
  return (
    <div className="strip">
      <p className="sr-only">{list.join(". ")}</p>
      <div className="strip__track" aria-hidden="true">
        {[0, 1].map((g) => (
          <div className="strip__group" key={g}>
            {group.map((t, i) => (
              <span className="strip__item" key={i}>
                {t}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** category_grid: 2 columns on mobile, 4 on desktop */
export function CategoryGrid({ config: c, categories }) {
  if (!categories.length) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={c.title} />
        <div className="cat-grid">
          {categories.map((cat) => (
            <Link prefetch={false} key={cat.slug} href={`/category/${cat.slug}`} className="cat-card">
              <div className="cat-card__media">{cat.image_url && <img src={cat.image_url} alt="" loading="lazy" decoding="async" />}</div>
              <div className="cat-card__name">{cat.name}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** product_grid: products already chosen by productsForSection(); "View all" only for a category source */
export function ProductSection({ config: c, products, categorySlug, tint }) {
  if (!products.length) return null;
  return (
    <section className={`section${tint ? " section--tint" : ""}`}>
      <div className="wrap">
        <SectionHead title={c.title} />
        <ProductGrid products={products} />
        {categorySlug && (
          <div className="section__foot">
            <Link prefetch={false} href={`/category/${categorySlug}`} className="btn btn--ghost">
              View all
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

/** banner: background image with heading, text and button */
export function Banner({ config: c }) {
  if (!c.image && !c.heading && !c.text) return null;
  return (
    <section className="banner">
      {c.image && <img className="banner__img" src={c.image} alt="" loading="lazy" decoding="async" />}
      <div className="banner__content">
        {c.heading && <h2 className="banner__title">{c.heading}</h2>}
        {c.text && <p style={{ whiteSpace: "pre-line" }}>{c.text}</p>}
        {c.cta_label && c.cta_href && (
          <Link prefetch={false} href={c.cta_href} className="btn btn--light">
            {c.cta_label}
          </Link>
        )}
      </div>
    </section>
  );
}

/** text: heading and body, line breaks kept. Can hold real testimonials added by the owner. */
export function TextBlock({ config: c }) {
  if (!c.body && !c.heading) return null;
  return (
    <section className="section">
      <div className="wrap text-block">
        <SectionHead title={c.heading} />
        {c.body && <p style={{ whiteSpace: "pre-line" }}>{c.body}</p>}
      </div>
    </section>
  );
}

/** gallery: client photos in a grid (2 columns on phones, 4 on computers). Hidden with no photos. */
export function ClientGallery({ config: c }) {
  const images = c.images || [];
  if (!images.length) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={c.title} />
        <ul className="client-grid" role="list">
          {images.map((src, i) => (
            <li key={src} className="client-grid__item">
              <img src={src} alt={`A House of Sarah client, photo ${i + 1} of ${images.length}`} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** reviews: real customer reviews added by the owner, as cards in a swipeable row. */
export function Reviews({ config: c }) {
  const items = c.items || [];
  if (!items.length) return null;
  return (
    <section className="section">
      <div className="wrap">
        <SectionHead title={c.title} />
        <ReviewsCarousel label={c.title || "Customer reviews"}>
          {items.map((r, i) => (
            <li key={i} className="review">
              <figure>
                <span className="review__mark" aria-hidden="true">
                  “
                </span>
                <blockquote className="review__text">{r.text}</blockquote>
                {r.name && <figcaption className="review__name">{r.name}</figcaption>}
              </figure>
            </li>
          ))}
        </ReviewsCarousel>
      </div>
    </section>
  );
}

/** whatsapp_cta: heading and text always; the button only if a WhatsApp number is set */
export function WhatsAppCta({ config: c, settings }) {
  const href = whatsappUrl(settings.whatsapp_number, settings.whatsapp_greeting);
  if (!href && !c.heading && !c.text) return null;
  return (
    <section className="section section--sky">
      <div className="wrap text-block">
        <SectionHead title={c.heading} />
        {c.text && <p style={{ whiteSpace: "pre-line" }}>{c.text}</p>}
        {href && (
          <a className="btn" href={href} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon /> {c.button_label || "Chat on WhatsApp"}
          </a>
        )}
      </div>
    </section>
  );
}

/* ---------- product cards (also used by shop / category / product pages) ---------- */

export function ProductCard({ product, eager = false }) {
  const [first, second] = product.images || [];
  return (
    <Link prefetch={false} href={`/products/${product.slug}`} className="product-card">
      <div className="product-card__media">
        {product.is_new && <span className="product-card__badge">New</span>}
        {first && <img src={first} alt={product.name} loading={eager ? "eager" : "lazy"} decoding="async" />}
        {second && <img src={second} alt="" loading="lazy" decoding="async" aria-hidden="true" />}
      </div>
      <div className="product-card__info">
        <h3 className="product-card__name">{product.name}</h3>
        <div className="product-card__price">{formatINR(product.price)}</div>
      </div>
    </Link>
  );
}

export function ProductGrid({ products, emptyText = "New pieces are coming soon." }) {
  if (!products.length) return <p className="empty">{emptyText}</p>;
  return (
    <div className="product-grid">
      {products.map((p, i) => (
        <ProductCard key={p.slug} product={p} eager={i < 4} />
      ))}
    </div>
  );
}
