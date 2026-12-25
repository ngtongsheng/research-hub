// The gallery section of every part, under the name `design/` exports it with. A test fails for a part left out.

import type { ComponentType } from "react";
import { CaptionStates, CardStates, EmptyAreaStates, HeadingStates, MessageStates, ParagraphStates } from "./boxes.tsx";
import { FilterChipStates, IconStates, TagStates } from "./controls.tsx";
import { ProjectCardStates } from "./projects.tsx";

export const PARTS: Record<string, ComponentType> = {
  FilterChip: FilterChipStates,
  Tag: TagStates,
  Icon: IconStates,
  Card: CardStates,
  EmptyArea: EmptyAreaStates,
  Heading: HeadingStates,
  Paragraph: ParagraphStates,
  Caption: CaptionStates,
  Message: MessageStates,
  ProjectCard: ProjectCardStates,
};
