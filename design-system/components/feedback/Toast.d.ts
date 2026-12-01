import { CSSProperties } from "react";

export interface ToastProps {
  /** Message in Hellaco's voice. @default "Task complete — Hellaco is resting" */
  message?: string;
  /** @default "success" */
  tone?: "success" | "working" | "blocked";
  style?: CSSProperties;
}

/** Pill notification in Hellaco's voice — success check by default. */
export function Toast(props: ToastProps): JSX.Element;
