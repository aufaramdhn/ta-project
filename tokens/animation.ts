/**
 * Motion tokens per DESIGN_SYSTEM_Dashboard.md sections 6.1 (Spinner/Skeleton)
 * and 10.4 (must respect prefers-reduced-motion — see lib/hooks for the
 * usePrefersReducedMotion hook consumers should gate these on).
 */

export const durations = {
  toastSlide: "0.3s",
  toastFade: "0.3s",
  skeletonShimmer: "1.5s",
  spinnerRotation: "1s",
} as const;

export const easings = {
  toastIn: "ease-out",
  toastOut: "ease-in",
  shimmer: "ease-in-out",
  spinner: "linear",
} as const;
