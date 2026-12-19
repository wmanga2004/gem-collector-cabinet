import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatPrice, productAt, products, type Product } from "../lib/gem-catalog";
import { useFavorites } from "../lib/favorites";
import { applyTheme } from "../lib/themes";
import { InquirySheet } from "./gem-orbit/inquiry-sheet";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function ProductTheatre({ initialId }: { initialId?: string | undefined }) {
  const start = products.findIndex((item) => item.id === initialId);
  const [index, setIndex] = useState(Math.max(0, start));
  const [inquiry, setInquiry] = useState<Product | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const { toggle, has } = useFavorites();
  const item = productAt(index);
  const saved = has(item.id);

  const go = (next: number) => {
    if (next < 0 || next >= products.length || next === index) return;
    setIndex(next);
    applyTheme(productAt(next).theme);
  };

  useEffect(() => {
    applyTheme(productAt(Math.max(0, start)).theme, true);
  }, [start]);

  useEffect(() => {
    const rail = railRef.current;
    const thumb = rail?.children.item(index);
    if (!rail || !(thumb instanceof HTMLElement)) return;
    const left = thumb.offsetLeft - (rail.clientWidth - thumb.offsetWidth) / 2;
    rail.scrollTo({ left, behavior: "smooth" });
  }, [index]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (inquiry) return;
      if (event.key === "ArrowLeft") go(index - 1);
      if (event.key === "ArrowRight") go(index + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section className="showcase">
      <div className="showcase-main">
        <div className="showcase-media">
          {products.map((product, i) => (
            <img
              key={product.id}
              className={i === index ? "on" : undefined}
              src={product.image}
              alt={i === index ? product.name : ""}
            />
          ))}
        </div>

        <div className="showcase-info" key={item.id}>
          <p className="showcase-kicker">{item.category}</p>
          <h1 className="showcase-title">{item.name}</h1>
          <p className="showcase-material">{item.material}</p>
          <p className="showcase-price">{formatPrice(item.price)}</p>
          <p className="showcase-desc">{item.blurb}</p>

          <div className="showcase-actions">
            <button type="button" className="showcase-btn primary" onClick={() => setInquiry(item)}>
              Inquire about this piece
            </button>
            <button
              type="button"
              className="showcase-btn"
              aria-pressed={saved}
              onClick={() => toggle(item.id)}
            >
              <Heart size={16} strokeWidth={1.6} fill={saved ? "currentColor" : "none"} />
              {saved ? "Saved" : "Save"}
            </button>
          </div>
          <Link className="showcase-details" to="/piece/$id" params={{ id: item.id }}>
            View details →
          </Link>
          <p className="showcase-note">
            No payment online. The maker texts you to agree on price and shipping.
          </p>
        </div>
      </div>

      <nav className="showcase-picker" aria-label="Pieces">
        <button
          type="button"
          className="showcase-arrow"
          aria-label="Previous piece"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="showcase-rail" ref={railRef}>
          {products.map((product, i) => (
            <button
              key={product.id}
              type="button"
              className={i === index ? "showcase-thumb on" : "showcase-thumb"}
              aria-label={product.short}
              aria-current={i === index ? "true" : undefined}
              onClick={() => go(i)}
            >
              <img src={product.image} alt="" />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="showcase-arrow"
          aria-label="Next piece"
          disabled={index === products.length - 1}
          onClick={() => go(index + 1)}
        >
          <ChevronRight size={18} />
        </button>
        <span className="showcase-count">
          {pad(index + 1)} / {pad(products.length)}
        </span>
      </nav>

      {inquiry && <InquirySheet key={inquiry.id} product={inquiry} onClose={() => setInquiry(null)} />}
    </section>
  );
}
