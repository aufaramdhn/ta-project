/**
 * Color tokens mirrored from styles/globals.css (@theme block).
 * Source of truth for values is DESIGN_SYSTEM_Dashboard.md sections 2.1-2.4.
 * Use these in TypeScript contexts (e.g. inline chart colors) where a
 * Tailwind class isn't applicable. For markup, prefer Tailwind utilities
 * (bg-base-100, text-accent-500, ...) generated directly from the CSS tokens.
 */

export const baseColors = {
  50: "#FAFAF8",
  100: "#F5F5F0",
  200: "#E8E8E2",
  300: "#D4D4CD",
  400: "#A3A39A",
  500: "#73736B",
  600: "#52524C",
  700: "#3D3D38",
  800: "#292925",
  900: "#171714",
} as const;

export const accentColors = {
  50: "#F0F4F8",
  100: "#D9E2EC",
  200: "#BCCCDC",
  300: "#9FB3C8",
  400: "#829AB1",
  500: "#627D98",
  600: "#486581",
  700: "#334E68",
  800: "#243B53",
  900: "#102A43",
} as const;

export const semanticColors = {
  success: { 50: "#F1F8F4", 500: "#4A7C59", 700: "#2D5A3D" },
  warning: { 50: "#FDF8F0", 500: "#B07D2B", 700: "#7A561E" },
  danger: { 50: "#FDF2F2", 500: "#A94442", 700: "#7A2E2C" },
  info: { 50: "#F0F4F8", 500: "#627D98" },
} as const;

export const darkBaseColors = {
  50: "#1C1C1A",
  100: "#252522",
  200: "#33332F",
  300: "#4A4A45",
  400: "#6E6E66",
  500: "#94948A",
  600: "#B5B5AD",
  700: "#D4D4CD",
  800: "#E8E8E2",
  900: "#F5F5F0",
} as const;

export type BaseColorShade = keyof typeof baseColors;
export type AccentColorShade = keyof typeof accentColors;
export type SemanticColorName = keyof typeof semanticColors;

/** Plagiarism severity -> semantic color, per PRD section 10.4 thresholds. */
export function plagiarismSeverityColor(similarityPercent: number) {
  if (similarityPercent <= 40) return semanticColors.success;
  if (similarityPercent <= 75) return semanticColors.warning;
  return semanticColors.danger;
}
