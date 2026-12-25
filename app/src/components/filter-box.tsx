import { Card, Stack } from "@ngtongsheng/design-system";
import { FilterChip } from "../design/filter-chip.tsx";
import { categoryOf } from "../projects/categories.ts";
import { categoryCounts, type Filters, tagCounts } from "../projects/filter.ts";
import type { Project } from "../projects/project.ts";

interface FilterBoxProps {
  projects: Project[];
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  onTagClick: (tag: string) => void;
}

/** The categories and tags to filter by, each with how many projects have it. */
export function FilterBox({ projects, filters, onFiltersChange, onTagClick }: FilterBoxProps) {
  const tags = tagCounts(projects, filters.tag);
  return (
    <section aria-label="Filters">
      <Card>
        <Stack gap={16}>
          <Stack direction="row" gap={8} align="start" wrap>
            {categoryCounts(projects).map(({ category, count }) => {
              const { label, tone, icon } = categoryOf(category);
              return (
                <FilterChip
                  key={category}
                  label={label}
                  count={count}
                  tone={tone}
                  icon={icon}
                  on={filters.category === category}
                  onPick={() => onFiltersChange({ ...filters, category })}
                />
              );
            })}
          </Stack>
          {tags.length > 0 && (
            <Stack direction="row" gap={8} align="start" wrap>
              {tags.map(({ tag, count }) => (
                <FilterChip
                  key={tag}
                  label={tag}
                  count={count}
                  on={filters.tag === tag}
                  onPick={() => onTagClick(tag)}
                />
              ))}
            </Stack>
          )}
        </Stack>
      </Card>
    </section>
  );
}
