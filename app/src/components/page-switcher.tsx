import "./page-switcher.css";

interface PageSwitcherProps<Id extends string> {
  pages: readonly { id: Id; label: string }[];
  current: Id;
  onSelect: (id: Id) => void;
}

export function PageSwitcher<Id extends string>({ pages, current, onSelect }: PageSwitcherProps<Id>) {
  return (
    <nav className="page-switcher" aria-label="Pages">
      {pages.map((page) => (
        <button
          key={page.id}
          type="button"
          aria-current={page.id === current ? "page" : undefined}
          onClick={() => onSelect(page.id)}
        >
          {page.label}
        </button>
      ))}
    </nav>
  );
}
