import React from "react";

/** Badge — small count / meta chip. Subtle by default; `tone` for emphasis. */
export function Badge({ tone = "neutral", style = {}, children, ...rest }) {
  const tones = {
    neutral: { bg: "var(--hellaco-cream)", fg: "var(--text-muted)" },
    brand: { bg: "var(--hellaco-brand-tint)", fg: "var(--hellaco-brand-hover)" },
    navy: { bg: "var(--hellaco-trust-tint)", fg: "var(--hellaco-trust)" },
  };
  const t = tones[tone] || tones.neutral;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "2px 8px",
        borderRadius: "var(--radius-sm)",
        background: t.bg,
        color: t.fg,
        fontFamily: "var(--font-body)",
        fontWeight: 500,
        fontSize: 12,
        lineHeight: 1.5,
        ...style,
      }}
      {...rest}
    >
      {children}
    </span>
  );
}
