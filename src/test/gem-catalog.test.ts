import { describe, expect, it } from "vitest";
import { bagTotal, filterGemstones } from "../lib/gem-catalog";

describe("collector catalog", () => {
  it("shows only the selected gemstone variety", () => {
    expect(filterGemstones("Sapphire", "").map((gem) => gem.id)).toEqual(["sapphire"]);
  });
  it("lets collectors search by origin", () => {
    expect(filterGemstones("All gemstones", "colombia").map((gem) => gem.id)).toEqual(["emerald"]);
  });
  it("adds each unique specimen's price once", () => {
    expect(bagTotal(["sapphire", "emerald", "sapphire"])).toBe(4250);
    expect(bagTotal([])).toBe(0);
  });
});