/**
 * The loading screen's two numbers. No "use client": the layout, a server component,
 * reads CAP for the script it inlines.
 */

/** Never gone sooner than this, so a fast load reads as a screen rather than a flicker. */
export const MIN_SHOWN = 600;

/** Never past this from navigation. The paper's CSS failsafe (globals.css) matches it. */
export const CAP = 6000;
