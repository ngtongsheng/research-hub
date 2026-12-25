import { SearchField } from "../design/search-field.tsx";
import "./search-box.css";

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}

export function SearchBox(props: SearchBoxProps) {
  return (
    <div className="search-box">
      <SearchField label="Search" {...props} />
    </div>
  );
}
