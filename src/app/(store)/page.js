import { getAllProducts, getCategories, getSections, getSettings, productsForSection, sectionCategory } from "@/lib/data";
import { Banner, CategoryGrid, ClientGallery, Hero, Marquee, ProductSection, Reviews, TextBlock, WhatsAppCta } from "@/components/Sections";

/** Home page: homepage_sections rendered in position order (already sorted by getSections). */
export default async function HomePage() {
  const [categories, products, sections, settings] = await Promise.all([getCategories(), getAllProducts(), getSections(), getSettings()]);

  if (!sections.length) {
    return (
      <div className="setup-note">
        <div>
          <span className="script">Coming soon</span>
          <p>Our shop is being set up. Please check back shortly.</p>
        </div>
      </div>
    );
  }

  let gridCount = 0;
  return (
    <>
      {sections.map((s) => {
        const c = s.config;
        switch (s.type) {
          case "hero":
            return <Hero key={s.id} config={c} />;
          case "marquee":
            return <Marquee key={s.id} config={c} />;
          case "category_grid":
            return <CategoryGrid key={s.id} config={c} categories={categories} />;
          case "product_grid":
            return (
              <ProductSection
                key={s.id}
                config={c}
                products={productsForSection(c, products)}
                categorySlug={sectionCategory(c)}
                tint={gridCount++ % 2 === 0}
              />
            );
          case "banner":
            return <Banner key={s.id} config={c} />;
          case "text":
            return <TextBlock key={s.id} config={c} />;
          case "gallery":
            return <ClientGallery key={s.id} config={c} />;
          case "reviews":
            return <Reviews key={s.id} config={c} />;
          case "whatsapp_cta":
            return <WhatsAppCta key={s.id} config={c} settings={settings} />;
          default:
            return null;
        }
      })}
    </>
  );
}
