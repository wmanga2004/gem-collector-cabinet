import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { SiteChrome } from "../components/site-chrome";
import { clearTheme } from "../lib/themes";
import { notes } from "../lib/wood-notes";

export const Route = createFileRoute("/notes")({
  head: () => ({
    meta: [
      { title: "Wood notes — Holly Gems" },
      {
        name: "description",
        content:
          "Care, buying and studio notes for handcrafted American holly wood jewelry from Holly Gems.",
      },
    ],
  }),
  component: NotesPage,
});

function NotesPage() {
  useEffect(() => {
    clearTheme();
  }, []);

  return (
    <SiteChrome>
      <div className="page narrow">
        <header className="page-head">
          <h1>Wood notes</h1>
          <p>Short guides on caring for, choosing and understanding handmade wood jewelry.</p>
        </header>
        <div className="note-list">
          {notes.map((note) => (
            <article key={note.id} id={note.id} className="note-article">
              <small>{note.tag}</small>
              <h2>{note.title}</h2>
              {note.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </article>
          ))}
        </div>
      </div>
    </SiteChrome>
  );
}
