// A project in the grid: category, stars, name, summary and tags.

import { Badge, type IconSlot, PartIcon, Stack } from "@ngtongsheng/design-system";
import type { CategoryTone } from "./category-tone.ts";
import { star } from "./icon.tsx";
import "./base.css";
import "./category-tone.css";
import "./project-card.css";

interface ProjectCardProps {
  name: string;
  summary: string;
  tone: CategoryTone;
  icon: IconSlot;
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
      <Stack as="span" gap={8} className="ui-project-card-content">
        <Stack as="span" direction="row" gap={8} align="center" className="ui-project-card-top">
          <span role="img" aria-label={iconLabel} className="ui-project-card-icon">
            <PartIcon icon={icon} />
          </span>
          {stars !== undefined && (
            <Stack as="span" direction="row" gap={8} align="center" className="ui-project-card-stars">
              {star}
              <span>{stars}</span>
            </Stack>
          )}
        </Stack>
        <span className="ui-project-card-name">{name}</span>
        <span className="ui-project-card-summary">{summary}</span>
        <Stack as="span" direction="row" gap={8} wrap className="ui-project-card-tags">
          {tags.map((tag) => (
            <Badge key={tag} tone="ready" white>
              {tag}
            </Badge>
          ))}
        </Stack>
      </Stack>
    </button>
  );
}
