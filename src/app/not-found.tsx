import Link from "next/link";
import { PROJECTS } from "@/content/projects";
import { Header } from "@/components/chrome/Header";
import { Footer } from "@/components/chrome/Footer";
import { Page } from "@/components/ui/Page";
import { PageIntro } from "@/components/ui/PageIntro";
import { Section } from "@/components/ui/Section";

/**
 * Root not-found. Serves both unmatched URLs and the `notFound()` a case study
 * throws for a slug it does not know. The likeliest way here is an old or mistyped
 * case study link, so the case studies are listed directly rather than behind a
 * trip to the home page.
 */
export default function NotFound() {
  return (
    <>
      <Header />
      <Page>
        <main id="top">
          <PageIntro title="This page is not here.">
            <p className="max-w-[56ch] text-ink-soft">
              The link may be old or typed incorrectly. You can head back home or take a
              look at my projects.
            </p>
            <Link href="/" data-cursor className="button button--main mt-6">
              Back to home
            </Link>
          </PageIntro>

          <div className="mt-[calc(var(--section-gap)/2)]">
            <Section id="projects" title="Projects">
              <ul>
                {PROJECTS.map((project) => (
                  <li key={project.slug} className="group border-t border-divider first:border-t-0">
                    <Link href={`/work/${project.slug}`} data-cursor className="work-card block py-4 group-first:pt-0">
                      <span className="work-card__title block text-sub font-medium transition-colors duration-200">{project.title}</span>
                      <span className="block text-ink-soft">{project.line}</span>
                    </Link>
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
