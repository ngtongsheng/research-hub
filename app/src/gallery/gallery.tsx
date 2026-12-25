// Every design part in every state, one section at a time: `gallery.html?section=Button`.
// Vite only; it is not part of the build and reaches no backend.

import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { PARTS } from "./parts.ts";
import "../design/base.css";
import "./gallery.css";

// An app with a dark theme adds "dark": every state is then shown in both, side by side.
const THEMES: readonly ("light" | "dark")[] = ["light"];

const names = Object.keys(PARTS);
const asked = new URLSearchParams(window.location.search).get("section");
const current = names.find((name) => name === asked) ?? names[0];
const Section = current === undefined ? undefined : PARTS[current];

function Gallery() {
  // `pnpm screenshots` waits for this mark.
  useEffect(() => {
    // Lays the page out, so that the fonts it uses start to load.
    document.body.getBoundingClientRect();
    void document.fonts.ready.then(() => {
      document.documentElement.dataset.boardComplete = "true";
    });
  }, []);

  if (!Section) {
    return (
      <main className="gallery-main">
        <p>
          No part yet. Write one in <code>src/design/</code>, its states in a file of <code>src/gallery/</code>, and
          list them in <code>src/gallery/parts.ts</code>.
        </p>
      </main>
    );
  }
  return (
    <>
      <nav className="gallery-nav">
        {names.map((name) => (
          <a key={name} data-section={name} href={`?section=${name}`} aria-current={name === current && "page"}>
            {name}
          </a>
        ))}
      </nav>
      <main className="gallery-main">
        {THEMES.map((theme) => (
          <section key={theme} className="gallery-theme" style={{ colorScheme: theme }}>
            <h1>
              {current}, {theme}
            </h1>
            <Section />
          </section>
        ))}
      </main>
    </>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("gallery.html has no #root element");
createRoot(root).render(
  <StrictMode>
    <Gallery />
  </StrictMode>,
);
