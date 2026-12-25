// What came of something: a green or coral card with its lines, which scroll when there are many.

import { Button, Card, Stack } from "@ngtongsheng/design-system";
import { Paragraph } from "./paragraph.tsx";
import "./base.css";
import "./message.css";

interface MessageProps {
  /** `failed` is also read out at once. */
  tone: "done" | "failed";
  title: string;
  lines: string[];
  onClose?: () => void;
}

export function Message({ tone, title, lines, onClose }: MessageProps) {
  return (
    <div role={tone === "failed" ? "alert" : undefined}>
      <Card hue={tone === "done" ? "green" : "coral"} title={title}>
        <Stack gap={8} className="ui-message-lines">
          {lines.map((line) => (
            <Paragraph key={line}>{line}</Paragraph>
          ))}
        </Stack>
        {onClose && (
          <Stack direction="row" gap={8}>
            <Button label="Close" tone="white" size="small" onClick={onClose} />
          </Stack>
        )}
      </Card>
    </div>
  );
}
