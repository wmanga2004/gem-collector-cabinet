import { Heart } from "lucide-react";
import { useState, type Ref } from "react";
import { products } from "../../lib/gem-catalog";
import { useFavorites } from "../../lib/favorites";

export function ShelfMenu({
  ref,
  bump,
  onOpen,
}: {
  ref: Ref<HTMLButtonElement>;
  bump: number;
  onOpen: (index: number) => void;
}) {
  const { ids, count } = useFavorites();
  const [open, setOpen] = useState(false);
  const saved = products
    .map((product, index) => ({ product, index }))
    .filter(({ product }) => ids.includes(product.id));

  return (
    <div className="orbit-shelf">
      <button
        ref={ref}
        type="button"
        className="orbit-shelf-pill"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span>My Shelf</span>
        <b key={bump} className={bump > 0 ? "bump" : undefined}>
          {count}
        </b>
        <Heart size={15} strokeWidth={1.6} fill={count > 0 ? "currentColor" : "none"} />
      </button>
      {open && (
        <div className="orbit-shelf-menu">
          {saved.length === 0 ? (
            <p>Nothing saved yet. Open a piece and add it to your shelf.</p>
          ) : (
            <div className="orbit-shelf-grid">
              {saved.map(({ product, index }) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpen(index);
                  }}
                >
                  <img src={product.image} alt="" width={64} height={64} />
                  <span>{product.short}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
