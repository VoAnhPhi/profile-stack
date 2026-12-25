import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { fontVariables } from "@/lib/fonts";
import { SITE } from "@/content/site";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Cursor } from "@/components/chrome/Cursor";
import { MarkLayerMount } from "@/components/marks/MarkLayerMount";
import { MarkLogos } from "@/components/marks/MarkLogos";
import { Opening } from "@/components/artboard/Opening";
import { CAP, SEEN_KEY } from "@/components/artboard/openingPolicy";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.nameLatin} | ${SITE.role}`,
    template: `%s | ${SITE.nameLatin}`,
  },
  description: SITE.description,
  authors: [{ name: SITE.nameLatin, url: SITE.url }],
  creator: SITE.nameLatin,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE.url,
    siteName: SITE.nameLatin,
    title: `${SITE.nameLatin} | ${SITE.role}`,
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.nameLatin} | ${SITE.role}`,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

/**
 * Runs before first paint. The home page opens as an artboard on a desk
 * (components/artboard/Opening.tsx), and `opening-lock` is what draws it that way from the
 * first frame (globals.css): set here and not in React, or the page would show at full size
 * until hydration and then shrink. Not on any other page, not when this visit has seen it,
 * not for a link to a section, and not for a reader who prefers reduced motion.
 *
 * While it lasts the page does not scroll, so the scrollbar's gutter goes too. Its width is
 * measured as what it costs a fixed box, with `stable` set inline for the moment - the
 * stylesheet that sets it may not have arrived - and handed back as padding, so nothing on
 * the page changes width when the scrollbar returns. Neither a scratch box that scrolls nor
 * the document's clientWidth is a measure: headless Chrome reports both without the gutter it
 * still keeps. Should the opening's own script never take over, the lock lifts at the cap.
 */
const OPENING_LOCK = `(function(){var d=document.documentElement,seen=false;if(location.pathname!=="/"||location.hash)return;try{seen=!!sessionStorage.getItem("${SEEN_KEY}")}catch(e){}if(seen||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var f=document.createElement("div");f.style.cssText="position:fixed;inset:0;visibility:hidden";d.style.scrollbarGutter="stable";d.appendChild(f);var w=innerWidth-f.getBoundingClientRect().width;d.removeChild(f);d.style.scrollbarGutter="";if(w>0)d.style.setProperty("--opening-gutter",w+"px");d.classList.add("opening-lock");setTimeout(function(){if(!d.classList.contains("is-opening"))d.classList.remove("opening-lock")},${CAP})})()`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // The script below writes a class, and the mark layer data-marks, onto <html>
    // outside React.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: OPENING_LOCK }} />
        {/*
          WebGL is confined to the header's two marks, drawn by a layer that arrives in its
          own chunk after hydration; the page itself renders and reads without it.
        */}
        <MarkLogos />
        <Cursor />
        <SmoothScroll>
          <Opening />
          {/* What the opening scales: the page, its header included. */}
          <div id="page">{children}</div>
          <MarkLayerMount />
        </SmoothScroll>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
