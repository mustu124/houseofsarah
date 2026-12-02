import { getAllProducts, getCategories } from "@/lib/data";

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

export default async function sitemap() {
  const [categories, products] = await Promise.all([getCategories(), getAllProducts()]);
  const pages = ["", "/shop", "/how-to-order", "/size-guide", "/contact"];
  return [
    ...pages.map((p) => ({ url: site + p })),
    ...categories.map((c) => ({ url: `${site}/category/${c.slug}` })),
    ...products.map((p) => ({ url: `${site}/products/${p.slug}` })),
  ];
}
