import { Tabs } from "../design/tabs.tsx";

interface PageSwitcherProps<Id extends string> {
  pages: readonly { id: Id; label: string }[];
  current: Id;
  onSelect: (id: Id) => void;
}

export function PageSwitcher<Id extends string>({ pages, current, onSelect }: PageSwitcherProps<Id>) {
  return <Tabs label="Pages" options={pages} value={current} onPick={onSelect} />;
}
