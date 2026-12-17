import { Link } from "@tanstack/react-router";
import { formatPrice, type Product } from "../lib/gem-catalog";

export function PieceTile({ product, index }: { product: Product; index: number }) {
  return (
    <Link
      to="/piece/$id"
      params={{ id: product.id }}
      className="piece-tile"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}
    >
      <div className="piece-media">
        <img src={product.image} alt={product.name} loading={index < 4 ? "eager" : "lazy"} />
        {product.neu && <span className="piece-flag">New</span>}
      </div>
      <h3>{product.name}</h3>
      <p>
        {product.category} · {product.material}
      </p>
      <div className="piece-foot">
        <b>{formatPrice(product.price)}</b>
        <span>Inquire</span>
      </div>
    </Link>
  );
}
