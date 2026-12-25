"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { PAGE_CHANGE } from "./pageChange";

/**
 * A link between the site's own pages, with the move from one artboard to the next (Page.tsx).
 * The page being left shrinks towards the middle of what the reader was looking at, which
 * only the script knows.
 */
export function PageLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      transitionTypes={[PAGE_CHANGE]}
      onNavigate={() =>
        document.documentElement.style.setProperty("--leaving-from", `${Math.round(window.scrollY + window.innerHeight / 2)}px`)
      }
    />
  );
}
