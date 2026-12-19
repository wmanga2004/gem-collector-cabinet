import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { formatPrice, type Product } from "../../lib/gem-catalog";

export function FocusPanel({
  product,
  reading,
  saved,
  onRead,
  onAdd,
  onInquire,
  onClose,
  onPrev,
  onNext,
}: {
  product: Product;
  reading: boolean;
  saved: boolean;
  onRead: () => void;
  onAdd: () => void;
  onInquire: () => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <>
      <button type="button" className="focus-close" aria-label="Close" onClick={onClose}>
        <X size={18} />
      </button>

      <aside className="focus-panel" key={product.id} aria-live="polite">
        <p className="focus-eyebrow">{product.category} · Made to order</p>
        <h2>{product.name}</h2>
        <p className="focus-by">by Holly Gems · Emlenton, PA</p>
        <dl className="focus-meta">
          <div>
            <dt>Price</dt>
            <dd>{formatPrice(product.price)}</dd>
          </div>
          <div>
            <dt>Material</dt>
            <dd>{product.material}</dd>
          </div>
          <div>
            <dt>Lead time</dt>
            <dd>2–4 weeks</dd>
          </div>
        </dl>
        <p className="focus-note">{product.blurb}</p>
        <div className="focus-actions">
          <button type="button" className="pill-link solid" onClick={onRead}>
            {reading ? "Close the lid" : "Peek inside"}
          </button>
          <button
            type="button"
            className={saved ? "pill-link saved" : "pill-link"}
            onClick={onAdd}
            disabled={saved}
          >
            {saved ? (
              <>
                On your shelf <Check size={14} />
              </>
            ) : (
              "Add to shelf"
            )}
          </button>
          <button type="button" className="pill-link inquire" onClick={onInquire}>
            Inquire to buy
          </button>
          <Link to="/piece/$id" params={{ id: product.id }} className="focus-link">
            Full details →
          </Link>
        </div>
      </aside>

      <div className="focus-nav">
        <button type="button" aria-label="Previous piece" onClick={onPrev}>
          <ArrowLeft size={16} />
        </button>
        <button type="button" aria-label="Next piece" onClick={onNext}>
          <ArrowRight size={16} />
        </button>
      </div>
    </>
  );
}
