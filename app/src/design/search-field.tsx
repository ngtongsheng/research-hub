// Search input with its glass. As wide as its container.

import { Icon } from "./icon.tsx";
import "./base.css";
import "./search-field.css";

interface SearchFieldProps {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

export function SearchField({ label, value, placeholder, onChange }: SearchFieldProps) {
  return (
    <div className="ui-search-field">
      <input
        className="ui-search-field-input"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      <span className="ui-search-field-icon">
        <Icon name="search" size={18} stroke={2.4} />
      </span>
    </div>
  );
}
