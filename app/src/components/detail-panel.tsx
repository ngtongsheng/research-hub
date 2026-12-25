import { Button, Stack } from "@ngtongsheng/design-system";
import { CategoryPanel } from "../design/category-panel.tsx";
import { Heading } from "../design/heading.tsx";
import { star } from "../design/icon.tsx";
import { Paragraph } from "../design/paragraph.tsx";
import { Tag } from "../design/tag.tsx";
import { categoryOf } from "../projects/categories.ts";
import { formatStars } from "../projects/format-stars.ts";
import type { Project } from "../projects/project.ts";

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
  const starCount = stars === null ? null : formatStars(stars);
  const facts = [
    owner,
    starCount && (
      <span key="stars" role="img" aria-label={`${starCount} stars`}>
        {star} {starCount}
      </span>
    ),
    license,
  ].filter(Boolean);
  const { label, tone, icon } = categoryOf(category);
  return (
    <CategoryPanel tone={tone} icon={icon} title={label} label="Selected project">
      <Stack gap={8}>
        <Heading>{name}</Heading>
        <Paragraph>{facts.flatMap((fact, place) => (place === 0 ? [fact] : [" · ", fact]))}</Paragraph>
      </Stack>
      {about && <Paragraph>{about}</Paragraph>}
      {tags.length > 0 && (
        <Stack direction="row" gap={8} align="start" wrap>
          {tags.map((tag) => (
            <Tag key={tag} label={tag} on={tag === activeTag} onFlip={() => onTagClick(tag)} />
          ))}
        </Stack>
      )}
      <Stack gap={8}>
        <Button
          label={new URL(url).hostname === "github.com" ? "Open on GitHub" : "Open page"}
          tone="white"
          wide
          onClick={onOpen}
        />
        <Button label="Open note" tone="white" wide onClick={onOpenNote} />
      </Stack>
    </CategoryPanel>
  );
}
