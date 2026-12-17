import { useEffect, useState } from "react";
import { productAt } from "../../lib/gem-catalog";

/** Inline 3D case in the headline; flips to the next piece every 2.6 s, click to shuffle the ring. */
export function MiniGem({ onShuffle }: { onShuffle: () => void }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((value) => value + 1), 2600);
    return () => window.clearInterval(id);
  }, []);

  const product = productAt(index);

  return (
    <button type="button" className="mini-gem" onClick={onShuffle} aria-label="Shuffle the pieces">
      <span className="mini-gem-3d" key={index}>
        <img src={product.image} alt="" draggable={false} />
        <i />
      </span>
    </button>
  );
}
