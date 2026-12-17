import { describe, expect, it } from "vitest";
import {
  bagTotal,
  filterProducts,
  getProduct,
  normalizeCatalogSearch,
  productAt,
  products,
  sortProducts,
} from "../lib/gem-catalog";

describe("holly gems catalog", () => {
  it("shows only the selected category", () => {
    expect(filterProducts("Watch bands", "").map((item) => item.id)).toEqual(["watch-band"]);
  });
  it("lets shoppers search by material", () => {
    expect(filterProducts("All pieces", "sterling").map((item) => item.id)).toEqual([
      "silver-wrapped",
    ]);
  });
  it("ignores accents and case in search", () => {
    expect(filterProducts("All pieces", "STÉRLING").map((item) => item.id)).toEqual([
      "silver-wrapped",
    ]);
  });
  it("adds each unique piece's price once", () => {
    expect(bagTotal(["heart-pendant", "watch-band", "heart-pendant"])).toBe(75);
    expect(bagTotal([])).toBe(0);
  });
  it("sorts by price without changing the catalog order", () => {
    const original = products.map((item) => item.id);
    const prices = sortProducts(products, "price-asc").map((item) => item.price);
    expect(prices).toEqual(prices.toSorted((a, b) => a - b));
    expect(sortProducts(products, "price-desc").at(0)?.price).toBe(50);
    expect(sortProducts(products, "featured").map((item) => item.id)).toEqual(original);
    expect(products.map((item) => item.id)).toEqual(original);
  });
  it("falls back to safe defaults for bad URL values", () => {
    expect(normalizeCatalogSearch({ type: "Nope", sort: 3, q: 7 })).toEqual({
      type: "All pieces",
      sort: "featured",
      q: "",
    });
    expect(normalizeCatalogSearch({ type: "Earrings", sort: "price-desc", q: "blue" })).toEqual({
      type: "Earrings",
      sort: "price-desc",
      q: "blue",
    });
  });
  it("wraps product lookups around both ends", () => {
    expect(productAt(-1).id).toBe(products.at(-1)?.id);
    expect(productAt(products.length).id).toBe(products.at(0)?.id);
  });
  it("finds a piece by id", () => {
    expect(getProduct("earrings")?.short).toBe("Earrings");
  });
});
