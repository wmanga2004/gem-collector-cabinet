import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Check, ChevronRight, Gem, Leaf, Menu, Search, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { z } from "zod";
import { bagTotal, filterGemstones, formatPrice, gemstones, type Gemstone } from "../lib/gem-catalog";
import hero from "../assets/earthy-emerald.asset.json";
import sapphire from "../assets/sapphire.asset.json";
import emerald from "../assets/emerald.asset.json";
import ruby from "../assets/ruby.asset.json";
import tourmaline from "../assets/tourmaline.asset.json";

export const Route = createFileRoute("/")({
  validateSearch: z.object({ variety: z.string().optional(), q: z.string().optional() }),
  head: () => ({ meta: [
    { title: "Holly Gems | A little wonder, unearthed" },
    { name: "description", content: "Explore a world of color with Holly Gems. Discover gemstones, their origins, and the details that make every specimen distinctive." },
    { property: "og:title", content: "Holly Gems | A little wonder, unearthed" },
    { property: "og:description", content: "A natural, earthy gemstone collection for curious collectors." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function imageFor(id: string): string {
  switch (id) {
    case "sapphire": return sapphire.url;
    case "emerald": return emerald.url;
    case "ruby": return ruby.url;
    default: return tourmaline.url;
  }
}

function GemPhoto({ gem, className = "" }: { gem: Gemstone; className?: string }) {
  return <img src={imageFor(gem.id)} alt={gem.name} width={512} height={512} loading="lazy" className={`gem-photo ${className}`} />;
}

function Modal({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (open: boolean) => void; title: string; children: React.ReactNode }) {
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="dialog-overlay" />
      <Dialog.Content className="dialog-content" aria-describedby={undefined}>
        <div className="dialog-heading"><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="icon-button" aria-label="Close dialog"><X size={22} /></Dialog.Close></div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

function Index() {
  const { variety = "All gemstones", q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [ready, setReady] = useState(false);
  const [bag, setBag] = useState<string[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [selectedGem, setSelectedGem] = useState<Gemstone | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  useEffect(() => setReady(true), []);
  const filtered = filterGemstones(variety, q);
  const addToBag = (id: string) => setBag((previous) => previous.includes(id) ? previous : [...previous, id]);

  return (
    <div className="holly-site">
      <div className="announcement">A world of color. A connection to the earth. <span>Discover Holly Gems <ArrowRight size={12} /></span></div>
      <header className="site-header">
        <a href="#top" className="wordmark" aria-label="Holly Gems home"><Gem size={30} strokeWidth={1.1} /><span>holly gems<span className="wordmark-caption">NATURE’S LITTLE WONDERS</span></span></a>
        <nav aria-label="Main navigation" className="desktop-nav"><a href="#collection" className="active">Shop gemstones</a><a href="#story">Our philosophy</a><a href="#guide">The collector’s notes</a></nav>
        <div className="header-actions"><button className="icon-button" aria-label="Search gemstones" onClick={() => setSearchOpen(!searchOpen)}><Search size={20} strokeWidth={1.5} /></button><button className="icon-button bag-button" aria-label={`Open bag (${bag.length})`} onClick={() => setBagOpen(true)}><ShoppingBag size={20} strokeWidth={1.5} /><span>{bag.length}</span></button><button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMenuOpen(!menuOpen)}><Menu size={22} /></button></div>
      </header>
      {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation"><a href="#collection" onClick={() => setMenuOpen(false)}>Shop gemstones</a><a href="#story" onClick={() => setMenuOpen(false)}>Our philosophy</a><a href="#guide" onClick={() => setMenuOpen(false)}>The collector’s notes</a></nav>}
      {searchOpen && <form className="search-panel" onSubmit={(event) => { event.preventDefault(); setSearchOpen(false); document.getElementById("collection")?.scrollIntoView(); }}><Search size={18} /><input aria-label="Search by gemstone or origin" placeholder="Search by gemstone, origin, or cut…" value={q} onChange={async (event) => { await navigate({ search: (previous) => ({ ...previous, q: event.target.value }) }); }} /><button type="submit" className="text-link">Explore <ArrowRight size={16} /></button></form>}
      <main id="top">
        <section className="hero-section">
          <div className="hero-copy"><div className="eyebrow"><span className="little-line" /> FROM THE EARTH, FOR THE CURIOUS</div><h1>A little wonder,<br /><em>unearthed.</em></h1><p>Extraordinary color. Quiet beauty. Discover gemstones that speak to your collector’s soul.</p><a href="#collection" className="primary-button">Explore the collection <ArrowRight size={17} /></a><div className="hero-footnote"><Leaf size={17} strokeWidth={1.3} /><span>Inspired by nature. Chosen by you.</span></div></div>
          <div className="hero-image"><img src={hero.url} alt="A forest-green faceted gemstone on sunlit natural limestone" width={1536} height={1024} fetchPriority="high" /><div className="image-caption"><span>THE BEAUTY IS IN THE DETAILS</span><ArrowDown size={17} strokeWidth={1.2} /></div></div>
          <div className="hero-side-note">A CURIOSITY WORTH KEEPING</div>
        </section>
        <div className="values-strip"><span><Gem size={19} strokeWidth={1.2} /> A spectrum of natural beauty</span><span><Leaf size={19} strokeWidth={1.2} /> An earth-inspired collection</span><span><Search size={19} strokeWidth={1.2} /> Every detail worth exploring</span></div>
        <section id="collection" className="collection-section">
          <div className="section-heading"><div><div className="eyebrow">FIND YOUR NEXT TREASURE</div><h2>The collector’s edit<span>.</span></h2></div><p>For the color that catches your eye.<br />And the specimen that stays with you.</p></div>
          <div className="collection-toolbar"><div className="filter-tabs" aria-label="Gemstone varieties">{["All gemstones", "Sapphire", "Emerald", "Ruby", "Tourmaline"].map((item) => <button key={item} aria-pressed={variety === item} className={variety === item ? "filter-tab selected" : "filter-tab"} onClick={async () => { await navigate({ search: (previous) => ({ ...previous, variety: item }) }); }}>{item}</button>)}</div><button className="filter-control" aria-expanded={sortOpen} onClick={() => setSortOpen(!sortOpen)}><SlidersHorizontal size={16} /> Refine</button></div>
          {sortOpen && <div className="refine-panel"><label htmlFor="catalog-search">Find a gemstone</label><input id="catalog-search" placeholder="Name, origin, or cut" value={q} onChange={async (event) => { await navigate({ search: (previous) => ({ ...previous, q: event.target.value }) }); }} /><button className="text-link" onClick={async () => { await navigate({ search: {} }); }}>Clear filters <X size={15} /></button></div>}
          {q && <div className="search-summary">{filtered.length} results for “{q}” <button className="text-link" onClick={async () => { await navigate({ search: (previous) => ({ ...previous, q: "" }) }); }}>Clear search</button></div>}
          <div className="gem-grid">{filtered.map((gem) => <article className="gem-card" key={gem.id}><button className="gem-image-button" aria-label={`View ${gem.name}`} onClick={() => setSelectedGem(gem)}><GemPhoto gem={gem} /><span className="gem-badge">COLLECTOR’S PICK</span><span className="view-gem">Discover this gem <ArrowRight size={15} /></span></button><div className="gem-origin">{gem.origin} <span>·</span> {gem.carats.toFixed(2)} ct</div><button className="gem-name" onClick={() => setSelectedGem(gem)}>{gem.name}</button><div className="gem-card-bottom"><span>{gem.cut}</span><strong>{formatPrice(gem.price)}</strong></div></article>)}</div>
          {filtered.length === 0 && <div className="empty-state"><Gem size={30} /><h3>No gemstones found</h3><p>Try another gemstone name or origin.</p><button className="primary-button" onClick={async () => { await navigate({ search: {} }); }}>See all gemstones <ArrowRight size={16} /></button></div>}
          <div className="collection-bottom"><span className="sample-note">An illustrative collection · Sample gems & prices</span><a href="#guide" className="text-link">New to collecting? Start here <ArrowRight size={15} /></a></div>
        </section>
        <section id="story" className="story-section"><div className="story-image"><img src={hero.url} width={1536} height={1024} loading="lazy" alt="Natural emerald mineral alongside a polished gemstone" /><span>RAW BEAUTY. ENDLESS POSSIBILITY.</span></div><div className="story-copy"><div className="eyebrow">ROOTED IN WONDER</div><h2>More than a gemstone.<br /><em>A piece of the earth.</em></h2><p>There’s something remarkable about holding a little piece of the natural world. The way it catches the light. The depth of its color. The details that make it unlike anything else.</p><p>Holly Gems is a place to explore that wonder — and find the next chapter of your collection.</p><a href="#guide" className="text-link">Explore the collector’s notes <ArrowRight size={17} /></a></div></section>
        <section id="guide" className="guide-section"><div className="eyebrow">THE COLLECTOR’S NOTES</div><h2>A little knowledge. A deeper appreciation.</h2><div className="guide-grid">{[{ number: "01", title: "Let color lead the way", text: "Look beyond a gemstone’s name. Hue, tone, and saturation give each stone its own character. View it in different light to appreciate the full spectrum." }, { number: "02", title: "Look a little closer", text: "Cut influences how a gemstone interacts with light. Explore its proportions and facets, and remember that natural inclusions can be part of its story." }, { number: "03", title: "Know your gemstone", text: "Before buying, ask about treatments, origin evidence, and an independent gemological report. Keep these records with your collection." }].map((note) => <article key={note.number}><span className="note-number">{note.number}</span><h3>{note.title}</h3><p>{note.text}</p></article>)}</div></section>
      </main>
      <footer className="site-footer"><a href="#top" className="wordmark"><Gem size={27} strokeWidth={1.1} /><span>holly gems</span></a><span>Little treasures. Lasting wonder.</span><a href="#collection">Explore the collection <ChevronRight size={15} /></a><div className="footer-bottom"><span>© Holly Gems</span><span>Demo collection · Purchasing is not yet available.</span></div></footer>
      <Modal open={selectedGem !== null} onOpenChange={(open) => { if (!open) setSelectedGem(null); }} title={selectedGem?.name ?? "Gemstone details"}>{selectedGem && <><GemPhoto gem={selectedGem} className="detail-photo" /><div className="detail-specs"><div><span>Origin</span><strong>{selectedGem.origin}</strong></div><div><span>Weight</span><strong>{selectedGem.carats.toFixed(2)} carats</strong></div><div><span>Cut</span><strong>{selectedGem.cut}</strong></div><div><span>Sample price</span><strong>{formatPrice(selectedGem.price)}</strong></div></div><p className="sample-note">Illustrative specimen and generated photo. Origin, treatments, and availability require verification before sale.</p><button className="primary-button full-width" onClick={() => addToBag(selectedGem.id)}>{bag.includes(selectedGem.id) ? <><Check size={17} /> Added to your sample bag</> : <>Add to sample bag <ShoppingBag size={17} /></>}</button></>}</Modal>
      <Modal open={bagOpen} onOpenChange={setBagOpen} title="Your sample bag">{bag.length === 0 ? <div className="empty-state"><ShoppingBag size={30} /><h3>A little room for wonder.</h3><p>Explore the collection and add a gemstone you love.</p><button className="primary-button" onClick={() => setBagOpen(false)}>Continue exploring <ArrowRight size={16} /></button></div> : <><div className="bag-items">{gemstones.filter((gem) => bag.includes(gem.id)).map((gem) => <div className="bag-item" key={gem.id}><GemPhoto gem={gem} /><div><h3>{gem.name}</h3><p>{gem.carats.toFixed(2)} ct · {gem.cut}</p><strong>{formatPrice(gem.price)}</strong></div><button className="icon-button" aria-label={`Remove ${gem.name}`} onClick={() => setBag((previous) => previous.filter((id) => id !== gem.id))}><X size={17} /></button></div>)}</div><div className="bag-total"><span>Sample total</span><strong>{formatPrice(bagTotal(bag))}</strong></div><p className="sample-note">This is a temporary sample bag, not an order. Purchasing is not yet available. Your bag clears when you refresh.</p><button className="primary-button full-width" onClick={() => setBagOpen(false)}>Continue exploring <ArrowRight size={16} /></button></>}</Modal>
      {ready && <span className="sr-only" data-testid="website-ready">Holly Gems is ready</span>}
    </div>
  );
}
