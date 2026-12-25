import { statSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Header } from "@/components/chrome/Header";
import { Footer } from "@/components/chrome/Footer";
import { Page } from "@/components/ui/Page";
import { CvViewer } from "@/components/cv/CvViewer";
import { Icon } from "@/components/icons/Icon";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: "CV",
  description: `Read or download the CV of ${SITE.nameLatin}, a software engineer based in Ho Chi Minh City.`,
};

/** Read from the file at build, so the label on the download is never a CV behind. */
const pdfSize = `${(statSync(path.join(process.cwd(), "public", SITE.cvPath)).size / 1024 / 1024).toFixed(1)} MB`;

/**
 * The CV: read here, drawn from the PDF, or downloaded as that same file. No loading
 * screen plays on it (layout.tsx): a reader sent straight to the CV should get the CV.
 */
export default function CvPage() {
  return (
    <>
      <Header />
      <Page>
        <main id="top" className="shell intro section__grid pb-[calc(var(--section-gap)/2)]">
          <div className="section__rail">
            <h1 className="text-heading">CV</h1>
            <p className="mt-2 text-small text-muted">
              {SITE.name}, {SITE.role}
            </p>
            <a href={SITE.cvPath} download data-cursor data-cursor-label={`PDF, ${pdfSize}`} className="button button--main mt-5">
              Download PDF
              <Icon name="download" size={18} />
            </a>
          </div>
          <CvViewer />
        </main>
        <Footer />
      </Page>
    </>
  );
}
