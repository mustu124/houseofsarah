import { getAllProducts, getCategories, getSettings } from "@/lib/data";
import { CartProvider } from "@/components/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

export default async function StoreLayout({ children }) {
  const [categories, products, settings] = await Promise.all([getCategories(), getAllProducts(), getSettings()]);

  // Small published price list baked into the page so the cart can show
  // current prices without asking the database.
  const cartCatalog = products.map((p) => ({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0] || "" }));

  return (
    <CartProvider catalog={cartCatalog}>
      <Header categories={categories} logoUrl={settings.logo_url} brandName={settings.brand_name} announcement={settings.announcement} />
      <main>{children}</main>
      <Footer settings={settings} categories={categories} />
      <CartDrawer />
    </CartProvider>
  );
}
