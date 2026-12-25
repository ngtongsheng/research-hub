// A project in the grid: category, stars, name, summary and tags.

import type { CategoryTone } from "./category-tone.ts";
import { Icon, type IconName } from "./icon.tsx";
import "./base.css";
import "./category-tone.css";
import "./project-card.css";

interface ProjectCardProps {
  name: string;
  summary: string;
  tone: CategoryTone;
  icon: IconName;
  /** Names the category, which no text on the card does. */
  iconLabel: string;
  /** Left out when unknown. */
  stars?: string;
  tags: readonly string[];
  selected: boolean;
  onPick: () => void;
}

export function ProjectCard({ name, summary, tone, icon, iconLabel, stars, tags, selected, onPick }: ProjectCardProps) {
  return (
    <button type="button" className={`ui-project-card ui-tone-${tone}`} aria-pressed={selected} onClick={onPick}>
      <span className="ui-project-card-top">
        <span className="ui-project-card-icon">
          <Icon name={icon} size={30} label={iconLabel} />
        </span>
        {stars !== undefined && (
          <span className="ui-project-card-stars">
            <Icon name="star" size={16} />
            {stars}
          </span>
        )}
      </span>
      <span className="ui-project-card-name">{name}</span>
      <span className="ui-project-card-summary">{summary}</span>
      <span className="ui-project-card-tags">
        {tags.map((tag) => (
          <span key={tag} className="ui-project-card-tag">
            {tag}
          </span>
        ))}
      </span>
    </button>
  );
}
