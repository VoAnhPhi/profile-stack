"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { OBJECTS, PEERS } from "@/content/objects";
import { useHasFinePointer, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { Frame } from "./Frame";
import { announceObjects } from "./objectsReady";

/** Degrees an object leans for each px it is dragged in a frame, and the most it will. */
const LEAN = { perPx: 0.7, most: 14 };

/**
 * The objects around the opening. They bob a little (CSS), lean away from the pointer, and can
 * be picked up and put down anywhere in the opening, where they stay until the page is
 * reloaded. Decoration, so hidden from assistive tech and out of the tab order.
 *
 * Three nested boxes, one job each: the outer is placed by CSS and moved by dragging, the
 * middle moves with the pointer and leans, the inner bobs.
 */
export function FloatingObjects() {
  const ref = useRef<HTMLDivElement>(null);
  const hasFinePointer = useHasFinePointer();
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(announceObjects, []);

  // Nothing moves out of sight.
  useEffect(() => {
    const field = ref.current;
    if (!field) return;
    const observer = new IntersectionObserver(([entry]) => {
      field.toggleAttribute("data-resting", !entry.isIntersecting);
    });
    observer.observe(field);
    return () => observer.disconnect();
  }, []);

  // Dragging. Not on touch, where a finger that lands on an object is there to scroll.
  useEffect(() => {
    const field = ref.current;
    if (!field || !hasFinePointer) return;
    let stop: (() => void) | null = null;
    let cancelled = false;

    void Promise.all([import("gsap/Draggable"), import("gsap/InertiaPlugin")]).then(([{ Draggable }, { InertiaPlugin }]) => {
      if (cancelled) return;
      gsap.registerPlugin(Draggable, InertiaPlugin);
      const drags = Array.from(field.children, (object) => {
        const body = object.firstElementChild as HTMLElement;
        const lean = prefersReducedMotion ? null : gsap.quickTo(body, "rotation", { duration: 0.5, ease: "power3" });
        const settle = () => {
          lean?.(0);
          object.classList.remove("is-held");
        };
        return Draggable.create(object, {
          type: "x,y",
          bounds: field,
          edgeResistance: 0.75,
          inertia: !prefersReducedMotion,
          zIndexBoost: false,
          cursor: "grab",
          activeCursor: "grabbing",
          onPress: () => object.classList.add("is-held"),
          onDrag(this: Draggable) {
            lean?.(gsap.utils.clamp(-LEAN.most, LEAN.most, this.deltaX * LEAN.perPx));
          },
          onRelease: settle,
        })[0];
      });
      const keepInside = () => drags.forEach((drag) => drag.applyBounds(field));
      window.addEventListener("resize", keepInside);
      stop = () => {
        window.removeEventListener("resize", keepInside);
        drags.forEach((drag) => drag.kill());
      };
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [hasFinePointer, prefersReducedMotion]);

  // Parallax, and the size on a hovered object's frame.
  useEffect(() => {
    const field = ref.current;
    if (!field || !hasFinePointer) return;

    const onEnter = (event: Event) => {
      const object = event.currentTarget as HTMLElement;
      const size = object.querySelector("[data-frame-size]");
      if (size) size.textContent = `${object.offsetWidth} × ${object.offsetHeight}`;
    };
    const objects = Array.from(field.children) as HTMLElement[];
    objects.forEach((object) => object.addEventListener("pointerenter", onEnter));

    const moves = prefersReducedMotion
      ? []
      : objects.map((object, i) => {
          const body = object.firstElementChild;
          const to = { duration: 1.1, ease: "power3" };
          return { x: gsap.quickTo(body, "x", to), y: gsap.quickTo(body, "y", to), depth: OBJECTS[i].depth };
        });
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || field.hasAttribute("data-resting")) return;
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      moves.forEach((move) => {
        move.x(-x * 2 * move.depth);
        move.y(-y * 2 * move.depth);
      });
    };
    if (moves.length) window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      objects.forEach((object) => object.removeEventListener("pointerenter", onEnter));
      window.removeEventListener("pointermove", onMove);
      const bodies = objects.map((object) => object.firstElementChild);
      gsap.killTweensOf(bodies);
      gsap.set(bodies, { clearProps: "transform" });
    };
  }, [hasFinePointer, prefersReducedMotion]);

  return (
    <div ref={ref} className="objects" aria-hidden="true">
      {OBJECTS.map((object, i) => (
        <div
          key={object.id}
          data-object={object.id}
          data-cursor
          className="object"
          style={
            {
              "--i": i,
              "--peer": PEERS[object.peer].color,
              "--ratio": object.image.width / object.image.height,
              "--wide-x": `${object.wide.x}px`,
              "--wide-y": `${object.wide.y}%`,
              "--wide-w": object.wide.w,
              "--narrow-x": `${object.narrow.x}%`,
              "--narrow-top": `${object.narrow.top}px`,
              "--narrow-w": object.narrow.w,
            } as CSSProperties
          }
        >
          <div className="object__body">
            <div className="object__bob">
              <Image
                src={object.image}
                alt=""
                loading="eager"
                draggable={false}
                sizes={`(min-width: 1024px) ${object.wide.w}px, (min-width: 640px) ${Math.round(object.narrow.w * 1.3)}px, ${object.narrow.w}px`}
                className="object__img"
              />
              <Frame label={object.label} size />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
