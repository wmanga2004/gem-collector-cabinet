export interface Gemstone {
  id: string;
  name: string;
  variety: string;
  origin: string;
  carats: number;
  cut: string;
  price: number;
  imagePosition: string;
}

// Illustrative catalog, not verified inventory or an offer for sale.
export const gemstones: Gemstone[] = [
  { id: "sapphire", name: "Ceylon Blue Sapphire", variety: "Sapphire", origin: "Sri Lanka", carats: 2.34, cut: "Oval cut", price: 1850, imagePosition: "0% 0%" },
  { id: "emerald", name: "Colombian Emerald", variety: "Emerald", origin: "Colombia", carats: 1.82, cut: "Emerald cut", price: 2400, imagePosition: "100% 0%" },
  { id: "ruby", name: "Crimson Ruby", variety: "Ruby", origin: "Mozambique", carats: 1.56, cut: "Cushion cut", price: 2100, imagePosition: "0% 100%" },
  { id: "tourmaline", name: "Rose Pink Tourmaline", variety: "Tourmaline", origin: "Brazil", carats: 3.12, cut: "Oval cut", price: 780, imagePosition: "100% 100%" },
];

export function filterGemstones(variety: string, query: string): Gemstone[] {
  const normalizedQuery = query.trim().toLowerCase();
  return gemstones.filter((gem) =>
    (variety === "All gemstones" || gem.variety === variety) &&
    `${gem.name} ${gem.origin} ${gem.cut}`.toLowerCase().includes(normalizedQuery),
  );
}

export function bagTotal(ids: string[]): number {
  return gemstones.filter((gem) => ids.includes(gem.id)).reduce((total, gem) => total + gem.price, 0);
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(price);
}