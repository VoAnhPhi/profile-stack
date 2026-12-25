import { ViewTransition, type ReactNode } from "react";
import { PAGE_CHANGE } from "./pageChange";

/**
 * Everything on a page under its header. Going from one page to another through a PageLink,
 * this is the artboard that moves: the page steps back to half size on the desk, the next one
 * slides into its place and comes forward (globals.css, "Changing pages"). Any other
 * navigation - a project's card, Back - leaves it still.
 *
 * It has to be the page's outermost element: React plays an exit only for a boundary with no
 * other element of the leaving page around it.
 */
export function Page({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ [PAGE_CHANGE]: "page-in", default: "none" }}
      exit={{ [PAGE_CHANGE]: "page-out", default: "none" }}
      default="none"
    >
      <div className="page">{children}</div>
    </ViewTransition>
  );
}
