// Parts for one project.

import { ProjectCard } from "../design/project-card.tsx";
import { LONG_NAME, MISSING_VALUES, NO_LICENSE, PROJECTS } from "../preview/sample-projects.ts";
import { CATEGORY_IDS, categoryOf } from "../projects/categories.ts";
import { formatStars } from "../projects/format-stars.ts";
import type { Project } from "../projects/project.ts";
import { State, States } from "./state.tsx";

function Sample({ project, state }: { project: Project; state: string }) {
  const { name, summary, category, stars, tags } = project;
  const { label, tone, icon } = categoryOf(category);
  return (
    <>
      {[false, true].map((selected) => (
        <State key={String(selected)} name={selected ? `${state}, selected` : state} width={325}>
          <ProjectCard
            name={name}
            summary={summary}
            tone={tone}
            icon={icon}
            iconLabel={label}
            stars={stars === null ? undefined : formatStars(stars)}
            tags={tags}
            selected={selected}
            onPick={() => {}}
          />
        </State>
      ))}
    </>
  );
}

export function ProjectCardStates() {
  return (
    <States>
      {CATEGORY_IDS.map((category) => (
        <Sample key={category} project={{ ...PROJECTS[0], category }} state={category} />
      ))}
      <Sample project={LONG_NAME} state="long name, summary and tags" />
      <Sample project={MISSING_VALUES} state="no stars, no tags" />
      <Sample project={NO_LICENSE} state="short" />
    </States>
  );
}
