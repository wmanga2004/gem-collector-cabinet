import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { formatPrice, productAt, products } from "../lib/gem-catalog";
import { useFavorites } from "../lib/favorites";
import { applyTheme } from "../lib/themes";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function ProductTheatre({ initialId }: { initialId?: string | undefined }) {
  const start = Math.max(0, products.findIndex((item) => item.id === initialId));
  const [index, setIndex] = useState(start === -1 ? 0 : start);
  const [dir, setDir] = useState(1);
  const [ready, setReady] = useState(false);
  const lastStep = useRef(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const autoplay = useRef<number | null>(null);
  const { add, count, total, has } = useFavorites();
  const item = productAt(index);

  const stopAuto = () => {
    if (autoplay.current) {
      window.clearInterval(autoplay.current);
      autoplay.current = null;
    }
  };

  const go = (next: number) => {
    if (next < 0 || next >= products.length || next === index) return;
    stopAuto();
    setDir(next > index ? 1 : -1);
    setIndex(next);
    applyTheme(productAt(next).theme);
  };

  const step = (delta: number) => {
    go(Math.min(products.length - 1, Math.max(0, index + delta)));
  };

  useEffect(() => {
    applyTheme(item.theme, true);
    requestAnimationFrame(() => setReady(true));
    autoplay.current = window.setInterval(() => {
      setIndex((current) => {
        const next = (current + 1) % products.length;
        setDir(1);
        applyTheme(productAt(next).theme);
        return next;
      });
    }, 4800);
    return () => stopAuto();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    const rail = railRef.current;
    const pill = pillRef.current;
    if (!track || !rail || !pill) return;
    const thumb = track.children.item(index);
    if (!(thumb instanceof HTMLElement)) return;
    const thumbCenter = thumb.offsetLeft + thumb.offsetWidth / 2;
    const view = rail.clientWidth;
    const max = Math.max(0, track.scrollWidth - view);
    const offset = Math.min(max, Math.max(0, thumbCenter - view / 2));
    track.style.transform = `translateX(${-offset}px)`;
    pill.style.transform = `translateX(${thumb.offsetLeft - offset}px)`;
  }, [index]);

  useEffect(() => {
    const onWheel = (event: WheelEvent) => {
      if (window.matchMedia("(max-width: 820px)").matches) return;
      event.preventDefault();
      stopAuto();
      let dy = event.deltaY;
      if (event.deltaMode === 1) dy *= 33;
      if (event.deltaMode === 2) dy *= window.innerHeight;
      const delta = Math.sign(dy) || 1;
      const now = performance.now();
      if (now - lastStep.current < 900) return;
      lastStep.current = now;
      step(delta);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "ArrowRight") step(1);
      if (event.key.toLowerCase() === "b") add(item.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section className={ready ? "theatre ready" : "theatre"} data-dir={dir}>
      <div className="theatre-glow" aria-hidden="true" />

      <aside className="theatre-acct rv" style={{ transitionDelay: "0.15s" }}>
        <div className="hex">
          <img src={item.image} alt="" />
        </div>
        <div>
          <small>Studio pieces</small>
          <strong>{products.length}</strong>
        </div>
        <span className="gold-pill">HANDMADE</span>
      </aside>

      <aside className="theatre-panel rv" style={{ transitionDelay: "0.22s" }}>
        <p className="theatre-kicker">JEWELRY</p>
        <div className="theatre-head">
          <div className="hex num">{pad(index + 1)}</div>
          <div>
            <h1 key={item.id} className="theatre-title">
              {item.short}
            </h1>
            <p className="theatre-sub">
              {item.category.toUpperCase()} · {item.material.toUpperCase()}
            </p>
          </div>
        </div>
        <ul className="theatre-feats">
          <li>
            <span className="hex mini">W</span>
            <div>
              <b>Local holly wood</b>
              <small>MATERIAL</small>
            </div>
          </li>
          <li>
            <span className="hex mini">S</span>
            <div>
              <b>Made to order</b>
              <small>STUDIO</small>
            </div>
          </li>
          <li>
            <span className="hex mini">V</span>
            <div>
              <b>Veteran owned</b>
              <small>EMLENTON PA</small>
            </div>
          </li>
        </ul>
        <Link className="theatre-pdp" to="/piece/$id" params={{ id: item.id }}>
          View details →
        </Link>
      </aside>

      <div className="theatre-giant" aria-hidden="true" key={item.id}>
        {item.words.map((word) => (
          <span key={word}>{word}</span>
        ))}
      </div>

      <div className="theatre-stage">
        <div className="theatre-shadow" />
        <div className="theatre-stack">
          {products.map((product, i) => (
            <div key={product.id} className={i === index ? "theatre-shoe on" : "theatre-shoe"}>
              <img src={product.image} alt={product.name} />
            </div>
          ))}
        </div>
      </div>

      <div className="theatre-sel rv" style={{ transitionDelay: "0.35s" }}>
        <button type="button" className="theatre-arrow" aria-label="Previous" onClick={() => step(-1)}>
          ‹
        </button>
        <div className="theatre-rail" ref={railRef}>
          <div className="theatre-pill" ref={pillRef}>
            <i />
            <span>Select</span>
          </div>
          <div className="theatre-track" ref={trackRef}>
            {products.map((product, i) => (
              <button
                key={product.id}
                type="button"
                className={i === index ? "theatre-thumb on" : "theatre-thumb"}
                aria-label={product.short}
                onClick={() => go(i)}
              >
                {product.neu ? <span className="dot" /> : null}
                <span className="disc">
                  <img src={product.image} alt="" />
                </span>
              </button>
            ))}
          </div>
        </div>
        <button type="button" className="theatre-arrow" aria-label="Next" onClick={() => step(1)}>
          ›
        </button>
      </div>

      <p className="theatre-desc rv" style={{ transitionDelay: "0.4s" }}>
        {item.blurb}
      </p>

      <div className="theatre-actions rv" style={{ transitionDelay: "0.48s" }}>
        <Link className="act" to="/piece/$id" params={{ id: item.id }}>
          <span className="key">X</span> Details
        </Link>
        <button type="button" className="act" onClick={() => add(item.id)}>
          <span className="key">Y</span> {has(item.id) ? "Saved" : "Wishlist"}
        </button>
        <button type="button" className="act primary" onClick={() => add(item.id)}>
          <span className="key">
            B{count > 0 ? <em>{count}</em> : null}
          </span>
          Add · {formatPrice(item.price)}
        </button>
      </div>

      <div className="theatre-ship rv" style={{ transitionDelay: "0.52s" }}>
        <div className="bar">
          <div className="fill" style={{ width: `${Math.min(100, (count / 3) * 100)}%` }} />
        </div>
        <span>
          {count} saved · {formatPrice(total)} · {count >= 3 ? "15% off 3 pieces" : "3 pieces gets 15% off"}
        </span>
      </div>
    </section>
  );
}
