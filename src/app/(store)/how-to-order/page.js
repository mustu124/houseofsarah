import Link from "next/link";

export const metadata = { title: "How to order" };

export default function HowToOrderPage() {
  return (
    <div className="wrap">
      <header className="page-head">
        <h1>How to order</h1>
      </header>
      <div className="prose">
        <ol>
          <li>Browse the collection and open any piece you like.</li>
          <li>
            Choose your size (see the <Link href="/size-guide">size guide</Link>) and tap <strong>Add to bag</strong>.
          </li>
          <li>
            When you are ready, open your bag and tap <strong>Place order on WhatsApp</strong>. WhatsApp opens with your whole bag written out
            as one message. Press send.
          </li>
          <li>We reply on WhatsApp to confirm availability, shipping and payment. We ship PAN India.</li>
        </ol>
        <p>There is no payment and no account on this website. Your bag is saved only in this browser.</p>
        <p style={{ marginTop: 32 }}>
          <Link href="/shop" className="btn">
            Shop the collection
          </Link>
        </p>
      </div>
    </div>
  );
}
