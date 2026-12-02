"use client";

import { useAdmin } from "@/components/admin/AdminShell";
import SectionsTab from "@/components/admin/SectionsTab";

export default function AdminHomepagePage() {
  const { sb, publish, notify } = useAdmin();
  return <SectionsTab sb={sb} publish={publish} notify={notify} />;
}
