// What can be pressed or typed into, and the drawings.

import { useState } from "react";
import { Button } from "../design/button.tsx";
import { Card } from "../design/card.tsx";
import { FilterChip } from "../design/filter-chip.tsx";
import { ICON_NAMES, Icon } from "../design/icon.tsx";
import { SearchField } from "../design/search-field.tsx";
import { Tabs } from "../design/tabs.tsx";
import { Tag } from "../design/tag.tsx";
import { CATEGORY_IDS, type CategoryChoice, categoryOf } from "../projects/categories.ts";
import { State, States } from "./state.tsx";

const CHOICES: readonly CategoryChoice[] = ["all", ...CATEGORY_IDS];
const LONG_TAG = "a-tag-that-is-much-longer-than-tags-tend-to-be";

const nothing = () => {};

export function ButtonStates() {
  return (
    <States>
      <State name="black">
        <Button>Sync all</Button>
      </State>
      <State name="black, disabled">
        <Button disabled>Syncing…</Button>
      </State>
      <State name="outline">
        <Button tone="outline">Open note</Button>
      </State>
      <State name="outline, disabled">
        <Button tone="outline" disabled>
          Open note
        </Button>
      </State>
    </States>
  );
}

const PAGES = [
  { id: "projects", label: "GitHub projects" },
  { id: "sample", label: "Another page" },
] as const;

export function TabsStates() {
  const [page, setPage] = useState<(typeof PAGES)[number]["id"]>("projects");
  return (
    <States>
      <State name="two pages">
        <Tabs label="Pages" options={PAGES} value={page} onPick={setPage} />
      </State>
      <State name="one page">
        <Tabs label="Only page" options={PAGES.slice(0, 1)} value="projects" onPick={nothing} />
      </State>
    </States>
  );
}

export function SearchFieldStates() {
  const [empty, setEmpty] = useState("");
  const [filled, setFilled] = useState("claude code");
  return (
    <States>
      <State name="empty" width={420}>
        <SearchField label="Search, empty" value={empty} placeholder="name, tag or overview" onChange={setEmpty} />
      </State>
      <State name="filled" width={420}>
        <SearchField label="Search, filled" value={filled} placeholder="name, tag or overview" onChange={setFilled} />
      </State>
    </States>
  );
}

export function FilterChipStates() {
  return (
    <>
      {[false, true].map((on) => (
        <States key={String(on)} ground="surface">
          {CHOICES.map((choice) => {
            const { label, tone, icon } = categoryOf(choice);
            return (
              <State key={choice} name={on ? `${tone}, on` : tone}>
                <FilterChip label={label} count={2} tone={tone} icon={icon} on={on} onPick={nothing} />
              </State>
            );
          })}
          <State name={on ? "tag, on" : "tag"}>
            <FilterChip label="self-hosted" count={3} on={on} onPick={nothing} />
          </State>
          <State name={on ? "long tag, on" : "long tag"}>
            <FilterChip label={LONG_TAG} count={1234} on={on} onPick={nothing} />
          </State>
        </States>
      ))}
    </>
  );
}

export function TagStates() {
  return (
    <Card tone="dev-tools">
      <States>
        <State name="off">
          <Tag label="mcp" on={false} onFlip={nothing} />
        </State>
        <State name="on">
          <Tag label="mcp" on onFlip={nothing} />
        </State>
        <State name="long">
          <Tag label={LONG_TAG} on={false} onFlip={nothing} />
        </State>
      </States>
    </Card>
  );
}

export function IconStates() {
  return (
    <>
      <States>
        {ICON_NAMES.map((name) => (
          <State key={name} name={name}>
            <Icon name={name} size={30} />
          </State>
        ))}
      </States>
      <States>
        <State name="size 18">
          <Icon name="terminal" size={18} />
        </State>
        <State name="size 22">
          <Icon name="terminal" size={22} />
        </State>
        <State name="size 18, stroke 2.4">
          <Icon name="terminal" size={18} stroke={2.4} />
        </State>
        <State name="with a label, read out">
          <Icon name="terminal" size={30} label="Terminal" />
        </State>
      </States>
    </>
  );
}
