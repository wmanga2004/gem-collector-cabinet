import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { bagTotal, getProduct, products } from "./gem-catalog";

const STORAGE_KEY = "holly-saved";

function readSaved(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string" && getProduct(id) !== undefined);
  } catch {
    return [];
  }
}

type FavoritesContextValue = {
  ids: string[];
  add: (id: string) => void;
  remove: (id: string) => void;
  toggle: (id: string) => void;
  has: (id: string) => boolean;
  total: number;
  count: number;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const loaded = useRef(false);

  // Declared before the loading effect so the first run cannot overwrite storage with [].
  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Private browsing can refuse storage; the list still works for this visit.
    }
  }, [ids]);

  useEffect(() => {
    const saved = readSaved();
    setIds((current) => [...new Set([...saved, ...current])]);
    loaded.current = true;
  }, []);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      ids,
      add: (id) => setIds((previous) => (previous.includes(id) ? previous : [...previous, id])),
      remove: (id) => setIds((previous) => previous.filter((item) => item !== id)),
      toggle: (id) =>
        setIds((previous) =>
          previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
        ),
      has: (id) => ids.includes(id),
      total: bagTotal(ids),
      count: ids.length,
    }),
    [ids],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used within FavoritesProvider");
  return context;
}

export function useFavoriteProducts() {
  const { ids } = useFavorites();
  return products.filter((product) => ids.includes(product.id));
}
