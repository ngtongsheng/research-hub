// An action with text.

import type { ComponentProps } from "react";
import "./base.css";
import "./button.css";

interface ButtonProps extends Omit<ComponentProps<"button">, "className" | "style" | "type"> {
  /** Black is the main action. */
  tone?: "black" | "outline";
}

export function Button({ tone = "black", ...props }: ButtonProps) {
  return <button {...props} type="button" className={`ui-button ui-button-${tone}`} />;
}
