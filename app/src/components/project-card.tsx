import { ProjectCard as Card } from "../design/project-card.tsx";
import { categoryOf } from "../projects/categories.ts";
import { formatStars } from "../projects/format-stars.ts";
import type { Project } from "../projects/project.ts";

interface ProjectCardProps {
  project: Project;
  selected: boolean;
  onSelect: () => void;
}

export function ProjectCard({ project, selected, onSelect }: ProjectCardProps) {
  const { category, name, summary, stars, tags } = project;
  const { label, tone, icon } = categoryOf(category);
  return (
    <Card
      name={name}
      summary={summary}
      tone={tone}
      icon={icon}
      iconLabel={label}
      stars={stars === null ? undefined : formatStars(stars)}
      tags={tags}
      selected={selected}
      onPick={onSelect}
    />
  );
}
