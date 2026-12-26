// The gallery section of every part, under the name `design/` exports it with. A test fails for a part left out.

import type { ComponentType } from "react";
import { CategoryPanelStates } from "./boxes.tsx";
import { FilterChipStates, TagStates } from "./controls.tsx";
import { ProjectCardStates } from "./projects.tsx";

export const PARTS: Record<string, ComponentType> = {
  ProjectCard: ProjectCardStates,
  FilterChip: FilterChipStates,
  Tag: TagStates,
  CategoryPanel: CategoryPanelStates,
};
