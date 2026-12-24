import type { ComponentProps } from "react";
import "./pill-button.css";

type PillButtonProps = Omit<ComponentProps<"button">, "className" | "type"> & { variant?: "outlined" };

export function PillButton({ variant, ...props }: PillButtonProps) {
  return <button {...props} type="button" className="pill-button" data-variant={variant} />;
}
