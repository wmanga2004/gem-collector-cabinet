import { Search } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { filterProducts, foldText, formatPrice, products } from "../../lib/gem-catalog";

function Highlight({ text, query }: { text: string; query: string }) {
  const folded = foldText(text);
  const needle = foldText(query.trim());
  const at = needle ? folded.indexOf(needle) : -1;
  if (at < 0 || folded.length !== text.length) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + needle.length)}</mark>
      {text.slice(at + needle.length)}
    </>
  );
}

export function OrbitSearch({
  value,
  onChange,
  onOpen,
}: {
  value: string;
  onChange: (value: string) => void;
  onOpen: (index: number) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const results = value.trim() ? filterProducts("All pieces", value) : [];

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      const target = event.target;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement;
      if (event.key === "/" && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const choose = (id: string) => {
    const index = products.findIndex((item) => item.id === id);
    if (index >= 0) onOpen(index);
    setOpen(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected((value) => Math.min(results.length - 1, value + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected((value) => Math.max(0, value - 1));
    } else if (event.key === "Enter") {
      const hit = results[selected];
      if (hit) choose(hit.id);
    } else if (event.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div className="orbit-search">
      <label className="orbit-search-field">
        <Search size={15} strokeWidth={1.6} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={value}
          placeholder="Search the collection"
          aria-label="Search the collection"
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          onChange={(event) => {
            onChange(event.target.value);
            setSelected(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        <kbd>/</kbd>
      </label>
      {open && value.trim() !== "" && (
        <div className="orbit-results" role="listbox" aria-label="Matching pieces">
          {results.length === 0 ? (
            <p className="orbit-empty">No pieces match “{value.trim()}”.</p>
          ) : (
            results.map((item, i) => (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={i === selected}
                className={i === selected ? "on" : undefined}
                onMouseEnter={() => setSelected(i)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(item.id)}
              >
                <img src={item.image} alt="" width={36} height={36} />
                <span>
                  <strong>
                    <Highlight text={item.name} query={value} />
                  </strong>
                  <small>
                    {item.category} · {formatPrice(item.price)}
                  </small>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
