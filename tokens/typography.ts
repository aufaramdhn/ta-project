/** Type scale mirrored from DESIGN_SYSTEM_Dashboard.md section 3.2. */

export const fontStack = {
  heading: "var(--font-heading)",
  body: "var(--font-body)",
  mono: "var(--font-mono)",
} as const;

export interface TypeScaleToken {
  fontSize: string;
  lineHeight: string;
  letterSpacing: string;
  fontWeight: number;
}

export const typeScale: Record<
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "body"
  | "bodyLg"
  | "bodySm"
  | "bodyXs"
  | "label"
  | "mono",
  TypeScaleToken
> = {
  display: { fontSize: "2rem", lineHeight: "1.2", letterSpacing: "-0.02em", fontWeight: 700 },
  h1: { fontSize: "1.5rem", lineHeight: "1.3", letterSpacing: "-0.01em", fontWeight: 600 },
  h2: { fontSize: "1.25rem", lineHeight: "1.4", letterSpacing: "0", fontWeight: 600 },
  h3: { fontSize: "1.125rem", lineHeight: "1.4", letterSpacing: "0", fontWeight: 600 },
  h4: { fontSize: "1rem", lineHeight: "1.5", letterSpacing: "0", fontWeight: 600 },
  body: { fontSize: "0.9375rem", lineHeight: "1.6", letterSpacing: "0", fontWeight: 400 },
  bodyLg: { fontSize: "1rem", lineHeight: "1.6", letterSpacing: "0", fontWeight: 400 },
  bodySm: { fontSize: "0.875rem", lineHeight: "1.5", letterSpacing: "0", fontWeight: 400 },
  bodyXs: { fontSize: "0.75rem", lineHeight: "1.5", letterSpacing: "0.01em", fontWeight: 400 },
  label: { fontSize: "0.8125rem", lineHeight: "1.4", letterSpacing: "0.02em", fontWeight: 500 },
  mono: { fontSize: "0.875rem", lineHeight: "1.5", letterSpacing: "0", fontWeight: 400 },
};

/** Generated output typography, per section 3.3 — the AI text must read as a document. */
export const generatedOutputTypography = {
  fontFamily: fontStack.body,
  fontSize: typeScale.bodyLg.fontSize,
  lineHeight: "1.8",
  paragraphSpacing: "1.5em",
  maxWidth: "70ch",
  paragraphIndent: "2em",
} as const;
