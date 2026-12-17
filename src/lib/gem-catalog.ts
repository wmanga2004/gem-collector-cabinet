import type { ThemeName } from "./themes";

export interface Product {
  id: string;
  name: string;
  short: string;
  words: string[];
  category: string;
  material: string;
  detail: string;
  blurb: string;
  price: number;
  image: string;
  theme: ThemeName;
  neu?: boolean;
}

/** Visual order: alternate wood flats and black studio shots for richer grids. */
export const products: Product[] = [
  {
    id: "heart-pendant",
    name: "Heart Pendant Necklace",
    short: "Heart Pendant",
    words: ["Heart", "Pendant"],
    category: "Necklaces",
    material: "American holly or hemp wood",
    detail: "Available with chain or leather cord",
    blurb: "Heart pendant on chain or leather. Colors vary — each gem is one of a kind.",
    price: 25,
    image: "/products/heart-pendants-sq.jpg",
    theme: "Rose",
    neu: true,
  },
  {
    id: "signature-necklace",
    name: "Signature Pendant Necklace",
    short: "Signature",
    words: ["Signature"],
    category: "Necklaces",
    material: "Polished local wood gem",
    detail: "Chain or leather · colors vary by piece",
    blurb: "Signature pendant necklace. Chain or leather · colors vary by piece.",
    price: 25,
    image: "/products/signature-sq.jpg",
    theme: "Ember",
  },
  {
    id: "cabochon-pendant",
    name: "Cabochon Pendant",
    short: "Cabochon",
    words: ["Cabochon"],
    category: "Cabochons",
    material: "Handcrafted holly wood cabochon",
    detail: "Order with chain or leather",
    blurb: "Handcrafted holly cabochon pendant. Order with chain or leather cord.",
    price: 26.5,
    image: "/products/cabochons-sq.jpg",
    theme: "Olive",
  },
  {
    id: "earrings",
    name: "Handcrafted Earrings",
    short: "Earrings",
    words: ["Earrings"],
    category: "Earrings",
    material: "American holly wood",
    detail: "Matching pairs · colors will vary",
    blurb: "Matching handcrafted earrings. Color pairs will vary.",
    price: 25,
    image: "/products/earrings-sq.jpg",
    theme: "Lavender",
    neu: true,
  },
  {
    id: "silver-wrapped",
    name: "Sterling Silver Wrapped Necklace",
    short: "Silver Wrap",
    words: ["Silver", "Wrap"],
    category: "Necklaces",
    material: "Wood gem with sterling silver wrap",
    detail: "Chain or leather cord",
    blurb: "Wood gem with sterling silver wrap. Available with chain or leather.",
    price: 35,
    image: "/products/silver-oval-sq.jpg",
    theme: "Glacier",
  },
  {
    id: "watch-band",
    name: "Smartwatch Band",
    short: "Watch Band",
    words: ["Watch", "Band"],
    category: "Watch bands",
    material: "Layered wood gem beads",
    detail: "Can be made for any watch",
    blurb: "Smartwatch band of layered wood gems. Can be made for any watch.",
    price: 50,
    image: "/products/watch-bands-sq.jpg",
    theme: "Navy",
    neu: true,
  },
  {
    id: "stretch-bracelet",
    name: "Stretch Bracelet",
    short: "Stretch",
    words: ["Stretch"],
    category: "Bracelets",
    material: "Multiple wood gems on stretch cord",
    detail: "Colors vary · made to order",
    blurb: "Stretch bracelet with multiple gems. Colors vary · made to order.",
    price: 45,
    image: "/products/stretch-bands-sq.jpg",
    theme: "Burgundy",
  },
  {
    id: "metal-bracelet",
    name: "Metal Bracelet with Gem",
    short: "Metal Band",
    words: ["Metal", "Band"],
    category: "Bracelets",
    material: "Metal band with wood gem accent",
    detail: "Handmade in Western Pennsylvania",
    blurb: "Metal bracelet with wood gem accent. Handmade in Western Pennsylvania.",
    price: 25,
    image: "/products/creations-bust-sq.jpg",
    theme: "Sandstone",
  },
];

export const categories = [
  "All pieces",
  "Necklaces",
  "Earrings",
  "Bracelets",
  "Watch bands",
  "Cabochons",
] as const;

export const CONTACT_EMAIL = "candkhollygems@gmail.com";
export const CONTACT_PHONE = "412-287-5458";
export const CONTACT_PHONE_TEL = "+14122875458";

export function getProduct(id: string): Product | undefined {
  return products.find((item) => item.id === id);
}

/** Wraps around the catalog, so previous/next and carousels never run off either end. */
export function productAt(index: number): Product {
  const item = products[((index % products.length) + products.length) % products.length];
  if (!item) throw new Error("The product catalog is empty");
  return item;
}

/** Lowercase and strip accents so "cafe" finds "café". */
export function foldText(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function filterProducts(category: string, query: string): Product[] {
  const normalizedQuery = foldText(query.trim());
  return products.filter(
    (item) =>
      (category === "All pieces" || item.category === category) &&
      foldText(`${item.name} ${item.material} ${item.detail} ${item.category}`).includes(
        normalizedQuery,
      ),
  );
}

export const sortKeys = ["featured", "price-asc", "price-desc"] as const;
export type SortKey = (typeof sortKeys)[number];

export const sortLabels: Record<SortKey, string> = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

/** Returns a new array; "featured" keeps the curated catalog order. */
export function sortProducts(list: readonly Product[], sort: SortKey): Product[] {
  if (sort === "price-asc") return list.toSorted((a, b) => a.price - b.price);
  if (sort === "price-desc") return list.toSorted((a, b) => b.price - a.price);
  return [...list];
}

/** Accepts anything from a URL and falls back to safe defaults. */
export function normalizeCatalogSearch(input: { type?: unknown; sort?: unknown; q?: unknown }): {
  type: string;
  sort: SortKey;
  q: string;
} {
  const type = categories.find((item) => item === input.type) ?? "All pieces";
  const sort = sortKeys.find((item) => item === input.sort) ?? "featured";
  const q = typeof input.q === "string" ? input.q.slice(0, 80) : "";
  return { type, sort, q };
}

export function bagTotal(ids: string[]): number {
  return products
    .filter((item) => ids.includes(item.id))
    .reduce((total, item) => total + item.price, 0);
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price);
}

/** @deprecated */
export const gemstones = products;
/** @deprecated */
export function filterGemstones(variety: string, query: string): Product[] {
  const mapped =
    variety === "All gemstones" || variety === "All pieces" ? "All pieces" : variety;
  return filterProducts(mapped, query);
}
export type Gemstone = Product;
