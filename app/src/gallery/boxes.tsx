// Boxes, and the text in them.

import { Button, Card, Stack } from "@ngtongsheng/design-system";
import { CategoryPanel } from "../design/category-panel.tsx";
import { EmptyArea } from "../design/empty-area.tsx";
import { Heading } from "../design/heading.tsx";
import { Paragraph } from "../design/paragraph.tsx";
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
                <Heading>{FIRECRAWL.name}</Heading>
                <Paragraph>firecrawl · AGPL-3.0</Paragraph>
              </Stack>
            </CategoryPanel>
          </State>
        );
      })}
      <State name="long name and long word" width={396}>
        <CategoryPanel tone="other" icon="more" title="Other" label="Panel, long name">
          <Heading>{LONG_NAME.name}</Heading>
          <Paragraph>{LONG_PATH}</Paragraph>
        </CategoryPanel>
      </State>
    </States>
  );
}

export function EmptyAreaStates() {
  return (
    <States>
      <State name="title only" width={396}>
        <EmptyArea title="Loading notes…" />
      </State>
      <State name="with a hint" width={396}>
        <EmptyArea title="No vault folder" hint="C:/Users/you/vault/research/projects" />
      </State>
      <State name="long hint" width={396}>
        <EmptyArea title="No project notes to show in" hint={LONG_PATH} />
      </State>
      <State name="with an action, in a card" width={396}>
        <Card>
          <EmptyArea title="No project matches" action={<Button label="Clear filters" tone="white" />} />
        </Card>
      </State>
    </States>
  );
}

export function HeadingStates() {
  return (
    <States>
      <State name="short">
        <Heading>{FIRECRAWL.name}</Heading>
      </State>
      <State name="long" width={354}>
        <Heading>{LONG_NAME.name}</Heading>
      </State>
    </States>
  );
}

export function ParagraphStates() {
  return (
    <States>
      <State name="one line">
        <Paragraph>{LONG_NAME.about}</Paragraph>
      </State>
      <State name="two sections" width={354}>
        <Paragraph>{FIRECRAWL.about}</Paragraph>
      </State>
      <State name="long word" width={354}>
        <Paragraph>{LONG_PATH}</Paragraph>
      </State>
    </States>
  );
}
