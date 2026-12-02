import { getAllProducts, getCategories } from "@/lib/data";
import { ProductGrid } from "@/components/Sections";
import CategoryFilters from "@/components/CategoryFilters";

export const metadata = { title: "Shop all" };

export default async function ShopPage() {
  const [categories, products] = await Promise.all([getCategories(), getAllProducts()]);
  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Shop all</h1>
        <p>{products.length} pieces</p>
      </header>
      <CategoryFilters categories={categories} active="all" />
      <div className="page-body">
        <ProductGrid products={products} />
      </div>
    </div>
  );
}
