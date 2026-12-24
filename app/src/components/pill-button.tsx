import type { ComponentProps } from "react";
import "./pill-button.css";

export function PillButton(props: Omit<ComponentProps<"button">, "className" | "type">) {
  return <button {...props} type="button" className="pill-button" />;
}
