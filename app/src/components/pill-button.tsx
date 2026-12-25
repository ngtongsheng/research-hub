import type { ComponentProps } from "react";
import { Button } from "../design/button.tsx";
import "./pill-button.css";

type PillButtonProps = Omit<ComponentProps<typeof Button>, "tone"> & { variant?: "outlined" };

export function PillButton({ variant, ...props }: PillButtonProps) {
  return (
    <div className="pill-button">
      <Button {...props} tone={variant === "outlined" ? "outline" : "black"} />
    </div>
  );
}
