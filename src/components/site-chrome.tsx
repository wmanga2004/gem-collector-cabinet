import { Link, useRouterState } from "@tanstack/react-router";
import { Heart, Menu, MessageCircle, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { CONTACT_PHONE_TEL } from "../lib/gem-catalog";
import { useFavorites } from "../lib/favorites";
import { SiteFooter } from "./site-footer";
import { PieceTicker } from "./piece-ticker";

type NavLink = {
  to: "/" | "/shop" | "/story" | "/notes" | "/order";
  label: string;
  exact?: boolean;
};

const links: NavLink[] = [
  { to: "/", label: "Collection", exact: true },
  { to: "/shop", label: "Showcase" },
  { to: "/story", label: "Wood to you" },
  { to: "/notes", label: "Wood notes" },
  { to: "/order", label: "How to buy" },
];

const MODE_KEY = "holly-mode";

function useNightMode() {
  const [night, setNight] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(MODE_KEY);
    const next = stored === "night";
    setNight(next);
    document.documentElement.classList.toggle("dark", next);
  }, []);

  const toggle = () => {
    setNight((previous) => {
      const next = !previous;
      document.documentElement.classList.toggle("dark", next);
      window.localStorage.setItem(MODE_KEY, next ? "night" : "day");
      return next;
    });
  };

  return { night, toggle };
}

export function SiteChrome({
  children,
  tone = "default",
}: {
  children: React.ReactNode;
  tone?: "default" | "theatre";
}) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { count } = useFavorites();
  const { night, toggle } = useNightMode();
  const [open, setOpen] = useState(false);

  return (
    <div className={`site-shell tone-${tone}`}>
      <header className="chrome-header">
        <Link to="/" className="chrome-mark" aria-label="Holly Gems home">
          <img className="chrome-logo" src="/products/logo-sq.jpg" alt="" width={32} height={32} />
          <span className="chrome-word">HOLLY GEMS</span>
        </Link>

        <nav className="chrome-nav" aria-label="Primary">
          {links.map((link) => {
            const active = link.exact ? pathname === link.to : pathname.startsWith(link.to);
            return (
              <Link key={link.to} to={link.to} className={active ? "active" : undefined}>
                {link.label}
              </Link>
            );
          })}
          <Link to="/order" hash="contact" className="chrome-pill">
            Contact
          </Link>
        </nav>

        <div className="chrome-actions">
          <Link to="/shop" className="chrome-icon" aria-label={`Favorites (${count})`}>
            <Heart size={16} strokeWidth={1.5} />
            {count > 0 && <em>{count}</em>}
          </Link>
          <button
            type="button"
            className="chrome-icon"
            aria-label={night ? "Switch to day mode" : "Switch to night mode"}
            onClick={toggle}
          >
            {night ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
          </button>
          <a className="chrome-icon" href={`sms:${CONTACT_PHONE_TEL}`} aria-label="Text Holly Gems">
            <MessageCircle size={17} strokeWidth={1.5} />
          </a>
          <button
            type="button"
            className="chrome-icon chrome-menu"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {open && (
        <nav className="chrome-mobile" aria-label="Mobile">
          {links.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link to="/order" hash="contact" onClick={() => setOpen(false)}>
            Contact
          </Link>
        </nav>
      )}

      {tone !== "theatre" && <PieceTicker />}

      <div className="chrome-body">{children}</div>

      {tone !== "theatre" && <SiteFooter />}
    </div>
  );
}
