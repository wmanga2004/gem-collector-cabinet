import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { SiteChrome } from "../components/site-chrome";
import { clearTheme } from "../lib/themes";

export const Route = createFileRoute("/story")({
  head: () => ({
    meta: [
      { title: "Wood to you — Holly Gems" },
      {
        name: "description",
        content:
          "Jewelry should feel as personal as the person wearing it. Meet Holly Gems — handmade in Emlenton, Pennsylvania.",
      },
    ],
  }),
  component: StoryPage,
});

const facts = [
  ["American holly", "Local wood turned into wearable gems"],
  ["Emlenton, PA", "Handcrafted in Western Pennsylvania"],
  ["Veteran owned", "Independent studio, every order matters"],
  ["2–4 weeks", "Custom orders are made one at a time"],
] as const;

function StoryPage() {
  useEffect(() => {
    clearTheme();
  }, []);

  return (
    <SiteChrome>
      <div className="page">
        <header className="page-head">
          <h1>Wood to you</h1>
          <p>From local American holly to a gem that becomes part of your story.</p>
        </header>

        <div className="story-grid">
          <figure className="story-figure">
            <img
              src="/products/collection-wood.jpg"
              alt="Holly Gems wood jewelry collection"
              width={720}
              height={566}
            />
          </figure>
          <div className="story-text">
            <p>
              At the heart of our small business is a simple belief: jewelry should feel as personal
              as the person wearing it.
            </p>
            <p>
              Every piece we create is handmade with intention, designed and crafted in our own
              studio. From selecting each gem to the final polish, nothing is mass-produced — it is
              all made by hand, with care and attention to the details that make jewelry special.
            </p>
            <p>
              Being a self-owned, independent jewelry brand means every order directly supports a
              dream, a craft, and the love that goes into creating something meaningful.
            </p>
            <p>
              Our goal is to make jewelry that tells a story and becomes part of yours. Thank you for
              supporting handmade, small business, and jewelry made with heart.
            </p>
          </div>
        </div>

        <dl className="facts">
          {facts.map(([title, text]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>

        <div className="cta-row">
          <Link to="/" className="pill-link solid">
            See the collection <ArrowRight size={14} />
          </Link>
          <Link to="/order" className="pill-link">
            How to buy
          </Link>
        </div>
      </div>
    </SiteChrome>
  );
}
