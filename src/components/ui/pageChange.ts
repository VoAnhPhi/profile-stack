/** The type a PageLink gives its navigation, and Page and the stylesheet look for. */
export const PAGE_CHANGE = "page-change";

/**
 * When the page has stopped moving: at once if it is not. For work heavy enough to be seen
 * as a stutter in the change. A browser that cannot say (`activeViewTransition` is newer
 * than view transitions) does not wait.
 */
export async function pageSettled() {
  const { activeViewTransition } = document as Document & { activeViewTransition?: ViewTransition | null };
  // A transition that is skipped settles too; what it rejects with is not ours to report.
  await activeViewTransition?.finished.catch(() => {});
}
