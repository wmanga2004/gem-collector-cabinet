import { Link } from "@tanstack/react-router";
import { formatPrice, products } from "../lib/gem-catalog";

/** Thin scrolling strip of the catalog, in the spirit of an auction-activity ticker. */
export function PieceTicker() {
  const loop = [...products, ...products];
  return (
    <div className="ticker" aria-label="Pieces in the collection">
      <span className="ticker-label">
        <i aria-hidden="true" /> Pieces
      </span>
      <div className="ticker-window">
        <div className="ticker-track">
          {loop.map((product, index) => (
            <Link
              key={`${product.id}-${index}`}
              to="/piece/$id"
              params={{ id: product.id }}
              className="ticker-item"
              tabIndex={index < products.length ? 0 : -1}
              aria-hidden={index >= products.length}
            >
              <img src={product.image} alt="" width={18} height={18} loading="lazy" />
              <span>{product.short}</span>
              <b>{formatPrice(product.price)}</b>
              <small>Made to order</small>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
