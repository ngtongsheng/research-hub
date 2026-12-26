// Boxes, and the text in them.

import { Heading, Paragraph, Stack } from "@ngtongsheng/design-system";
import { CategoryPanel } from "../design/category-panel.tsx";
import { FIRECRAWL, LONG_NAME } from "../preview/sample-projects.ts";
import { CATEGORY_IDS, categoryOf } from "../projects/categories.ts";
import { State, States } from "./state.tsx";

const LONG_PATH =
  "C:/Users/you/a/folder/with/a/very/long/path/that/keeps/going/through/many/more/folders/than/one/line/can/hold.mjs";

export function CategoryPanelStates() {
  return (
    <States>
      {CATEGORY_IDS.map((category) => {
        const { label, tone, icon } = categoryOf(category);
        return (
          <State key={category} name={category} width={396}>
            <CategoryPanel tone={tone} icon={icon} title={label} label={`Panel, ${label}`}>
              <Stack gap={8}>
                <Heading level={2} size="display">
                  {FIRECRAWL.name}
                </Heading>
                <Paragraph>firecrawl · AGPL-3.0</Paragraph>
              </Stack>
            </CategoryPanel>
          </State>
        );
      })}
      <State name="long name and long word" width={396}>
        <CategoryPanel tone="other" icon="more" title="Other" label="Panel, long name">
          <Heading level={2} size="display">
            {LONG_NAME.name}
          </Heading>
          <Paragraph>{LONG_PATH}</Paragraph>
        </CategoryPanel>
      </State>
    </States>
  );
}
