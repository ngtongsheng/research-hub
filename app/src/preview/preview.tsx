// The screens on invented data: `preview.html` shows all of them, `preview.html?board=<name>` one. Not part of the
// build.

import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BOARDS, type BoardName } from "./boards.ts";
import { PAGE_BOARDS, PAGE_DRAWN } from "./page-boards.tsx";
import "../design/base.css";

const isBoardName = (name: string): name is BoardName => BOARDS.some((board) => board === name);

const wanted = new URLSearchParams(window.location.search).get("board");
if (wanted !== null && !isBoardName(wanted)) throw new Error(`no board ${wanted}; try one of ${BOARDS.join(", ")}`);
const root = document.getElementById("root");
if (!root) throw new Error("preview.html has no #root element");

const shown: readonly BoardName[] = wanted === null ? BOARDS : [wanted];

function Boards() {
  // `pnpm screenshots` waits for this mark.
  useEffect(() => {
    const allDrawn = () => shown.every((name) => document.querySelector(`[data-board="${name}"] ${PAGE_DRAWN[name]}`));
    const observer = new MutationObserver(markWhenDrawn);
    function markWhenDrawn() {
      if (!allDrawn()) return;
      observer.disconnect();
      // Lays the page out, so that the fonts it uses start to load.
      document.body.getBoundingClientRect();
      void document.fonts.ready.then(() => {
        document.documentElement.dataset.boardComplete = "true";
      });
    }
    observer.observe(document.body, { subtree: true, childList: true, attributes: true });
    markWhenDrawn();
    return () => observer.disconnect();
  }, []);

  return shown.map((name) => {
    const View = PAGE_BOARDS[name];
    return (
      <section key={name} data-board={name}>
        <View />
      </section>
    );
  });
}

createRoot(root).render(
  <StrictMode>
    <Boards />
  </StrictMode>,
);
