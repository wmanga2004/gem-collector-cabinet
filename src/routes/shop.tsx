import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { ProductTheatre } from "../components/product-theatre";
import { SiteChrome } from "../components/site-chrome";
import { z } from "zod";

export const Route = createFileRoute("/shop")({
  validateSearch: z.object({
    piece: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Shop — Holly Gems" },
      {
        name: "description",
        content: "Browse handcrafted holly wood jewelry. Scroll through colourways and save favorites.",
      },
    ],
  }),
  component: ShopPage,
});

function ShopPage() {
  const { piece } = Route.useSearch();

  useEffect(() => {
    document.body.classList.add("theatre-lock");
    return () => document.body.classList.remove("theatre-lock");
  }, []);

  return (
    <SiteChrome tone="theatre">
      <ProductTheatre initialId={piece} />
    </SiteChrome>
  );
}
