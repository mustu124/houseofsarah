import { getSettings } from "@/lib/data";
import CartView from "@/components/CartView";

export const metadata = { title: "Your bag", robots: { index: false } };

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <div className="wrap">
      <header className="page-head">
        <h1>Your bag</h1>
      </header>
      <CartView whatsappNumber={settings.whatsapp_number} greeting={settings.whatsapp_greeting} freeGiftThreshold={settings.free_gift_threshold} />
    </div>
  );
}
