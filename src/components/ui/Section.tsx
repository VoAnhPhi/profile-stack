import type { ReactNode } from "react";
import { ScrambleText } from "./ScrambleText";

/**
 * A page section: its title in the left column, held in view while the section scrolls,
 * and its content on the right (globals.css, "Section").
 */
export function Section({
  id,
  title,
  aside,
  flow = false,
  children,
}: {
  id: string;
  title: string;
  /** A line or a control under the title. */
  aside?: ReactNode;
  /** Set when this continues the section above it, to sit closer to it. */
  flow?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={flow ? "section section--flow" : "section"}>
      <div className="shell section__grid">
        <div className="section__rail">
          <h2 id={`${id}-title`} className="text-heading">
            <ScrambleText text={title} />
          </h2>
          {aside ? <div className="mt-2 text-small text-muted">{aside}</div> : null}
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}
