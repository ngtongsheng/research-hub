// A message in the page.

import type { ReactNode } from "react";
import "./base.css";
import "./notice.css";

interface NoticeProps {
  /** All look the same; an error is also read out at once. */
  tone?: "plain" | "done" | "error";
  children: ReactNode;
}

export function Notice({ tone = "plain", children }: NoticeProps) {
  return (
    <p className="ui-notice" role={tone === "error" ? "alert" : undefined}>
      {children}
    </p>
  );
}
