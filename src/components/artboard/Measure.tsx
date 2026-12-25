"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gsap } from "gsap";
import { useHasFinePointer, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { Frame } from "./Frame";

type Axis = "x" | "y";
type Rect = { left: number; top: number; right: number; bottom: number };
type Box = Rect & { name: string; el: HTMLElement };

/** The space between two boxes. All in px, from the corner of the measured area. */
type Gap = { axis: Axis; size: number; band: Rect; boxes: [Box, Box]; pulls: boolean };

/** How far past a box's side a point may be and still count as level with it: where two gaps cross. */
const LEVEL = 60;
/** Two boxes face each other only if they overlap by this much, in px. */
const FACING = 8;
/** The least and the most a gap can be pulled to, in px. */
const PULL = { least: 0, most: 220 };

const along = (box: Rect, axis: Axis) => (axis === "x" ? [box.left, box.right] : [box.top, box.bottom]);
const across = (box: Rect, axis: Axis) => along(box, axis === "x" ? "y" : "x");

/** The space from one box to the next on an axis, as long as the two face each other. */
function between(before: Box, after: Box, axis: Axis): Gap | null {
  const [a, b] = [across(before, axis), across(after, axis)];
  const [from, to] = [Math.max(a[0], b[0]), Math.min(a[1], b[1])];
  const [start, end] = [along(before, axis)[1], along(after, axis)[0]];
  if (to - from < FACING || end - start < 1) return null;
  return {
    axis,
    size: Math.round(end - start),
    band: axis === "x" ? { left: start, right: end, top: from, bottom: to } : { left: from, right: to, top: start, bottom: end },
    boxes: [before, after],
    pulls: false,
  };
}

/**
 * The gap a point is in: from the nearest box on one side to the nearest on the other, across
 * or down, whichever two are closer together.
 */
function gapAt(x: number, y: number, boxes: Box[]): Gap | null {
  if (boxes.some((box) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)) return null;
  const on = (axis: Axis, slack: number) => {
    const [at, level] = axis === "x" ? [x, y] : [y, x];
    let before: Box | null = null;
    let after: Box | null = null;
    for (const box of boxes) {
      const [from, to] = across(box, axis);
      if (level < from - slack || level > to + slack) continue;
      const [start, end] = along(box, axis);
      if (end <= at && (!before || end > along(before, axis)[1])) before = box;
      if (start >= at && (!after || start < along(after, axis)[0])) after = box;
    }
    return before && after ? between(before, after, axis) : null;
  };
  for (const slack of [0, LEVEL]) {
    const found = [on("x", slack), on("y", slack)].filter((gap) => gap !== null);
    if (found.length) return found.sort((a, b) => a.size - b.size)[0];
  }
  return null;
}

const samePair = (a: Gap | null, b: Gap | null) =>
  a === b || Boolean(a && b && a.axis === b.axis && a.boxes[0].el === b.boxes[0].el && a.boxes[1].el === b.boxes[1].el);

const place = (rect: Rect): CSSProperties => ({
  left: rect.left,
  top: rect.top,
  width: rect.right - rect.left,
  height: rect.bottom - rect.top,
});

/**
 * Shows the space between things, the way a design tool does. Everything inside marked
 * `data-box` is a box, named by the attribute; with the pointer between two of them both are
 * framed, and the space is filled in and carries its size.
 *
 * A gap can be pulled too, like an auto layout's: the area lays itself out from `--gap-x` and
 * `--gap-y`, a drag writes the one it is on, and letting go lets it spring back. Which gaps
 * answer to those is not declared anywhere: each is tried as it is found, by a nudge that is
 * taken back before anything is painted.
 *
 * Mouse only, and hidden from assistive tech: something to come across, that nothing on the
 * page depends on.
 */
export function Measure({ className = "", children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const marksRef = useRef<HTMLDivElement>(null);
  const hasFinePointer = useHasFinePointer();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [gap, setGap] = useState<Gap | null>(null);

  useEffect(() => {
    const root = ref.current;
    const marks = marksRef.current;
    if (!root || !marks || !hasFinePointer) return;

    /** What is on screen now, and whether a hand, or the spring after it, has hold of it. */
    let shown: Gap | null = null;
    let held = false;
    let drag: { at: number; from: number; way: number } | null = null;
    let spring: gsap.core.Tween | null = null;
    let frame = 0;
    const pointer = { x: -1, y: -1 };

    const measure = (el: HTMLElement, area = root.getBoundingClientRect()): Box => {
      const box = el.getBoundingClientRect();
      return {
        el,
        name: el.dataset.box ?? "",
        left: box.left - area.left,
        right: box.right - area.left,
        top: box.top - area.top,
        bottom: box.bottom - area.top,
      };
    };
    const again = (gap: Gap) => between(measure(gap.boxes[0].el), measure(gap.boxes[1].el), gap.axis);

    const property = (axis: Axis) => `--gap-${axis}`;
    const sizeOf = (axis: Axis) => parseFloat(getComputedStyle(root).getPropertyValue(property(axis))) || 0;
    const canPull = (gap: Gap) => {
      root.style.setProperty(property(gap.axis), `${sizeOf(gap.axis) + 10}px`);
      const nudged = again(gap);
      root.style.removeProperty(property(gap.axis));
      return nudged !== null && Math.abs(nudged.size - gap.size) > 4;
    };

    const show = (next: Gap | null) => {
      if (!samePair(shown, next)) {
        shown?.boxes.forEach((box) => box.el.removeAttribute("data-measured"));
        next?.boxes.forEach((box) => box.el.setAttribute("data-measured", ""));
        if (next) next.pulls = canPull(next);
      } else if (next && shown) {
        next.pulls = shown.pulls;
        if (next.size === shown.size && next.band.left === shown.band.left && next.band.top === shown.band.top) return;
      }
      shown = next;
      setGap(next);
    };

    const look = () => {
      frame = 0;
      const area = root.getBoundingClientRect();
      const x = pointer.x - area.left;
      const y = pointer.y - area.top;
      marks.style.setProperty("--at-x", `${x}px`);
      marks.style.setProperty("--at-y", `${y}px`);
      if (held && shown) return show(again(shown) ?? shown);
      // Asked of the page rather than worked out: the header may be over this, or a cover open.
      const hit = document.elementFromPoint(pointer.x, pointer.y);
      if (!hit || !root.contains(hit) || hit.closest("[data-box]")) return show(null);
      show(gapAt(x, y, Array.from(root.querySelectorAll<HTMLElement>("[data-box]"), (el) => measure(el, area))));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(look);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (drag && shown) {
        const moved = (shown.axis === "x" ? event.clientX : event.clientY) - drag.at;
        root.style.setProperty(property(shown.axis), `${gsap.utils.clamp(PULL.least, PULL.most, drag.from + moved * drag.way)}px`);
      }
      schedule();
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || event.pointerType === "touch" || !shown?.pulls) return;
      if (!(event.target as Element).closest(".measure__gap")) return;
      // Or the pull would select the text it passes.
      event.preventDefault();
      const { axis, band } = shown;
      const from = sizeOf(axis);
      spring?.kill();
      held = true;
      marks.toggleAttribute("data-held", true);
      drag =
        axis === "x"
          ? // Both sides give way, so the edge being pulled moves half as far as the gap grows.
            { at: event.clientX, from, way: event.clientX - root.getBoundingClientRect().left < (band.left + band.right) / 2 ? -2 : 2 }
          : // What is above stays, and everything below moves.
            { at: event.clientY, from, way: 1 };
    };

    const letGo = () => {
      held = false;
      if (shown) root.style.removeProperty(property(shown.axis));
      schedule();
    };
    const onUp = () => {
      if (!drag || !shown) return;
      drag = null;
      marks.toggleAttribute("data-held", false);
      const name = property(shown.axis);
      const pulled = sizeOf(shown.axis);
      root.style.removeProperty(name);
      const rest = sizeOf(shown.axis);
      if (prefersReducedMotion || Math.abs(pulled - rest) < 1) return letGo();
      const size = { now: pulled };
      const write = () => root.style.setProperty(name, `${size.now}px`);
      write();
      spring = gsap.to(size, {
        now: rest,
        duration: 0.9,
        ease: "elastic.out(1, 0.5)",
        onUpdate: () => {
          write();
          look();
        },
        onComplete: letGo,
      });
    };

    const onLeave = () => {
      pointer.x = pointer.y = -1;
      schedule();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      cancelAnimationFrame(frame);
      spring?.kill();
      root.style.removeProperty("--gap-x");
      root.style.removeProperty("--gap-y");
      show(null);
    };
  }, [hasFinePointer, prefersReducedMotion]);

  return (
    <div ref={ref} className={`measure ${className}`}>
      {children}
      <div ref={marksRef} className="measure__marks" aria-hidden="true">
        {gap ? (
          <>
            {gap.boxes.map((box) => (
              <div key={box.name} className="measure__box" style={place(box)}>
                <Frame label={box.name} />
              </div>
            ))}
            <div
              key={gap.boxes.map((box) => box.name).join() + gap.axis}
              className="measure__gap"
              data-axis={gap.axis}
              data-cursor={gap.pulls ? "" : undefined}
              data-cursor-label={gap.pulls ? "Pull the gap" : undefined}
              style={{ ...place(gap.band), "--from-x": `${gap.band.left}px`, "--from-y": `${gap.band.top}px` } as CSSProperties}
            >
              <i />
              <span>{gap.size}</span>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
