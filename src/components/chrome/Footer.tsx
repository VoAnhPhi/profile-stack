import Link from "next/link";
import { SITE } from "@/content/site";
import { Icon } from "@/components/icons/Icon";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { Facts } from "@/components/ui/PageIntro";
import { ScrambleText } from "@/components/ui/ScrambleText";

const github = SITE.socials.find((social) => social.label === "GitHub")!;

/**
 * The foot of every page: how to reach Phi, then the name, signed across the column.
 *
 * The signature's size is the column's width over the name's own width in em. That only
 * holds if the width in em is a constant, and in Fraunces the optical-size axis draws
 * small sizes wider; pinned at `opsz` 144, the display cut, the name is one drawing at
 * every size: 6em of ink, starting 0.11em in from the text's own edge. Container units
 * rather than `vw`, because `vw` counts the scrollbar and the column does not.
 */
export function Footer() {
  return (
    <footer id="contact" aria-labelledby="contact-title" className="mt-[calc(var(--section-gap)/2)] border-t border-divider">
      <div className="shell pt-[calc(var(--section-gap)*0.75)] pb-8">
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div>
            <h2 id="contact-title" className="text-statement">
              <ScrambleText text="Want to get in touch?" />
            </h2>
            <p className="mt-5 max-w-[54ch] text-ink-soft">
              I’m open to Software Engineer opportunities where I can keep working across
              frontend and backend, learn from a team and take responsibility for real
              features. If you think we could work together, feel free to reach out.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <a href={`mailto:${SITE.email}`} data-cursor className="button button--main">
                {SITE.email}
              </a>
              <CopyEmail email={SITE.email} />
            </div>
          </div>

          <div className="lg:pt-3">
            <Facts
              facts={[
                {
                  label: "Phone",
                  value: (
                    <a href={`tel:${SITE.phone}`} data-cursor className="text-link">
                      {SITE.phone}
                    </a>
                  ),
                },
                {
                  label: "GitHub",
                  value: (
                    <a href={github.href} target="_blank" rel="noreferrer" data-cursor className="text-link inline-flex items-center gap-1">
                      {github.handle}
                      <Icon name="external" size={16} />
                    </a>
                  ),
                },
                {
                  label: "CV",
                  value: (
                    <Link href="/cv" data-cursor className="text-link">
                      Read or download
                    </Link>
                  ),
                },
                { label: "Based in", value: SITE.location },
              ]}
            />
          </div>
        </div>

        <p className="mt-[calc(var(--section-gap)*0.75)] text-small text-muted">
          Thanks for taking a look around. Hope your day’s treating you well.
        </p>
        <div className="mt-2" style={{ containerType: "inline-size" }}>
          <p
            className="wordmark -ml-[0.11em] whitespace-nowrap"
            style={{ fontSize: "calc(100cqi / 6)", lineHeight: 1.2, letterSpacing: "-0.03em", fontVariationSettings: '"opsz" 144' }}
          >
            {SITE.name}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-small text-muted">
          <p>
            &copy; {new Date().getFullYear()} {SITE.nameLatin}
          </p>
          <p>Built with Next.js, Three.js, GSAP and Lenis</p>
          <a href="#top" data-cursor className="text-link">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
