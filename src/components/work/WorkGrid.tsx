import Link from "next/link";
import { PROJECTS } from "@/content/projects";
import { Measure } from "@/components/artboard/Measure";
import { PageLink } from "@/components/ui/PageLink";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { ProjectCover } from "./ProjectCover";
import { Stacks } from "./Stacks";

/** Two rows of two. The rest, and more about each, are on the Work page. */
const SHOWN = 4;

/**
 * The home page's projects, all the same size, so covers and names line up across and down.
 * Each cover opens into its layers (Stacks), and the space between any two parts shows its
 * size and can be pulled (Measure).
 */
export function WorkGrid() {
  return (
    <section id="work" aria-labelledby="work-title" className="section">
      <div className="shell">
        <Stacks>
          <Measure className="work-grid">
            <div data-box="Title" className="work-grid__head">
              <h2 id="work-title" className="text-heading">
                <ScrambleText text="Work" />
              </h2>
              <p className="mt-2 max-w-[72ch] text-ink-soft">
                I like owning the whole path: interface, API, database, and the awkward bugs
                between them.
              </p>
            </div>
            <ul className="work-grid__cards">
              {PROJECTS.slice(0, SHOWN).map((project) => (
                <li key={project.slug} data-box={project.title} data-stack>
                  <Link
                    href={`/work/${project.slug}`}
                    data-cursor
                    aria-labelledby={`${project.slug}-title`}
                    aria-describedby={`${project.slug}-line`}
                    className="work-card stack-link block"
                  >
                    <ProjectCover
                      project={project}
                      layers
                      sizes="(min-width: 1216px) 546px, (min-width: 768px) 45vw, 92vw"
                    />
                    <span className="work-card__words">
                      <span className="mt-4 flex items-baseline justify-between gap-4">
                        <h3 id={`${project.slug}-title`} className="work-card__title text-sub transition-colors duration-200">
                          {project.title}
                        </h3>
                        <span className="text-small text-muted tabular-nums">{project.year}</span>
                      </span>
                      <span id={`${project.slug}-line`} className="mt-1 block text-ink-soft">
                        {project.line}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="work-grid__more">
              <PageLink href="/work" data-box="All projects" data-cursor className="button">
                All {PROJECTS.length} projects
              </PageLink>
            </div>
          </Measure>
        </Stacks>
      </div>
    </section>
  );
}
