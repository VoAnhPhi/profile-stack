"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { SITE } from "@/content/site";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { revealOnScreen } from "@/lib/reveal";
import { getMarksState, onReplay, setOpening, type OpeningReport } from "@/components/marks/runtime";
import { CAP, MIN_SHOWN } from "./openingPolicy";

/**
 * The loading screen: the name and a thin running line on paper, lifted as soon as the
 * page is in - fonts, the images the first screen needs, the load event and the header's
 * marks - but no sooner than MIN_SHOWN and no later than CAP.
 *
 * All of it is markup and CSS (globals.css), so it is complete from the first paint;
 * this file only decides when it goes.
 *
 * It runs once per visit: the inline script in layout.tsx hides it before first paint
 * when this session has seen it, or when the reader prefers reduced motion.
 */

const SEEN_KEY = "opening:seen";
/** The paper's fade out, in seconds. */
const LIFT = 0.35;

/**
 * The width of the window's scrollbar gutter, 0 where scrollbars overlay: what it takes
 * off a fixed box. layout.tsx measures the same way, and says why not otherwise.
 */
function gutterWidth(): number {
  const html = document.documentElement;
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;inset:0;visibility:hidden";
  html.style.scrollbarGutter = "stable";
  html.appendChild(probe);
  const width = window.innerWidth - probe.getBoundingClientRect().width;
  probe.remove();
  html.style.scrollbarGutter = "";
  return Math.max(0, width);
}

/** Whether the browser has finished what the first screen needs. */
function pageIsIn(fontsDone: boolean): boolean {
  if (!fontsDone || document.readyState !== "complete" || getMarksState() === "loading") return false;
  // Eager images only: lazy ones are not the first screen's business. An <img>
  // that "completed" by failing has no natural width and is not counted done.
  return Array.from(document.images).every(
    (img) => img.loading === "lazy" || (img.complete && img.naturalWidth > 0),
  );
}

export function Opening() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { lenisRef } = useSmoothScroll();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const html = document.documentElement;

    // The CSS failsafe hides the paper if this never runs. It has run.
    root.style.animation = "none";

    let fontsDone = false;
    const markFontsDone = () => (fontsDone = true);
    if (document.fonts) document.fonts.ready.then(markFontsDone, markFontsDone);
    else markFontsDone();

    let stopRun: (() => void) | null = null;

    // `opening-lock` is on from the first paint of a first visit (layout.tsx). A replay
    // puts it on here.
    const lock = (on: boolean) => {
      if (on && !html.classList.contains("opening-lock")) {
        html.style.setProperty("--opening-gutter", `${gutterWidth()}px`);
        html.classList.add("opening-lock");
      }
      if (!on) html.classList.remove("opening-lock");
      html.classList.toggle("is-opening", on);
      if (on) lenisRef.current?.stop();
      else lenisRef.current?.start();
    };

    /**
     * One run. `simulated` replaces the real load with one that completes at
     * `readyAt` ms - the studio's replay - so the same code is what it shows.
     */
    const run = (simulated: { readyAt: number } | null) => {
      stopRun?.();
      // A replay in a session that has seen the opening: the skip flag keeps the
      // paper at `display: none`, which no opacity tween can undo.
      delete html.dataset.opening;
      // A first visit is timed from navigation, a replay from the request.
      const started = simulated ? performance.now() : 0;
      let tween: gsap.core.Tween | null = null;

      setOpening({ phase: "showing" });
      gsap.set(root, { autoAlpha: 1 });
      lock(true);

      const finish = (report: OpeningReport) => {
        lock(false);
        // The hero drawn in place under the paper (globals.css) gets its entrance
        // again from here on, should the reader come back to it. What is on screen
        // stays: on a slow phone the observer may not have reached it yet.
        const hero = document.getElementById("top");
        if (hero) revealOnScreen(hero);
        html.dataset.opening = "done";
        if (!simulated) {
          try {
            window.sessionStorage.setItem(SEEN_KEY, "1");
          } catch {
            // Storage off: the opening simply runs again next load.
          }
        }
        setOpening({ phase: "done", report });
      };

      const tick = () => {
        const t = performance.now() - started;
        const pageIn = simulated ? t >= simulated.readyAt : pageIsIn(fontsDone);
        if (t < CAP && (!pageIn || t < MIN_SHOWN)) return;

        gsap.ticker.remove(tick);
        setOpening({ phase: "leaving" });
        const report: OpeningReport = {
          outcome: pageIn ? "shown" : "capped",
          readyAt: Math.round(simulated?.readyAt ?? t),
          shownFor: Math.round(t),
        };
        tween = gsap.to(root, { autoAlpha: 0, duration: LIFT, ease: "power2.out", onComplete: () => finish(report) });
      };

      gsap.ticker.add(tick);
      stopRun = () => {
        gsap.ticker.remove(tick);
        tween?.kill();
        lock(false);
      };
    };

    // A script that arrives after the cap finds the paper already lifted by the CSS
    // failsafe, and must not bring it back over a page the reader is already using.
    if (html.dataset.opening === "skip" || performance.now() >= CAP) {
      html.classList.remove("opening-lock");
      gsap.set(root, { autoAlpha: 0 });
      setOpening({ phase: "done" });
    } else {
      run(null);
    }

    const offReplay = onReplay((request) => run({ readyAt: request.readyAt }));
    return () => {
      offReplay();
      stopRun?.();
    };
  }, [lenisRef]);

  return (
    <div ref={rootRef} id="opening" className="opening" aria-hidden="true">
      <p className="font-name opening__name">{SITE.nameShort}</p>
      <span className="opening__line" />
    </div>
  );
}
