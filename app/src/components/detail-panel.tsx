import { Button } from "../design/button.tsx";
import { Caption } from "../design/caption.tsx";
import { Card } from "../design/card.tsx";
import { Heading } from "../design/heading.tsx";
import { Icon } from "../design/icon.tsx";
import { Paragraph } from "../design/paragraph.tsx";
import { Tag } from "../design/tag.tsx";
import { categoryOf } from "../projects/categories.ts";
import { formatStars } from "../projects/format-stars.ts";
import type { Project } from "../projects/project.ts";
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
  const { label, tone, icon } = categoryOf(category);
  return (
    <Card tone={tone} label="Selected project">
      <div className="detail-panel-category">
        <Icon name={icon} size={22} />
        <Caption tone="strong">{label}</Caption>
      </div>
      <div className="detail-panel-name">
        <Heading level="title">{name}</Heading>
        <Caption tone="soft">{facts.join(" · ")}</Caption>
      </div>
      {about && <Paragraph>{about}</Paragraph>}
      {tags.length > 0 && (
        <div className="detail-panel-tags">
          {tags.map((tag) => (
            <Tag key={tag} label={tag} on={tag === activeTag} onFlip={() => onTagClick(tag)} />
          ))}
        </div>
      )}
      <div className="detail-panel-actions">
        <Button onClick={onOpen}>{new URL(url).hostname === "github.com" ? "Open on GitHub" : "Open page"}</Button>
        <Button tone="outline" onClick={onOpenNote}>
          Open note
        </Button>
      </div>
    </Card>
  );
}
