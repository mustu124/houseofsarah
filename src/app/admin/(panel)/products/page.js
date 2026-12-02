"use client";

import { useAdmin } from "@/components/admin/AdminShell";
import ProductsTab from "@/components/admin/ProductsTab";

export default function AdminProductsPage() {
  const { sb, publish, notify } = useAdmin();
  return <ProductsTab sb={sb} publish={publish} notify={notify} />;
}
