import "./admin.css";

// Hidden from search engines (also disallowed in robots.txt and sent as an
// X-Robots-Tag header from next.config.mjs).
export const metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }) {
  return children;
}
