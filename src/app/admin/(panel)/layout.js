import AdminShell from "@/components/admin/AdminShell";

// Every page in this group requires a signed-in admin. /admin/login is outside it.
export default function PanelLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
