import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { bagTotal, products } from "./gem-catalog";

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
