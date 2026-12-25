// The gallery section of every part, under the name `design/` exports it with. A test fails for a part left out.

import type { ComponentType } from "react";
import { CategoryPanelStates, EmptyAreaStates, HeadingStates, MessageStates, ParagraphStates } from "./boxes.tsx";
import { FilterChipStates, TagStates } from "./controls.tsx";
import { ProjectCardStates } from "./projects.tsx";

export const PARTS: Record<string, ComponentType> = {
  ProjectCard: ProjectCardStates,
  FilterChip: FilterChipStates,
  Tag: TagStates,
  CategoryPanel: CategoryPanelStates,
  Heading: HeadingStates,
  Paragraph: ParagraphStates,
  Message: MessageStates,
  EmptyArea: EmptyAreaStates,
};
