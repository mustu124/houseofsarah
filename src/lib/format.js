const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 2999 -> "₹2,999" ; 125000 -> "₹1,25,000" (en-IN grouping) */
export function formatINR(amount) {
  return "₹" + inr.format(Math.round(Number(amount) || 0));
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Digits only, so "+91 98765 43210" -> "919876543210". */
export function waDigits(number) {
  return String(number || "").replace(/\D/g, "");
}

/** https://wa.me/<digits>?text=... or null when no number is set. */
export function whatsappUrl(number, text) {
  const digits = waDigits(number);
  if (!digits) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/**
 * The whole order as ONE WhatsApp message:
 *
 *   <greeting>
 *
 *   1. Pink Lemonade | Size: M | Qty: 1 | ₹2,999
 *   2. ...
 *
 *   Total: ₹X
 *
 *   Please confirm availability and payment details. Thank you!
 *
 * items: [{ name, price, qty, size }]. The amount on each line is the line
 * total (price × qty), so the lines add up to the Total.
 * greeting: from site_settings.whatsapp_greeting.
 */
export function buildOrderMessage({ items, greeting = "Hello House of Sarah!" }) {
  const lines = [String(greeting || "Hello!").trim(), ""];
  let total = 0;

  items.forEach((item, i) => {
    const lineTotal = item.price * item.qty;
    total += lineTotal;
    const parts = [`${i + 1}. ${item.name}`];
    if (item.size) parts.push(`Size: ${item.size}`);
    parts.push(`Qty: ${item.qty}`, formatINR(lineTotal));
    lines.push(parts.join(" | "));
  });

  lines.push("", `Total: ${formatINR(total)}`, "", "Please confirm availability and payment details. Thank you!");
  return lines.join("\n");
}
