// The component gallery: `preview.html` shows every board, `preview.html?board=<name>` one of them. Not part of the
// build.

import { type ComponentType, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BOARDS, type BoardName } from "./boards.ts";
import { PAGE_BOARDS } from "./page-boards.tsx";
import { PRIMITIVE_BOARDS } from "./primitive-boards.tsx";
import { PROJECT_BOARDS } from "./project-boards.tsx";
import "../design/tokens.css";
import "./preview.css";

const VIEWS: Record<BoardName, ComponentType> = { ...PRIMITIVE_BOARDS, ...PROJECT_BOARDS, ...PAGE_BOARDS };

const isBoardName = (name: string): name is BoardName => Object.hasOwn(BOARDS, name);

const names = Object.keys(BOARDS).filter(isBoardName);
const wanted = new URLSearchParams(window.location.search).get("board");
if (wanted !== null && !isBoardName(wanted)) throw new Error(`no board ${wanted}; try one of ${names.join(", ")}`);
const root = document.getElementById("root");
if (!root) throw new Error("preview.html has no #root element");

createRoot(root).render(
  <StrictMode>
    {(wanted === null ? names : [wanted]).map((name) => {
      const View = VIEWS[name];
      return (
        <section key={name} className="board">
          <h2>{name}</h2>
          <View />
        </section>
      );
    })}
  </StrictMode>,
);
