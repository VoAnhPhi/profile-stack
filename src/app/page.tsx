import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/content/site";
import { FACE } from "@/content/photos";
import { EDUCATION, WORK_HISTORY } from "@/content/trajectory";
import { FloatingObjects } from "@/components/artboard/FloatingObjects";
import { Frame } from "@/components/artboard/Frame";
import { Header } from "@/components/chrome/Header";
import { Footer } from "@/components/chrome/Footer";
import { Page } from "@/components/ui/Page";
import { Facts } from "@/components/ui/PageIntro";
import { PageLink } from "@/components/ui/PageLink";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { Section } from "@/components/ui/Section";
import { WorkGrid } from "@/components/work/WorkGrid";

const now = WORK_HISTORY[0];
const school = EDUCATION[0];

export default function Home() {
  return (
    <>
      <Header />
      <Page>
        <main id="top">
          <div className="hero">
            <FloatingObjects />
            <div className="hero__text">
              <PageLink href="/about" data-cursor data-cursor-label="More about me" aria-label="About Phi" className="hero__face">
                <Image src={FACE} alt="" loading="eager" sizes="72px" />
              </PageLink>
              <h1 className="text-statement">
                <span className="mb-[0.3em] block">
                  <ScrambleText text={SITE.headline.greeting} />{" "}
                  <span className="hero__name">
                    <ScrambleText text={SITE.headline.name} />
                    <span className="hero__frame" data-name-frame>
                      <Frame label={SITE.name} />
                    </span>
                  </span>
                  {/* The line ends where a full stop would be. */}
                  <span className="sr-only">.</span>
                </span>{" "}
                <ScrambleText text={SITE.headline.claim} />
              </h1>
              <p className="mt-8 text-ink-soft">{SITE.intro}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <PageLink href="/work" data-cursor className="button button--main">
                  See my work
                </PageLink>
                <PageLink href="/cv" data-cursor className="button">
                  View CV
                </PageLink>
              </div>
            </div>
          </div>

          <div className="shell">
            <Facts
              wide
              facts={[
                { label: "Now", value: `${now.role} at ${now.org}` },
                { label: "Studying", value: `Software Engineering, final year, ${school.org}` },
                { label: "Based in", value: SITE.location },
                { label: "Open to", value: SITE.availability },
              ]}
            />
          </div>

          <div className="mt-[calc(var(--section-gap)/2)]">
            <WorkGrid />
          </div>

          <Section
            id="experience"
            title="Experience"
            aside={
              <Link href="/about#experience" data-cursor className="text-link">
                What I did in each role
              </Link>
            }
          >
            <ol>
              {[...WORK_HISTORY, ...EDUCATION].map((entry) => (
                <li
                  key={entry.id}
                  className="grid gap-x-6 gap-y-0.5 border-t border-divider py-4 first:border-t-0 first:pt-0 sm:grid-cols-[minmax(0,1fr)_13rem]"
                >
                  <div>
                    <h3 className="text-sub">{entry.role}</h3>
                    <p className="text-ink-soft">{entry.org}</p>
                  </div>
                  <p className="text-small text-muted tabular-nums sm:pt-1 sm:text-right">{entry.period}</p>
                </li>
              ))}
            </ol>
          </Section>
        </main>
        <Footer />
      </Page>
    </>
  );
}
