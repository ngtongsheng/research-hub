// What can be pressed.

import { CategoryPanel } from "../design/category-panel.tsx";
import { FilterChip } from "../design/filter-chip.tsx";
import { Tag } from "../design/tag.tsx";
import { CATEGORY_IDS, type CategoryChoice, categoryOf } from "../projects/categories.ts";
import { State, States } from "./state.tsx";

const CHOICES: readonly CategoryChoice[] = ["all", ...CATEGORY_IDS];
const LONG_TAG = "a-tag-that-is-much-longer-than-tags-tend-to-be";

const nothing = () => {};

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
    <CategoryPanel tone="dev-tools" icon={categoryOf("dev-tools").icon} title="Dev tools" label="Panel with tags">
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
    </CategoryPanel>
  );
}
