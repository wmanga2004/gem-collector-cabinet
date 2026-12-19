import { ArrowRight } from "lucide-react";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { categories, filterProducts, formatPrice, productAt, products } from "../../lib/gem-catalog";
import { useFavorites } from "../../lib/favorites";
import { FocusPanel } from "./focus-panel";
import { GemCase } from "./gem-case";
import { InquirySheet } from "./inquiry-sheet";
import { MiniGem } from "./mini-gem";
import { OrbitEngine, type OrbitMode } from "./orbit-engine";
import { OrbitSearch } from "./orbit-search";
import { ShelfMenu } from "./shelf-menu";

const THROW_LINES = ["Nice throw.", "It always comes back.", "Gravity: optional."];

const chips = categories
  .filter((category) => category !== "All pieces")
  .map((category) => ({
    category,
    count: products.filter((product) => product.category === category).length,
  }))
  .filter((chip) => chip.count > 0);

export function OrbitHero({
  type,
  query,
  onType,
  onQuery,
}: {
  type: string;
  query: string;
  onType: (type: string) => void;
  onQuery: (query: string) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLButtonElement>(null);
  const engineRef = useRef<OrbitEngine | null>(null);
  const { add, has } = useFavorites();

  const [mode, setMode] = useState<OrbitMode>("orbit");
  const [focus, setFocus] = useState<number | null>(null);
  const [reading, setReading] = useState(true);
  const [hover, setHover] = useState<number | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [bump, setBump] = useState(0);
  const [inquiring, setInquiring] = useState(false);

  const activeIndexes = useMemo(() => {
    const ids = new Set(filterProducts(type, query).map((product) => product.id));
    return products.flatMap((product, index) => (ids.has(product.id) ? [index] : []));
  }, [type, query]);

  const say = (text: string) => setToast({ id: Date.now(), text });

  const openPiece = (index: number) => {
    if (focus === index) {
      setReading((value) => !value);
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    setFocus(index);
    setReading(true);
  };

  const stepFocus = (delta: number) => {
    if (focus === null || activeIndexes.length === 0) return;
    const at = activeIndexes.indexOf(focus);
    const next = activeIndexes[(at + delta + activeIndexes.length) % activeIndexes.length];
    if (next !== undefined) setFocus(next);
  };

  const flyToShelf = (index: number) => {
    const product = productAt(index);
    add(product.id);
    const from = engineRef.current?.rectOf(index);
    const to = shelfRef.current?.getBoundingClientRect();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!from || !to || reduced) {
      setBump((value) => value + 1);
      return;
    }
    const size = 120;
    const sx = from.left + from.width / 2 - size / 2;
    const sy = from.top + from.height / 2 - size / 2;
    const ex = to.left + to.width / 2 - size / 2;
    const ey = to.top + to.height / 2 - size / 2;
    const img = document.createElement("img");
    img.src = product.image;
    img.alt = "";
    img.className = "shelf-flyer";
    document.body.append(img);
    const flight = img.animate(
      [
        { transform: `translate(${sx}px, ${sy}px) rotate(0deg) scale(1)`, opacity: 1 },
        {
          transform: `translate(${(sx + ex) / 2}px, ${Math.min(sy, ey) - 160}px) rotate(-160deg) scale(.5)`,
          opacity: 1,
          offset: 0.55,
        },
        { transform: `translate(${ex}px, ${ey}px) rotate(-320deg) scale(.08)`, opacity: 0.7 },
      ],
      { duration: 900, easing: "cubic-bezier(.16,1,.3,1)" },
    );
    flight.onfinish = () => {
      img.remove();
      setBump((value) => value + 1);
    };
  };

  const onEngineOpen = useEffectEvent((index: number) => openPiece(index));
  const onEngineBackground = useEffectEvent(() => {
    if (focus !== null) setFocus(null);
  });
  const onEngineThrow = useEffectEvent(() => {
    say(THROW_LINES[Math.floor(Math.random() * THROW_LINES.length)] ?? "Nice throw.");
  });
  const onEngineHover = useEffectEvent((index: number | null) => setHover(index));

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const engine = new OrbitEngine(stage, tipRef.current, {
      onOpen: (index) => onEngineOpen(index),
      onBackground: () => onEngineBackground(),
      onThrow: () => onEngineThrow(),
      onHover: (index) => onEngineHover(index),
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setActive(products.map((_, index) => activeIndexes.includes(index)));
    if (focus !== null && !activeIndexes.includes(focus)) setFocus(null);
  }, [activeIndexes, focus]);

  useEffect(() => {
    engineRef.current?.setMode(mode);
  }, [mode]);

  useEffect(() => {
    engineRef.current?.setFocus(focus);
  }, [focus]);

  useEffect(() => {
    engineRef.current?.setReading(reading);
  }, [reading]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    setInquiring(false);
  }, [focus]);

  const onFocusKey = useEffectEvent((event: KeyboardEvent) => {
    if (inquiring) return;
    if (event.key === "Escape") setFocus(null);
    if (event.key === "ArrowRight") stepFocus(1);
    if (event.key === "ArrowLeft") stepFocus(-1);
  });

  useEffect(() => {
    if (focus === null) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => onFocusKey(event);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [focus]);

  const focused = focus === null ? null : productAt(focus);
  const hovered = hover === null ? null : productAt(hover);

  return (
    <section
      className="orbit-hero"
      data-mode={mode}
      data-focus={focus === null ? undefined : "true"}
      aria-label="Holly Gems collection in motion"
    >
      <div className="orbit-stage" ref={stageRef}>
        {products.map((product, index) => (
          <i key={`${product.id}-shadow`} className="gshadow" data-gem-shadow={index} />
        ))}
        {products.map((product, index) => (
          <GemCase key={product.id} product={product} index={index} />
        ))}
      </div>

      <div className={hovered ? "orbit-tip on" : "orbit-tip"} ref={tipRef} aria-hidden="true">
        {hovered && (
          <>
            <b>{hovered.short}</b> {formatPrice(hovered.price)}
          </>
        )}
      </div>

      <div className="orbit-top">
        <p className="orbit-count">
          <b>{products.length}</b> pieces · Handmade in <b>Emlenton, PA</b>
        </p>
        <OrbitSearch value={query} onChange={onQuery} onOpen={openPiece} />
        <ShelfMenu ref={shelfRef} bump={bump} onOpen={openPiece} />
      </div>

      <div className="orbit-copy">
        <h1>
          <span className="orbit-line">
            <span>Local Wood,</span>
          </span>
          <span className="orbit-line">
            <span>
              Every <MiniGem onShuffle={() => {
                engineRef.current?.shuffle();
                say("Pieces shuffled");
              }} /> Gem Unique.
            </span>
          </span>
        </h1>
        <p className="orbit-sub">Handcrafted American holly jewelry from Western Pennsylvania.</p>
        <button
          type="button"
          className="orbit-cta"
          onClick={() => setMode((value) => (value === "orbit" ? "grid" : "orbit"))}
        >
          {mode === "orbit" ? "View Collection" : "Back to Orbit"} <ArrowRight size={15} />
        </button>
        <div className="orbit-chips" role="group" aria-label="Filter by category">
          {chips.map(({ category, count }) => (
            <button
              key={category}
              type="button"
              aria-pressed={type === category}
              onClick={() => onType(type === category ? "All pieces" : category)}
            >
              {category} <span>{count}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="orbit-hints">
        <b>Drag</b> to throw · <b>Scroll</b> to spin · <b>Click</b> to open
      </p>

      <div className="orbit-switch" role="group" aria-label="Layout">
        <button type="button" aria-pressed={mode === "orbit"} onClick={() => setMode("orbit")}>
          Orbit
        </button>
        <button type="button" aria-pressed={mode === "grid"} onClick={() => setMode("grid")}>
          Grid
        </button>
      </div>

      {focused && focus !== null && (
        <FocusPanel
          product={focused}
          reading={reading}
          saved={has(focused.id)}
          onRead={() => setReading((value) => !value)}
          onAdd={() => flyToShelf(focus)}
          onInquire={() => setInquiring(true)}
          onClose={() => setFocus(null)}
          onPrev={() => stepFocus(-1)}
          onNext={() => stepFocus(1)}
        />
      )}

      {focused && inquiring && (
        <InquirySheet key={focused.id} product={focused} onClose={() => setInquiring(false)} />
      )}

      {toast && (
        <p className="orbit-toast" key={toast.id} role="status">
          {toast.text}
        </p>
      )}
    </section>
  );
}
