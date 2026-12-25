// Boxes, and the text in them.

import { Button, Card as LibraryCard } from "@ngtongsheng/design-system";
import { Caption } from "../design/caption.tsx";
import { Card } from "../design/card.tsx";
import { CATEGORY_TONES } from "../design/category-tone.ts";
import { EmptyArea } from "../design/empty-area.tsx";
import { Heading } from "../design/heading.tsx";
import { Message } from "../design/message.tsx";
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
      <State name="title only" width={396}>
        <EmptyArea title="Loading notes…" />
      </State>
      <State name="with a hint" width={396}>
        <EmptyArea title="No vault folder at" hint="C:/Users/you/vault/research/projects" />
      </State>
      <State name="long hint" width={396}>
        <EmptyArea title="No project notes to show in" hint={LONG_PATH} />
      </State>
      <State name="with an action, in a card" width={396}>
        <LibraryCard>
          <EmptyArea title="No project matches" action={<Button label="Clear filters" />} />
        </LibraryCard>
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
      <State name="long word" width={354}>
        <Paragraph>{LONG_PATH}</Paragraph>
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

const MANY_LINES = Array.from({ length: 12 }, (_, index) => `note-${index + 1}.md (no frontmatter)`);

export function MessageStates() {
  return (
    <States>
      <State name="done, can be closed" width={396}>
        <Message tone="done" title="Synced" lines={["2 notes updated", "3 saved posts wait"]} onClose={() => {}} />
      </State>
      <State name="failed, can be closed" width={396}>
        <Message tone="failed" title="Could not open" lines={["no app for this file"]} onClose={() => {}} />
      </State>
      <State name="failed, stays" width={396}>
        <Message tone="failed" title="Could not read" lines={["broken-note.md (no frontmatter)"]} />
      </State>
      <State name="long path" width={396}>
        <Message tone="failed" title="Sync failed" lines={[`script not found: ${LONG_PATH}`]} onClose={() => {}} />
      </State>
      <State name="many lines, they scroll" width={396}>
        <Message tone="failed" title="Could not read" lines={MANY_LINES} />
      </State>
    </States>
  );
}
