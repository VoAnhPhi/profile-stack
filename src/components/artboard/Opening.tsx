"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { scrambleAt } from "@/components/ui/ScrambleText";
import { setOpened } from "@/components/marks/runtime";
import type { PeerId } from "@/content/objects";
import { Frame, Peer } from "./Frame";
import { objectsReady } from "./objectsReady";
import { SEEN_KEY, START_BY } from "./openingPolicy";

/**
 * How the home page opens, once a visit: as an artboard on a desk, a size smaller, while four
 * named cursors lay it out - the layers bring their objects, one runs over the headline and
 * its letters turn, one draws the frame around the name - and then it fills the window.
 *
 * It is the page itself that is scaled, not a picture of it. An inline script in layout.tsx
 * puts `opening-lock` on <html> before the first paint and the stylesheet does the rest, so
 * the desk is there from the first frame; this file plays the timeline and takes the lock
 * off. Any click, key or scroll hurries it along. Reduced motion, a visit that has seen it,
 * a link to a section and a browser without script all get the page at once.
 */

const ZOOM = 0.9;
/** How long a cursor takes to bring its object in. Easy to follow, or it is only a flicker. */
const CARRY = 0.95;
/** How much faster the rest plays once the reader has shown they are in a hurry. */
const HURRY = 5;

/**
 * React runs effects twice in development, and cleaning up after the first run would end the
 * opening before it began. So letting go waits a moment, and the second run calls it off.
 */
let lettingGo: ReturnType<typeof setTimeout> | undefined;

export function Opening() {
  const ref = useRef<HTMLDivElement>(null);
  const { lenisRef } = useSmoothScroll();

  useEffect(() => {
    clearTimeout(lettingGo);
    const html = document.documentElement;
    const chrome = ref.current;
    const page = document.getElementById("page");
    if (!chrome || !page || !html.classList.contains("opening-lock")) {
      setOpened();
      return;
    }
    // The inline script lifts the lock at the cap unless this shows it has been taken over.
    html.classList.add("is-opening");

    const find = <T extends Element>(selector: string, inside: Element = page) => inside.querySelector<T>(selector)!;
    const allObjects = () => Array.from(page.querySelectorAll<HTMLElement>("[data-object]"));
    const nameFrame = () => page.querySelector<HTMLElement>("[data-name-frame]");

    let timeline: gsap.core.Timeline | null = null;
    let over = false;
    let hurried = false;

    const letGo = () => {
      html.classList.remove("opening-lock", "is-opening");
      gsap.set([page, ...allObjects(), nameFrame()], { clearProps: "transform,visibility,opacity,clipPath,transition" });
      allObjects().forEach((object) => object.classList.remove("is-held"));
      lenisRef.current?.start();
      setOpened();
    };

    const finish = () => {
      over = true;
      letGo();
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        // Storage off: it plays again on the next load.
      }
    };

    /** Lays the page out: everything measured here is on screen, at the artboard's scale. */
    const layOut = (tl: gsap.core.Timeline, scale: number) => {
      const peer = (who: PeerId) => find<HTMLElement>(`[data-peer="${who}"]`, chrome);
      const board = page.getBoundingClientRect();

      /** One cursor brings one object in from `dx`, `dy` artboard widths and heights away. */
      const carry = (who: PeerId, id: string, dx: number, dy: number, at: number) => {
        const object = find<HTMLElement>(`[data-object="${id}"]`);
        const to = object.getBoundingClientRect();
        const from = { x: dx * board.width, y: dy * board.height };
        const grip = { x: to.left + to.width * 0.62, y: to.top + to.height * 0.66 };
        const move = { duration: CARRY, ease: "power2.out" };
        const lean = Math.sign(dx || dy) * 14;
        tl.set(object, { visibility: "visible" }, at)
          .call(() => object.classList.add("is-held"), [], at)
          .fromTo(
            object,
            { x: from.x / scale, y: from.y / scale, rotation: lean },
            { x: 0, y: 0, rotation: 0, ...move, immediateRender: false },
            at,
          )
          .to(peer(who), { autoAlpha: 1, duration: 0.12 }, at)
          .fromTo(
            peer(who),
            { x: grip.x + from.x, y: grip.y + from.y },
            { x: grip.x, y: grip.y, ...move, immediateRender: false },
            at,
          )
          .call(() => object.classList.remove("is-held"), [], at + CARRY + 0.12);
      };

      carry("interface", "window", -0.16, 0.2, 0.15);
      carry("api", "braces", 0.16, -0.18, 0.4);
      carry("data", "database", 0.17, 0.18, 0.65);

      // The headline: over one of its lines and back along the next.
      const title = find<HTMLElement>("h1");
      const box = title.getBoundingClientRect();
      const line = parseFloat(getComputedStyle(title).lineHeight) * scale;
      const lines = Math.max(1, Math.round(box.height / line));
      const y = (n: number) => box.top + line * (Math.min(n, lines - 1) + 0.5);
      const pen = peer("interface");
      const write = () => scrambleAt(Number(gsap.getProperty(pen, "x")), Number(gsap.getProperty(pen, "y")));
      const width = Math.min(box.width, line * 11);
      tl.to(pen, { x: box.left + width * 0.04, y: y(1), duration: 0.5, ease: "power2.inOut" }, 1.2)
        .to(pen, { x: box.left + width * 0.92, duration: 0.6, ease: "none", onUpdate: write }, 1.7)
        .to(pen, { x: box.left + width * 0.84, y: y(2), duration: 0.14, ease: "none", onUpdate: write }, 2.3)
        .to(pen, { x: box.left + width * 0.1, duration: 0.6, ease: "none", onUpdate: write }, 2.44)
        .call(() => scrambleAt(), [], 3.04);

      // The name, drawn round from corner to corner.
      const frame = nameFrame();
      if (frame) {
        const name = frame.getBoundingClientRect();
        const pull = { duration: 0.6, ease: "power2.inOut" };
        tl.to(peer("phi"), { autoAlpha: 1, duration: 0.12 }, 1.3)
          .fromTo(
            peer("phi"),
            // Along the empty end of the name's own line, clear of the one on the headline.
            { x: name.left + 0.26 * board.width, y: name.top - 0.02 * board.height },
            { x: name.left, y: name.top, duration: 0.8, ease: "power2.inOut", immediateRender: false },
            1.3,
          )
          .set(frame, { visibility: "visible" }, 2.1)
          .to(peer("phi"), { x: name.right, y: name.bottom, ...pull }, 2.1)
          .fromTo(
            frame,
            { clipPath: "inset(-28px 100% 100% -8px)" },
            { clipPath: "inset(-28px -72px -8px -8px)", ...pull, immediateRender: false },
            2.1,
          );
      }

      // Each leaves when its work is done, by the nearest side.
      const leave = (who: PeerId, side: 1 | -1, at: number) =>
        tl.to(peer(who), { x: `+=${side * 70}`, y: "+=50", autoAlpha: 0, duration: 0.42, ease: "power2.in" }, at);
      leave("api", 1, 1.75);
      leave("data", 1, 2);
      leave("phi", 1, 2.9);
      leave("interface", -1, 3.04);
    };

    const play = (complete: boolean) => {
      if (over) return;
      const scale = new DOMMatrix(getComputedStyle(page).transform).a;
      const size = chrome.querySelector("[data-frame-size]");
      if (size) size.textContent = `${page.offsetWidth} × ${page.offsetHeight}`;

      const tl = gsap.timeline({ onComplete: finish });
      timeline = tl;
      if (complete) layOut(tl, scale);
      tl.addLabel("zoom", complete ? 3.2 : 0)
        .set([...allObjects(), nameFrame()], { visibility: "visible" }, "zoom")
        .to(find(".opening__board", chrome), { autoAlpha: 0, duration: 0.2 }, "zoom")
        .to(page, { scale: 1, duration: ZOOM, ease: "power3.inOut" }, "zoom")
        .to(find(".opening__desk", chrome), { autoAlpha: 0, duration: 0.25, ease: "none" }, `zoom+=${ZOOM - 0.25}`);
      if (hurried) tl.timeScale(HURRY);
    };

    const hurry = () => {
      hurried = true;
      timeline?.timeScale(HURRY);
    };
    const nudges = ["pointerdown", "wheel", "touchmove", "keydown"] as const;
    nudges.forEach((type) => window.addEventListener(type, hurry, { passive: true }));

    // The type and the objects first: a cursor carrying nothing is no welcome.
    const pictures = objectsReady.then(() =>
      Promise.all(allObjects().map((object) => object.querySelector("img")?.decode().catch(() => undefined))),
    );
    const late = new Promise((resolve) => setTimeout(resolve, Math.max(0, START_BY - performance.now()), "late"));
    void Promise.race([Promise.all([document.fonts.ready, pictures]), late]).then((result) => play(result !== "late"));

    return () => {
      nudges.forEach((type) => window.removeEventListener(type, hurry));
      timeline?.kill();
      scrambleAt();
      if (over) return;
      over = true;
      lettingGo = setTimeout(letGo);
    };
  }, [lenisRef]);

  return (
    <div ref={ref} className="opening" aria-hidden="true">
      <div className="opening__desk" />
      <div className="opening__board">
        <Frame label="Home" size />
      </div>
      <Peer who="interface" />
      <Peer who="api" />
      <Peer who="data" />
      <Peer who="phi" />
    </div>
  );
}
