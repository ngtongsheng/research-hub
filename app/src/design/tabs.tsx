// Goes to another page.

import "./base.css";
import "./tabs.css";

interface TabsProps<Id extends string> {
  label: string;
  options: readonly { id: Id; label: string }[];
  value: Id;
  onPick: (id: Id) => void;
}

export function Tabs<Id extends string>({ label, options, value, onPick }: TabsProps<Id>) {
  return (
    <nav className="ui-tabs" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className="ui-tabs-tab"
          aria-current={option.id === value ? "page" : undefined}
          onClick={() => onPick(option.id)}
        >
          {option.label}
        </button>
      ))}
    </nav>
  );
}
