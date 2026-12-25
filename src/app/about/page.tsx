import type { Metadata } from "next";
import Image from "next/image";
import { BUILD_PRINCIPLES, BUILD_STEPS, HOW_I_BUILD_HEADLINE, HOW_I_BUILD_LEAD } from "@/content/manifesto";
import { PORTRAIT } from "@/content/photos";
import { SITE } from "@/content/site";
import { STACK } from "@/content/stack";
import { EDUCATION, WORK_HISTORY, type TrajectoryEntry } from "@/content/trajectory";
import { Header } from "@/components/chrome/Header";
import { Footer } from "@/components/chrome/Footer";
import { Page } from "@/components/ui/Page";
import { Icon } from "@/components/icons/Icon";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { Section } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "About",
  description: `How ${SITE.nameLatin} works, where they have worked, and what they build with. Software engineer in Ho Chi Minh City.`,
};

export default function About() {
  return (
    <>
      <Header />
      <Page>
        <main id="top">
          <div className="shell intro grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-end">
            <div>
              <h1 className="max-w-[16ch] text-statement">
                <ScrambleText text={HOW_I_BUILD_HEADLINE} />
              </h1>
              <p className="mt-7 max-w-[56ch] text-ink-soft">{HOW_I_BUILD_LEAD}</p>
            </div>
            <Image
              src={PORTRAIT.image}
              alt={PORTRAIT.alt}
              placeholder="blur"
              loading="eager"
              sizes="(min-width: 620px) 336px, 60vw"
              className="aspect-[4/5] w-3/5 max-w-[21rem] rounded-[0.875rem] object-cover lg:w-full"
            />
          </div>

          <div className="mt-[calc(var(--section-gap)/2)]">
            <Section id="how-i-work" title="How I work" aside="From an idea to a working feature.">
              {/* Numbered because it is an order: each step needs the one before it. */}
              <ol className="grid gap-x-10 sm:grid-cols-2 sm:grid-rows-3 sm:[grid-auto-flow:column]">
                {BUILD_STEPS.map((step, i) => (
                  <li key={step} className="flex gap-4 border-t border-divider py-3.5">
                    <span className="w-4 shrink-0 text-muted tabular-nums">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-muted">I usually find the edge cases while testing the flow.</p>

              <ul className="mt-12 grid gap-x-10 gap-y-9 md:grid-cols-3">
                {BUILD_PRINCIPLES.map((principle) => (
                  <li key={principle.id}>
                    <h3 className="text-sub">{principle.title}</h3>
                    <p className="mt-2 text-ink-soft">{principle.body}</p>
                    {principle.note ? <p className="mt-3 text-small text-muted">{principle.note}</p> : null}
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="experience" title="Experience" aside="Full-time work, freelance projects and a lot of learning along the way.">
              <Entries entries={WORK_HISTORY} />
            </Section>

            <Section id="education" title="Education">
              <Entries entries={EDUCATION} />
            </Section>

            <Section id="stack" title="Stack" aside="The main technologies I use at work and in my projects.">
              <ul className="grid gap-x-10 gap-y-9 md:grid-cols-2">
                {STACK.map((group) => (
                  <li key={group.id}>
                    <h3 className="text-sub">{group.title}</h3>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <li key={item} className="chip">
                          {item}
                        </li>
                      ))}
                    </ul>
                    {group.note ? <p className="mt-3 text-small text-muted">{group.note}</p> : null}
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        </main>
        <Footer />
      </Page>
    </>
  );
}

function Entries({ entries }: { entries: TrajectoryEntry[] }) {
  return (
    <ol>
      {entries.map((entry) => (
        <li key={entry.id} className="border-t border-divider py-9 first:border-t-0 first:pt-0 last:pb-0">
          <div className="grid gap-x-6 gap-y-1 sm:grid-cols-[minmax(0,1fr)_13rem]">
            <div>
              <h3 className="text-sub">{entry.role}</h3>
              <p className="text-ink-soft">{entry.org}</p>
            </div>
            <div className="text-small text-muted sm:pt-1 sm:text-right">
              <p className="tabular-nums">{entry.period}</p>
              <p>
                {entry.type}
                {entry.location ? `, ${entry.location}` : ""}
              </p>
            </div>
          </div>

          <div className="mt-4 max-w-[64ch]">
            <p>{entry.summary}</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-ink-soft marker:text-muted">
              {entry.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>

            {entry.figures.length ? (
              <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-1">
                {entry.figures.map((figure) => (
                  <li key={figure.label} className="text-ink-soft">
                    <span className="font-medium text-ink tabular-nums">{figure.value}</span> {figure.label}
                  </li>
                ))}
              </ul>
            ) : null}

            {entry.stack ? (
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {entry.stack.map((tech) => (
                  <li key={tech} className="chip">
                    {tech}
                  </li>
                ))}
              </ul>
            ) : null}

            {entry.link ? (
              <a
                href={entry.link.href}
                target="_blank"
                rel="noreferrer"
                data-cursor
                data-cursor-label="Opens in a new tab"
                className="text-link mt-4 inline-flex items-center gap-1"
              >
                {entry.link.label}
                <Icon name="external" size={16} />
              </a>
            ) : null}

            {entry.note ? <p className="mt-4 text-small text-muted">{entry.note}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
