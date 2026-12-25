// A word on a thing that can be pressed. Sits on a category's colour.

import "./base.css";
import "./tag.css";

interface TagProps {
  label: string;
  on: boolean;
  onFlip: () => void;
}

export function Tag({ label, on, onFlip }: TagProps) {
  return (
    <button type="button" className="ui-tag" aria-pressed={on} onClick={onFlip}>
      {label}
    </button>
  );
}
