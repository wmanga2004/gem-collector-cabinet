import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Heart, Mail, MessageCircle } from "lucide-react";
import { useEffect } from "react";
import { SiteChrome } from "../components/site-chrome";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_TEL,
  formatPrice,
  getProduct,
  productAt,
  products,
} from "../lib/gem-catalog";
import { useFavorites } from "../lib/favorites";
import { clearTheme } from "../lib/themes";

export const Route = createFileRoute("/piece/$id")({
  loader: ({ params }) => {
    const product = getProduct(params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.product.short ?? "Piece"} — Holly Gems` },
      {
        name: "description",
        content: loaderData?.product.blurb ?? "Handcrafted holly wood jewelry from Holly Gems.",
      },
    ],
  }),
  component: PiecePage,
});

function PiecePage() {
  const { product } = Route.useLoaderData();
  const { toggle, has } = useFavorites();
  const index = products.findIndex((item) => item.id === product.id);
  const prev = productAt(index - 1);
  const next = productAt(index + 1);
  const saved = has(product.id);
  const subject = encodeURIComponent(`Order: ${product.name}`);

  useEffect(() => {
    clearTheme();
  }, [product.id]);

  return (
    <SiteChrome>
      <article className="page pdp">
        <Link to="/" hash="collection" className="back-link">
          <ArrowLeft size={14} /> Collection
        </Link>

        <div className="pdp-grid">
          <div className="pdp-media">
            <img src={product.image} alt={product.name} width={900} height={900} />
          </div>

          <div className="pdp-info">
            <small>
              {String(index + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")} ·{" "}
              {product.category}
            </small>
            <h1>{product.name}</h1>
            <p className="pdp-price">{formatPrice(product.price)}</p>
            <p className="pdp-blurb">{product.blurb}</p>

            <dl className="spec-list">
              <div>
                <dt>Material</dt>
                <dd>{product.material}</dd>
              </div>
              <div>
                <dt>Details</dt>
                <dd>{product.detail}</dd>
              </div>
              <div>
                <dt>Lead time</dt>
                <dd>2–4 weeks for custom orders</dd>
              </div>
              <div>
                <dt>Finish</dt>
                <dd>Handmade · colors may vary</dd>
              </div>
            </dl>

            <div className="pdp-actions">
              <a className="pill-link solid" href={`sms:${CONTACT_PHONE_TEL}`}>
                <MessageCircle size={14} /> Inquire by text
              </a>
              <a className="pill-link" href={`mailto:${CONTACT_EMAIL}?subject=${subject}`}>
                <Mail size={14} /> Email
              </a>
              <button
                type="button"
                className="pill-link"
                aria-pressed={saved}
                onClick={() => toggle(product.id)}
              >
                {saved ? <Check size={14} /> : <Heart size={14} />} {saved ? "Saved" : "Save"}
              </button>
            </div>
            <p className="fine">Mention “{product.short}” and your color and chain or leather choice.</p>
          </div>
        </div>

        <nav className="pdp-nav" aria-label="More pieces">
          <Link to="/piece/$id" params={{ id: prev.id }}>
            <span>Previous</span>
            <strong>{prev.short}</strong>
          </Link>
          <Link to="/piece/$id" params={{ id: next.id }}>
            <span>Next</span>
            <strong>
              {next.short} <ArrowRight size={13} />
            </strong>
          </Link>
        </nav>
      </article>
    </SiteChrome>
  );
}
