import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";
import { PROJECTS } from "@/content/projects";
import { SITE } from "@/content/site";
import { Header } from "@/components/chrome/Header";
import { Footer } from "@/components/chrome/Footer";
import { Page } from "@/components/ui/Page";
import { Icon } from "@/components/icons/Icon";
import { Facts, PageIntro } from "@/components/ui/PageIntro";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { Measure } from "@/components/artboard/Measure";
import { ProjectCover } from "@/components/work/ProjectCover";
import { Stacks } from "@/components/work/Stacks";

export const metadata: Metadata = {
  title: "Work",
  description: `Web and mobile projects ${SITE.nameLatin} has worked on: the screens, the role, and what each one runs on.`,
};

/**
 * Every project, one to a row, and one switch over all of them: the screens, or what is
 * behind each. Phi works on the screen, the API and the data, and the switch shows all three
 * without leaving the page. It is two radios and CSS (globals.css, "Stacks"), and everything
 * it shows is in the page from the start.
 */
export default function Work() {
  return (
    <>
      <Header />
      <Page>
        <main id="top" className="work">
          <PageIntro title="A few projects I have worked on.">
            <p className="max-w-[56ch] text-ink-soft">
              I like owning the whole path: interface, API, database, and the awkward bugs between
              them. Look behind the screens to see what each project runs on.
            </p>
            <fieldset className="switch mt-7">
              <legend className="sr-only">What the project covers show</legend>
              <label data-cursor>
                <input type="radio" name="work-view" value="screens" defaultChecked />
                The screens
              </label>
              <label data-cursor>
                <input type="radio" name="work-view" value="behind" />
                What’s behind them
              </label>
            </fieldset>
          </PageIntro>

          <div className="shell">
            <Stacks>
              <Measure className="work-list">
                <ul role="list" className="contents">
                  {PROJECTS.map((project, i) => (
                    <li key={project.slug} data-stack className="work-row" style={{ "--i": i } as CSSProperties}>
                      {/* The title is the link a keyboard stops at; this is the same one, larger. */}
                      <Link
                        href={`/work/${project.slug}`}
                        tabIndex={-1}
                        aria-labelledby={`${project.slug}-title`}
                        data-cursor
                        data-box={project.title}
                        className="stack-link block"
                      >
                        <ProjectCover
                          project={project}
                          layers
                          eager={i < 2}
                          sizes="(min-width: 1216px) 690px, (min-width: 1024px) 58vw, 92vw"
                        />
                      </Link>
                      <div data-box={`About ${project.title}`} className="work-row__words">
                        <h2 id={`${project.slug}-title`} className="text-heading">
                          <Link href={`/work/${project.slug}`} data-cursor className="work-row__title">
                            <ScrambleText text={project.title} />
                          </Link>
                        </h2>
                        <p className="mt-2 text-ink-soft">{project.line}</p>
                        <div className="mt-5">
                          <Facts
                            facts={[
                              { label: "Role", value: project.role },
                              { label: "Team", value: project.context },
                              {
                                label: "Time",
                                value: `${project.duration}${project.duration.includes(project.year) ? "" : `, ${project.year}`}`,
                              },
                              { label: "Kind", value: project.category },
                            ]}
                          />
                        </div>
                        {project.links.length ? (
                          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem]">
                            {project.links.map((link) => (
                              <li key={link.href}>
                                <a
                                  href={link.href}
                                  target="_blank"
                                  rel="noreferrer"
                                  data-cursor
                                  data-cursor-label="Opens in a new tab"
                                  className="text-link inline-flex items-center gap-1"
                                >
                                  {link.label}
                                  <Icon name="external" size={15} />
                                </a>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </Measure>
            </Stacks>
          </div>
        </main>
        <Footer />
      </Page>
    </>
  );
}
