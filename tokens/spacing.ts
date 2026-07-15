/** Spacing / radius / shadow tokens mirrored from DESIGN_SYSTEM_Dashboard.md section 4. */

export const spacing = {
  1: "0.25rem",
  2: "0.5rem",
  3: "0.75rem",
  4: "1rem",
  5: "1.25rem",
  6: "1.5rem",
  8: "2rem",
  10: "2.5rem",
  12: "3rem",
  16: "4rem",
} as const;

export const radius = {
  sm: "0.375rem",
  md: "0.5rem",
  lg: "0.75rem",
  xl: "1rem",
  full: "9999px",
} as const;

export const shadow = {
  sm: "0 1px 2px 0 rgba(23, 23, 20, 0.04)",
  md: "0 4px 6px -1px rgba(23, 23, 20, 0.06), 0 2px 4px -2px rgba(23, 23, 20, 0.04)",
  lg: "0 10px 15px -3px rgba(23, 23, 20, 0.08), 0 4px 6px -4px rgba(23, 23, 20, 0.04)",
  inner: "inset 0 2px 4px 0 rgba(23, 23, 20, 0.04)",
} as const;
