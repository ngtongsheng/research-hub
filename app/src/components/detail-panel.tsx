import { categoryOf } from "../design/categories.ts";
import { formatStars } from "../projects/format-stars.ts";
import type { Project } from "../projects/project.ts";
import { CategoryIcon } from "./category-icon.tsx";
import { PillButton } from "./pill-button.tsx";
import "./detail-panel.css";

interface DetailPanelProps {
  project: Project;
  /** The tag being filtered on, shown pressed. */
  activeTag: string | null;
  onTagClick: (tag: string) => void;
  onOpen: () => void;
  onOpenNote: () => void;
}

export function DetailPanel({ project, activeTag, onTagClick, onOpen, onOpenNote }: DetailPanelProps) {
  const { url, category, name, owner, stars, license, about, tags } = project;
  const facts = [owner, stars === null ? null : `★ ${formatStars(stars)}`, license].filter(Boolean);
  return (
    <section aria-label="Selected project" className="detail-panel" data-category={category}>
      <div className="detail-panel-category">
        <CategoryIcon category={category} size={22} />
        {categoryOf(category).label}
      </div>
      <div>
        <h2>{name}</h2>
        <div className="detail-panel-facts">{facts.join(" · ")}</div>
      </div>
      {about && <p>{about}</p>}
      {tags.length > 0 && (
        <div className="detail-panel-tags">
          {tags.map((tag) => (
            <button key={tag} type="button" aria-pressed={tag === activeTag} onClick={() => onTagClick(tag)}>
              {tag}
            </button>
          ))}
        </div>
      )}
      <div className="detail-panel-actions">
        <PillButton onClick={onOpen}>
          {new URL(url).hostname === "github.com" ? "Open on GitHub" : "Open page"}
        </PillButton>
        <PillButton variant="outlined" onClick={onOpenNote}>
          Open note
        </PillButton>
      </div>
    </section>
  );
}
