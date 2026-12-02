import "./globals.css";
import { fontVariables } from "@/lib/fonts";

// VERCEL_PROJECT_PRODUCTION_URL is set automatically by Vercel (it is not a key).
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

export const metadata = {
  metadataBase: new URL(site),
  title: { default: "House of Sarah", template: "%s | House of Sarah" },
  description: "House of Sarah, women's fashion. Browse the collection and order on WhatsApp.",
  openGraph: { siteName: "House of Sarah", type: "website", images: ["/hero/hero-desktop.webp"] },
};

export const viewport = { themeColor: "#FFFCEF" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
