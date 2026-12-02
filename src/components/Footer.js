import Link from "next/link";
import { whatsappUrl } from "@/lib/format";
import { HELP_LINKS } from "@/lib/links";
import { WhatsAppIcon } from "./Icons";

export default function Footer({ settings, categories }) {
  const wa = whatsappUrl(settings.whatsapp_number, settings.whatsapp_greeting);
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="wrap footer__grid">
        <div>
          <div className="footer__logo">
            {settings.logo_url ? (
              <img src={settings.logo_url} alt={settings.brand_name} width="700" height="395" loading="lazy" decoding="async" />
            ) : (
              <span className="wordmark">{settings.brand_name}</span>
            )}
          </div>
          {settings.footer_text && <p style={{ whiteSpace: "pre-line" }}>{settings.footer_text}</p>}
          {settings.contact_hours && <p style={{ whiteSpace: "pre-line" }}>{settings.contact_hours}</p>}
          {settings.contact_phone && (
            <p>
              <a href={`tel:${settings.contact_phone.replace(/[^\d+]/g, "")}`}>{settings.contact_phone}</a>
            </p>
          )}
          {settings.contact_email && (
            <p>
              <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>
            </p>
          )}
          {wa && (
            <a className="wa-btn" href={wa} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
          )}
        </div>
        <div>
          <h3>Shop</h3>
          <ul>
            <li>
              <Link prefetch={false} href="/shop">Shop all</Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link prefetch={false} href={`/category/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Help</h3>
          <ul>
            {HELP_LINKS.map((l) => (
              <li key={l.href}>
                <Link prefetch={false} href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        {settings.instagram_url && (
          <div>
            <h3>Follow</h3>
            <ul>
              <li>
                <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
      <div className="wrap footer__bottom">
        © {year} {settings.brand_name}. All rights reserved.
      </div>
    </footer>
  );
}
