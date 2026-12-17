import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MessageCircle } from "lucide-react";
import { useEffect } from "react";
import { SiteChrome } from "../components/site-chrome";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_TEL,
  formatPrice,
  products,
} from "../lib/gem-catalog";
import { clearTheme } from "../lib/themes";

export const Route = createFileRoute("/order")({
  head: () => ({
    meta: [
      { title: "How to buy — Holly Gems" },
      {
        name: "description",
        content:
          "Text or email to order Holly Gems. Choose chain or leather, tell us your colors, and allow 2–4 weeks for custom orders.",
      },
    ],
  }),
  component: OrderPage,
});

const steps = [
  ["Pick a piece", "Browse the collection and note the piece and price you like."],
  ["Text or email us", "Tell us the piece, preferred colors, and chain or leather."],
  ["We make it", "Custom orders take 2–4 weeks. Shipping is confirmed with your order."],
] as const;

function OrderPage() {
  useEffect(() => {
    clearTheme();
  }, []);

  return (
    <SiteChrome>
      <div className="page narrow">
        <header className="page-head">
          <h1>How to buy</h1>
          <p>There is no cart. Every piece is made to order, so you order by text or email.</p>
        </header>

        <ol className="steps">
          {steps.map(([title, text], index) => (
            <li key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>

        <section id="contact" className="contact-cards">
          <a className="contact-card" href={`sms:${CONTACT_PHONE_TEL}`}>
            <MessageCircle size={18} strokeWidth={1.4} />
            <strong>Text to order</strong>
            <span>{CONTACT_PHONE}</span>
          </a>
          <a className="contact-card" href={`mailto:${CONTACT_EMAIL}`}>
            <Mail size={18} strokeWidth={1.4} />
            <strong>Email to order</strong>
            <span>{CONTACT_EMAIL}</span>
          </a>
        </section>

        <section className="price-block">
          <h2>Price list</h2>
          <ul className="price-list">
            {products.map((product) => (
              <li key={product.id}>
                <Link to="/piece/$id" params={{ id: product.id }}>
                  {product.name}
                </Link>
                <strong>{formatPrice(product.price)}</strong>
              </li>
            ))}
          </ul>
          <p className="fine">2 pieces 10% off · 3 pieces 15% off · Colors may vary</p>
        </section>
      </div>
    </SiteChrome>
  );
}
