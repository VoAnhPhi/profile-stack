/**
 * Resolves once the home page's objects are React's: the opening is in the layout and can
 * run its effects before the page has hydrated, and moving them any earlier would change the
 * markup React is about to check.
 */
let announce = () => {};
export const objectsReady = new Promise<void>((resolve) => (announce = resolve));

export const announceObjects = () => announce();
