"use client";

import { useAdmin } from "@/components/admin/AdminShell";
import CategoriesTab from "@/components/admin/CategoriesTab";

export default function AdminCategoriesPage() {
  const { sb, publish, notify } = useAdmin();
  return <CategoriesTab sb={sb} publish={publish} notify={notify} />;
}
