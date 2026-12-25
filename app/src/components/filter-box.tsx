import { Card } from "@ngtongsheng/design-system";
import { FilterChip } from "../design/filter-chip.tsx";
import { categoryOf } from "../projects/categories.ts";
import { categoryCounts, type Filters, tagCounts } from "../projects/filter.ts";
import type { Project } from "../projects/project.ts";
import "./filter-box.css";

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
        <div className="filter-box-row">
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
        </div>
        {tags.length > 0 && (
          <div className="filter-box-row">
            {tags.map(({ tag, count }) => (
              <FilterChip key={tag} label={tag} count={count} on={filters.tag === tag} onPick={() => onTagClick(tag)} />
            ))}
          </div>
        )}
      </Card>
    </section>
  );
}
