/** Breakpoints per DESIGN_SYSTEM_Dashboard.md section 9.1. */

export const breakpoints = {
  mobile: 0,
  tablet: 640,
  desktop: 1024,
  wide: 1280,
} as const;

export type Breakpoint = keyof typeof breakpoints;
