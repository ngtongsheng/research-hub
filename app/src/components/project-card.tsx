import { categoryOf } from "../design/categories.ts";
import { formatStars } from "../projects/format-stars.ts";
import type { Project } from "../projects/project.ts";
import { CategoryIcon } from "./category-icon.tsx";
import "./project-card.css";

interface ProjectCardProps {
  project: Project;
  selected: boolean;
  onSelect: () => void;
}

export function ProjectCard({ project, selected, onSelect }: ProjectCardProps) {
  const { category, name, summary, stars, tags } = project;
  return (
    <button type="button" className="project-card" data-category={category} aria-pressed={selected} onClick={onSelect}>
      <span className="project-card-top">
        <CategoryIcon category={category} size={30} label={categoryOf(category).label} />
        {stars !== null && (
          <span className="project-card-stars">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7-5.9-3.4-5.9 3.4 1.3-6.7L2.5 9.5l6.6-.8z" />
            </svg>
            {formatStars(stars)}
          </span>
        )}
      </span>
      <span className="project-card-name">{name}</span>
      <span className="project-card-summary">{summary}</span>
      <span className="project-card-tags">
        {tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </span>
    </button>
  );
}
