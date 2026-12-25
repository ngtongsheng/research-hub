// Every primitive in its normal and selected states. Labels and counts are sample values.

import { type ComponentType, useState } from "react";
import { CategoryIcon } from "../components/category-icon.tsx";
import { FilterChip } from "../components/filter-chip.tsx";
import { PageSwitcher } from "../components/page-switcher.tsx";
import { PillButton } from "../components/pill-button.tsx";
import { SearchBox } from "../components/search-box.tsx";
import { CATEGORIES, type CategoryChoice, categoryOf } from "../projects/categories.ts";
import type { BoardName } from "./boards.ts";

const CHOICES: readonly CategoryChoice[] = ["all", ...(Object.keys(CATEGORIES) as (keyof typeof CATEGORIES)[])];
const TAGS = ["agents", "claude-code", "mcp", "rust", "self-hosted"];
const PAGES = [
  { id: "projects", label: "GitHub projects" },
  { id: "sample", label: "Another page" },
];

const nothing = () => {};

function CategoryIcons() {
  return (
    <>
      {[false, true].map((selected) => (
        <div key={String(selected)} className="row">
          {CHOICES.map((choice) => (
            <span key={choice} className={`icon-tile ui-tone-${categoryOf(choice).tone}`} data-selected={selected}>
              <CategoryIcon category={choice} size={30} label={categoryOf(choice).label} />
            </span>
          ))}
        </div>
      ))}
    </>
  );
}

function SearchBoxes() {
  const [empty, setEmpty] = useState("");
  const [filled, setFilled] = useState("claude code");
  return (
    <div className="row">
      <SearchBox value={empty} onChange={setEmpty} placeholder="name, tag or overview" />
      <SearchBox value={filled} onChange={setFilled} placeholder="name, tag or overview" />
    </div>
  );
}

/** The sidebar's filter panel twice: nothing chosen but "All", then one category and one tag chosen. */
function FilterChips() {
  const states = [
    { category: "all", tag: "" },
    { category: "agent-frameworks", tag: "mcp" },
  ] as const;
  return (
    <div className="row">
      {states.map((state) => (
        <section key={state.category} className="panel">
          <div className="chips">
            {CHOICES.map((choice) => (
              <FilterChip
                key={choice}
                category={choice}
                label={categoryOf(choice).label}
                count={choice === "all" ? 12 : 2}
                pressed={choice === state.category}
                onClick={nothing}
              />
            ))}
          </div>
          <div className="chips divided">
            {TAGS.map((tag) => (
              <FilterChip key={tag} label={tag} count={3} pressed={tag === state.tag} onClick={nothing} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function PageSwitchers() {
  return (
    <div className="row">
      <PageSwitcher pages={PAGES} current="projects" onSelect={nothing} />
    </div>
  );
}

function PillButtons() {
  return (
    <div className="row">
      <PillButton>Sync all</PillButton>
      <PillButton>Clear filters</PillButton>
      <PillButton variant="outlined">Open note</PillButton>
    </div>
  );
}

export const PRIMITIVE_BOARDS = {
  "category-icons": CategoryIcons,
  "search-box": SearchBoxes,
  "filter-chips": FilterChips,
  "page-switcher": PageSwitchers,
  "pill-button": PillButtons,
} satisfies Partial<Record<BoardName, ComponentType>>;
