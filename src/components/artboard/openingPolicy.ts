/**
 * The opening's limits, in ms from navigation. No "use client": the layout, a server
 * component, reads CAP for the script it inlines.
 */

/** Fonts and objects still on their way by now are not waited for any longer. */
export const START_BY = 2500;

/** Past this the page is the reader's, whatever has or has not happened. */
export const CAP = 6000;

/** Set once this visit has seen it. */
export const SEEN_KEY = "opening:seen";
