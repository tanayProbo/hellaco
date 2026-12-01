import { CSSProperties } from "react";

export interface TerminalLine {
  text: string;
  /** Tints the line. @default "default" */
  tone?: "default" | "muted" | "brand" | "working" | "success" | "danger";
}

/**
 * @startingPoint section="Hellaco" subtitle="Terminal surface — the hellaco ▸ prompt" viewport="700x260"
 */
export interface TerminalProps {
  lines?: TerminalLine[];
  /** Text shown after the red "hellaco ▸" prompt. */
  prompt?: string;
  style?: CSSProperties;
}

/** Dark mono terminal surface with the red "hellaco ▸" prompt and blinking caret. */
export function Terminal(props: TerminalProps): JSX.Element;
