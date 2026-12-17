export interface WoodNote {
  id: string;
  tag: string;
  title: string;
  summary: string;
  body: string[];
}

/** General care and buying guidance. Keep claims modest; this is not lab or material data. */
export const notes: WoodNote[] = [
  {
    id: "care",
    tag: "Care",
    title: "Caring for wood jewelry",
    summary: "A few habits that keep a polished wood gem looking its best.",
    body: [
      "Wood is a natural material, so treat it gently. Take pieces off before swimming, showering or washing dishes, and wipe them dry with a soft cloth if they get damp.",
      "Store jewelry flat or hanging, away from direct heat and strong sunlight. Keep it apart from harder pieces that could scratch the polish.",
      "If a piece ever looks dull, message us. We are happy to talk through options.",
    ],
  },
  {
    id: "chain-or-leather",
    tag: "Buying guide",
    title: "Chain or leather?",
    summary: "Most pendants are available both ways. Here is how to pick.",
    body: [
      "Chain gives a lighter, more polished look and sits well under collars. Leather cord feels warmer and more casual, and pairs naturally with the wood grain.",
      "Not sure? Tell us how you plan to wear the piece and we will suggest one when you text or email your order.",
    ],
  },
  {
    id: "colors-vary",
    tag: "Studio",
    title: "Why colors vary",
    summary: "Every gem is turned from real wood, so no two are identical.",
    body: [
      "Each gem is shaped from American holly and hemp wood, then finished by hand. Grain, tone and color take differently from piece to piece.",
      "That is why photos show a range, and why matching pairs such as earrings may differ slightly. Tell us your favorite colors and we will choose with you in mind.",
    ],
  },
];
