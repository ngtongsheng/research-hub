// Boxes, and the text in them.

import { Button } from "../design/button.tsx";
import { Caption } from "../design/caption.tsx";
import { Card } from "../design/card.tsx";
import { CATEGORY_TONES } from "../design/category-tone.ts";
import { EmptyArea } from "../design/empty-area.tsx";
import { Heading } from "../design/heading.tsx";
import { Notice } from "../design/notice.tsx";
import { Paragraph } from "../design/paragraph.tsx";
import { FIRECRAWL, LONG_NAME } from "../preview/sample-projects.ts";
import { State, States } from "./state.tsx";

const LONG_PATH =
  "C:/Users/you/a/folder/with/a/very/long/path/that/keeps/going/through/many/more/folders/than/one/line/can/hold.mjs";

export function CardStates() {
  return (
    <States>
      {(["surface", ...CATEGORY_TONES] as const).map((tone) => (
        <State key={tone} name={tone} width={300}>
          <Card tone={tone} label={`Card, ${tone}`}>
            <Caption tone="strong">First line</Caption>
            <Caption tone="soft">Second line</Caption>
          </Card>
        </State>
      ))}
      <State name="long word" width={300}>
        <Card tone="other" label="Card, long word">
          <Paragraph>{LONG_PATH}</Paragraph>
        </Card>
      </State>
    </States>
  );
}

export function EmptyAreaStates() {
  return (
    <States>
      <State name="with an action" width={396}>
        <Card tone="surface">
          <EmptyArea title="No project matches" action={<Button>Clear filters</Button>} />
        </Card>
      </State>
      <State name="title only" width={396}>
        <Card tone="surface">
          <EmptyArea title="No project matches" />
        </Card>
      </State>
    </States>
  );
}

export function HeadingStates() {
  return (
    <States>
      <State name="page">
        <Heading level="page">Research hub</Heading>
      </State>
      <State name="title">
        <Heading level="title">{FIRECRAWL.name}</Heading>
      </State>
      <State name="title, long" width={354}>
        <Heading level="title">{LONG_NAME.name}</Heading>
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
    </States>
  );
}

export function CaptionStates() {
  return (
    <States>
      <State name="strong">
        <Caption tone="strong">Agent frameworks</Caption>
      </State>
      <State name="soft">
        <Caption tone="soft">firecrawl · ★ 223k · AGPL-3.0</Caption>
      </State>
    </States>
  );
}

export function NoticeStates() {
  return (
    <States>
      <State name="plain">
        <Notice>Loading notes…</Notice>
      </State>
      <State name="done">
        <Notice tone="done">2 projects updated, 9 unchanged</Notice>
      </State>
      <State name="error, read out at once">
        <Notice tone="error">Could not open: no app for this file</Notice>
      </State>
      <State name="error, long" width={396}>
        <Notice tone="error">Sync failed: script not found: {LONG_PATH}</Notice>
      </State>
    </States>
  );
}
