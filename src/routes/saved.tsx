import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, X } from "lucide-react";
import { useEffect, useState } from "react";
import { InquirySheet } from "../components/gem-orbit/inquiry-sheet";
import { SiteChrome } from "../components/site-chrome";
import { useFavoriteProducts, useFavorites } from "../lib/favorites";
import { formatPrice, type Product } from "../lib/gem-catalog";
import { clearTheme } from "../lib/themes";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "Saved pieces — Holly Gems" },
      { name: "description", content: "The Holly Gems pieces you've saved. Send an inquiry about any of them." },
    ],
  }),
  component: SavedPage,
});

function SavedPage() {
  const saved = useFavoriteProducts();
  const { remove } = useFavorites();
  const [inquiry, setInquiry] = useState<Product | null>(null);

  useEffect(() => {
    clearTheme();
  }, []);

  return (
    <SiteChrome>
      <div className="page narrow">
        <header className="page-head">
          <h1>Saved pieces</h1>
          <p>
            {saved.length === 0
              ? "Tap the heart or Wishlist on any piece and it will wait for you here."
              : "Inquire about any piece and the maker will text you to agree on a price and shipping."}
          </p>
        </header>

        {saved.length === 0 ? (
          <div className="saved-empty">
            <Heart size={28} strokeWidth={1.2} />
            <p>Nothing saved yet.</p>
            <div className="saved-empty-links">
              <Link className="pill-link solid" to="/">
                Browse the collection
              </Link>
              <Link className="pill-link" to="/shop">
                Showcase
              </Link>
            </div>
          </div>
        ) : (
          <ul className="saved-list">
            {saved.map((product) => (
              <li key={product.id} className="saved-item">
                <Link className="saved-thumb" to="/piece/$id" params={{ id: product.id }}>
                  <img src={product.image} alt="" />
                </Link>
                <div className="saved-info">
                  <Link to="/piece/$id" params={{ id: product.id }}>
                    {product.name}
                  </Link>
                  <small>
                    {product.category} · {product.material}
                  </small>
                  <strong>{formatPrice(product.price)}</strong>
                </div>
                <div className="saved-actions">
                  <button type="button" className="pill-link inquire" onClick={() => setInquiry(product)}>
                    Inquire
                  </button>
                  <button
                    type="button"
                    className="saved-remove"
                    aria-label={`Remove ${product.name} from saved`}
                    onClick={() => remove(product.id)}
                  >
                    <X size={16} strokeWidth={1.5} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {inquiry && <InquirySheet key={inquiry.id} product={inquiry} onClose={() => setInquiry(null)} />}
    </SiteChrome>
  );
}
