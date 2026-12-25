/**
 * The two easing curves of globals.css, for the scripts that need them as strings.
 * `editorial` never overshoots; `playful` does, and belongs to the cursor.
 */
export const EASE = {
  editorial: "cubic-bezier(0.16, 1, 0.3, 1)",
  playful: "cubic-bezier(0.34, 1.9, 0.5, 1)",
} as const;

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export const HOVER_QUERY = "(hover: hover) and (pointer: fine)";
