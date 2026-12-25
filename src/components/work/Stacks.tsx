"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pageSettled } from "@/components/ui/pageChange";
import { useHasFinePointer, usePrefersReducedMotion } from "@/hooks/useMediaQuery";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * What moves the project covers inside it (ProjectCover.tsx, with `layers`). A card marked
 * `data-stack` comes up the page pulled apart, seen from above, and its layers have closed by
 * the time the whole cover is in the window, by the reader's own scrolling and at its pace: a
 * cover that can be seen whole is always flat and level with the one beside it. One that is on
 * screen when the page opens, or above it, has nowhere to come from: it is closed. Under the
 * pointer a card turns a little after it.
 *
 * Only numbers are written, `--arrive` from 1 to 0 and the two tilts from -1 to 1, on the
 * card, where its words can read them too. Without script they stay at nought and every
 * cover is closed and flat, which is also how reduced motion has them.
 */
export function Stacks({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const hasFinePointer = useHasFinePointer();
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion) return;
    let frame = 0;
    let left = false;
    const arrivals: gsap.core.Tween[] = [];
    const setUp = () => {
      for (const card of root.querySelectorAll<HTMLElement>("[data-stack]")) {
        if (card.getBoundingClientRect().top <= window.innerHeight) continue;
        arrivals.push(
          gsap.fromTo(
            card,
            { "--arrive": 1 },
            {
              "--arrive": 0,
              // Slow to close, so the layers are still apart when enough of the cover is on screen.
              ease: "power1.in",
              scrollTrigger: { trigger: card.querySelector(".stack"), start: "top bottom", end: "bottom bottom", scrub: 0.4 },
            },
          ),
        );
      }
    };
    // Coming back to a page, it is where it was left only once the change is over and drawn.
    pageSettled().then(() => {
      if (!left) frame = requestAnimationFrame(setUp);
    });
    return () => {
      left = true;
      cancelAnimationFrame(frame);
      for (const arrival of arrivals) {
        arrival.scrollTrigger?.kill();
        arrival.revert();
      }
    };
  }, [prefersReducedMotion]);

  useEffect(() => {
    const root = ref.current;
    if (!root || !hasFinePointer || prefersReducedMotion) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const stack = (event.target as Element).closest("[data-stack]")?.querySelector<HTMLElement>(".stack");
      if (!stack) return;
      const box = stack.getBoundingClientRect();
      const across = gsap.utils.clamp(-1, 1, ((event.clientX - box.left) / box.width) * 2 - 1);
      const down = gsap.utils.clamp(-1, 1, ((event.clientY - box.top) / box.height) * 2 - 1);
      stack.style.setProperty("--tilt-x", across.toFixed(3));
      stack.style.setProperty("--tilt-y", down.toFixed(3));
    };
    root.addEventListener("pointermove", onMove, { passive: true });
    return () => root.removeEventListener("pointermove", onMove);
  }, [hasFinePointer, prefersReducedMotion]);

  return <div ref={ref}>{children}</div>;
}
