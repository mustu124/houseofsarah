"use client";

import { useAdmin } from "@/components/admin/AdminShell";
import SettingsTab from "@/components/admin/SettingsTab";

export default function AdminSettingsPage() {
  const { sb, publish, notify } = useAdmin();
  return <SettingsTab sb={sb} publish={publish} notify={notify} />;
}
