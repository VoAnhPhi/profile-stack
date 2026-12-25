import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PROJECTS, getProject, projectSlugs } from "@/content/projects";
import { Header } from "@/components/chrome/Header";
import { Footer } from "@/components/chrome/Footer";
import { Page } from "@/components/ui/Page";
import { Icon } from "@/components/icons/Icon";
import { PageIntro } from "@/components/ui/PageIntro";
import { Section } from "@/components/ui/Section";
import { Gallery } from "@/components/work/Gallery";
import { ProjectCover } from "@/components/work/ProjectCover";

export function generateStaticParams() {
  return projectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: `${project.title} - ${project.category}`,
      description: project.summary,
      type: "article",
      images: [{ url: project.cover.src, width: project.cover.width, height: project.cover.height }],
    },
  };
}

export default async function CaseStudy({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = PROJECTS.findIndex((p) => p.slug === slug);
  const next = PROJECTS[(index + 1) % PROJECTS.length];

  return (
    <>
      <Header />
      <Page>
        <main id="top">
          <PageIntro
            title={project.title}
            facts={[
              { label: "Role", value: project.role },
              { label: "Team", value: project.context },
              { label: "Time", value: `${project.duration}${project.duration.includes(project.year) ? "" : `, ${project.year}`}` },
              { label: "Kind", value: project.category },
            ]}
          >
            <p className="max-w-[56ch] text-sub text-ink-soft">{project.lead}</p>
            {project.links.length ? (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {project.links.map((link, i) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor
                    data-cursor-label="Opens in a new tab"
                    className={`button ${i === 0 ? "button--main" : ""}`}
                  >
                    {link.label}
                    <Icon name="external" size={16} />
                  </a>
                ))}
              </div>
            ) : null}
          </PageIntro>

          <div className="shell mt-10 lg:mt-14">
            <ProjectCover project={project} eager sizes="(min-width: 1216px) 1120px, 92vw" />
          </div>

          <div className="mt-[calc(var(--section-gap)/2)]">
            <Section id="story" title="The story">
              <div className="max-w-[64ch] space-y-4">
                {project.story.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {project.note ? <p className="text-muted">{project.note}</p> : null}
              </div>
            </Section>

            <Section id="problem" title="The problem" flow>
              <p className="max-w-[64ch]">{project.problem}</p>
            </Section>

            <Section id="solution" title="The solution" flow>
              <div className="max-w-[64ch] space-y-4">
                <p>{project.solution}</p>
                {project.detailNote ? <p className="text-muted">{project.detailNote}</p> : null}
              </div>
            </Section>

            <Section id="features" title="Key features">
              <ul className="grid gap-x-10 gap-y-8 md:grid-cols-2">
                {project.features.map((feature) => (
                  <li key={feature.title}>
                    <h3 className="text-sub">{feature.title}</h3>
                    <p className="mt-2 text-ink-soft">{feature.body}</p>
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="behind" title="What’s behind it">
              <dl>
                {project.layers.map((layer) => (
                  <Row key={layer.name} label={layer.name}>
                    <ul className="flex flex-wrap gap-1.5">
                      {layer.items.map((item) => (
                        <li key={item} className="chip">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </Row>
                ))}
                {/* Countable claims only, every figure sourced from the CV. */}
                <Row label="In numbers">
                  <ul className="flex flex-wrap gap-x-8 gap-y-1 text-ink-soft">
                    {project.metrics.map((metric) => (
                      <li key={metric.label}>
                        <span className="font-medium text-ink tabular-nums">{metric.value}</span> {metric.label}
                      </li>
                    ))}
                  </ul>
                </Row>
              </dl>
            </Section>

            {project.gallery.length ? (
              <section id="screens" aria-labelledby="screens-title" className="section">
                <div className="shell">
                  <h2 id="screens-title" className="text-heading">
                    The screens
                  </h2>
                  <div className="mt-6">
                    <Gallery title={project.title} shots={project.gallery} />
                  </div>
                </div>
              </section>
            ) : null}

            <Section id="next" title="Next project">
              <Link
                href={`/work/${next.slug}`}
                data-cursor
                data-cursor-label="Open the case study"
                className="work-card grid items-center gap-x-8 gap-y-4 sm:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]"
              >
                <ProjectCover project={next} travels={false} sizes="(min-width: 640px) 320px, 92vw" />
                <span>
                  <span className="work-card__title block text-heading font-medium transition-colors duration-200">{next.title}</span>
                  <span className="mt-1.5 block text-ink-soft">{next.line}</span>
                </span>
              </Link>
            </Section>
          </div>
        </main>
        <Footer />
      </Page>
    </>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-x-6 gap-y-2 border-t border-divider py-4 first:border-t-0 first:pt-0 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <dt className="text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
