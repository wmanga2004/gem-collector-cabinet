import { formatPrice, type Product } from "../../lib/gem-catalog";
import { THEMES } from "../../lib/themes";

/** A hinged CSS-3D display case: photo lid, velvet lining, a note card inside, wood-cream edges. */
export function GemCase({ product, index }: { product: Product; index: number }) {
  const theme = THEMES[product.theme];
  return (
    <div
      className="gcase"
      data-gem={index}
      style={{ "--spine": theme.bgDeep, "--lining": theme.esp, "--accent": theme.gold }}
      aria-label={`${product.name}, ${formatPrice(product.price)}`}
      role="img"
    >
      <div className="g3d">
        <div className="gf g-page">
          <small>{product.category}</small>
          <strong>{product.short}</strong>
          <p>{product.blurb}</p>
          <span>
            {formatPrice(product.price)} · Holly Gems
          </span>
        </div>
        <div className="gf g-front">
          <div className="g-cover">
            <img src={product.image} alt="" draggable={false} />
            <i className="g-crease" />
            <i className="g-sheen" />
          </div>
          <div className="g-inside">
            <span>HOLLY GEMS</span>
          </div>
        </div>
        <div className="gf g-back" />
        <div className="gf g-spine" />
        <div className="gf g-fore" />
        <div className="gf g-top" />
        <div className="gf g-bottom" />
      </div>
    </div>
  );
}
