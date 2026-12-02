import { notFound } from "next/navigation";
import { getAllProducts, getCategories } from "@/lib/data";
import { ProductGrid } from "@/components/Sections";
import CategoryFilters from "@/components/CategoryFilters";

// Built from the cached categories + catalogue, filtered in memory.
// Unknown slugs 404. A category added later in admin is rendered on first
// visit and then cached like the rest (dynamicParams defaults to true).

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = (await getCategories()).find((c) => c.slug === slug);
  if (!category) return { title: "Not found" };
  return {
    title: category.name,
    description: `Shop ${category.name} from House of Sarah. Order on WhatsApp.`,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

export default async function CategoryPage({ params }) {
  const { slug } = await params;
  const [categories, products] = await Promise.all([getCategories(), getAllProducts()]);
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const items = products.filter((p) => p.category === slug);

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>{category.name}</h1>
        {items.length > 0 && (
          <p>
            {items.length} {items.length === 1 ? "piece" : "pieces"}
          </p>
        )}
      </header>
      <CategoryFilters categories={categories} active={slug} />
      <div className="page-body">
        <ProductGrid products={items} emptyText="New pieces are coming soon." />
      </div>
    </div>
  );
}
