import ProductForm from "@/components/admin/ProductForm";

// The page is only a shell; the product is loaded in the browser after the
// admin signs in. No ids are known at build time, so each id's shell is
// rendered once on first visit and then cached.
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export default async function EditProductPage({ params }) {
  const { id } = await params;
  return <ProductForm id={id} />;
}
