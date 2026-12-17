import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, MessageCircle } from "lucide-react";
import { useEffect, useMemo } from "react";
import { z } from "zod";
import { OrbitHero } from "../components/gem-orbit/orbit-hero";
import { PieceTile } from "../components/piece-tile";
import { SiteChrome } from "../components/site-chrome";
import {
  CONTACT_PHONE,
  CONTACT_PHONE_TEL,
  categories,
  filterProducts,
  normalizeCatalogSearch,
  sortKeys,
  sortLabels,
  sortProducts,
  type SortKey,
} from "../lib/gem-catalog";
import { clearTheme } from "../lib/themes";
import { notes } from "../lib/wood-notes";

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    type: z.string().optional().catch(undefined),
    sort: z.string().optional().catch(undefined),
    q: z.string().optional().catch(undefined),
  }),
  head: () => ({
    meta: [
      { title: "Holly Gems" },
      {
        name: "description",
        content:
          "Handcrafted American holly wood jewelry from Emlenton, Pennsylvania. Necklaces, earrings, bracelets and watch bands — $25 to $50, veteran owned.",
      },
      { property: "og:title", content: "Holly Gems — Handcrafted wood jewelry" },
      {
        property: "og:description",
        content: "One-of-a-kind pieces turned from local American holly wood.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/" });
  const { type, sort, q } = normalizeCatalogSearch(search);

  useEffect(() => {
    clearTheme();
  }, []);

  const list = useMemo(() => sortProducts(filterProducts(type, q), sort), [type, sort, q]);

  const setQuery = (next: string) =>
    void navigate({
      replace: true,
      search: (previous) => ({ ...previous, q: next.trim() === "" ? undefined : next }),
    });

  const setType = (next: string) =>
    void navigate({
      search: (previous) => ({ ...previous, type: next === "All pieces" ? undefined : next }),
    });
  const setSort = (next: SortKey) =>
    void navigate({
      search: (previous) => ({ ...previous, sort: next === "featured" ? undefined : next }),
    });

  return (
    <SiteChrome>
      <OrbitHero type={type} query={q} onType={setType} onQuery={setQuery} />

      <section className="collection" id="collection">
        <div className="collection-head">
          <div>
            <h2>Collection</h2>
            <p>
              Local American holly, turned and polished into wearable gems — one of a kind on every
              piece.{" "}
              <Link to="/story" className="inline-link">
                How we work <ArrowRight size={13} />
              </Link>
            </p>
          </div>
          <div className="collection-controls">
            <label className="select">
              <span>Filter</span>
              <select value={type} onChange={(event) => setType(event.target.value)}>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item === "All pieces" ? "All pieces" : item}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </label>
            <label className="select">
              <span>Sort</span>
              <select value={sort} onChange={(event) => setSort(normalizeCatalogSearch({ sort: event.target.value }).sort)}>
                {sortKeys.map((item) => (
                  <option key={item} value={item}>
                    {sortLabels[item]}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </label>
          </div>
        </div>

        {list.length > 0 ? (
          <div className="piece-grid">
            {list.map((product, index) => (
              <PieceTile key={product.id} product={product} index={index} />
            ))}
          </div>
        ) : (
          <p className="empty">No pieces match that filter yet.</p>
        )}
      </section>

      <section className="notes-band" id="notes">
        <div className="band-head">
          <h2>Wood notes</h2>
          <Link to="/notes" className="inline-link">
            All notes <ArrowRight size={13} />
          </Link>
        </div>
        <div className="note-cards">
          {notes.map((note) => (
            <Link key={note.id} to="/notes" hash={note.id} className="note-card">
              <small>{note.tag}</small>
              <h3>{note.title}</h3>
              <p>{note.summary}</p>
              <span>Read note →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="text-band">
        <div>
          <h2>Want something made for you?</h2>
          <p>
            Text us the piece, colors and chain or leather. Custom orders take 2–4 weeks. Two pieces
            10% off, three 15% off.
          </p>
        </div>
        <a className="pill-link" href={`sms:${CONTACT_PHONE_TEL}`}>
          <MessageCircle size={15} /> Text {CONTACT_PHONE}
        </a>
      </section>
    </SiteChrome>
  );
}
