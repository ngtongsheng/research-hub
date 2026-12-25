// The preview boards: `preview.html` shows every board, `preview.html?board=<name>` one of them. Not part of the
// build.

import { type ComponentType, StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BOARDS, type BoardName } from "./boards.ts";
import { PAGE_BOARDS, PAGE_DRAWN } from "./page-boards.tsx";
import { PRIMITIVE_BOARDS } from "./primitive-boards.tsx";
import { PROJECT_BOARDS } from "./project-boards.tsx";
import "../design/tokens.css";
import "./preview.css";

const VIEWS: Record<BoardName, ComponentType> = { ...PRIMITIVE_BOARDS, ...PROJECT_BOARDS, ...PAGE_BOARDS };

const isBoardName = (name: string): name is BoardName => BOARDS.some((board) => board === name);

const wanted = new URLSearchParams(window.location.search).get("board");
if (wanted !== null && !isBoardName(wanted)) throw new Error(`no board ${wanted}; try one of ${BOARDS.join(", ")}`);
const root = document.getElementById("root");
if (!root) throw new Error("preview.html has no #root element");

const shown: readonly BoardName[] = wanted === null ? BOARDS : [wanted];

function Boards() {
  // `pnpm screenshots` waits for this mark.
  useEffect(() => {
    const drawn = () =>
      shown.every((name) => document.querySelector(`[data-board="${name}"] ${PAGE_DRAWN[name] ?? "*"}`));
    const observer = new MutationObserver(markWhenDrawn);
    function markWhenDrawn() {
      if (!drawn()) return;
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
    const View = VIEWS[name];
    return (
      <section key={name} className="board" data-board={name}>
        <h2>{name}</h2>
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
