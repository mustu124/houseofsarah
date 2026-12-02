import { getSettings } from "@/lib/data";
import { whatsappUrl } from "@/lib/format";
import { WhatsAppIcon } from "@/components/Icons";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const s = await getSettings();
  const wa = whatsappUrl(s.whatsapp_number, s.whatsapp_greeting);
  const nothing = !wa && !s.contact_phone && !s.contact_email && !s.contact_hours;

  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Contact</h1>
      </header>
      <div className="prose" style={{ textAlign: "center" }}>
        {nothing && <p>Contact details are coming soon.</p>}
        {s.contact_hours && (
          <>
            <h2>Hours</h2>
            <p style={{ whiteSpace: "pre-line" }}>{s.contact_hours}</p>
          </>
        )}
        {s.contact_phone && (
          <>
            <h2>Phone</h2>
            <p>
              <a href={`tel:${s.contact_phone.replace(/[^\d+]/g, "")}`}>{s.contact_phone}</a>
            </p>
          </>
        )}
        {s.contact_email && (
          <>
            <h2>Email</h2>
            <p>
              <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a>
            </p>
          </>
        )}
        {wa && (
          <p style={{ marginTop: 32 }}>
            <a className="btn" href={wa} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> Chat on WhatsApp
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
