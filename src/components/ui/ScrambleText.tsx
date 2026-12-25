"use client";

import { Fragment, useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

/**
 * Letters that turn over under the pointer: near it each one becomes a symbol in a colour,
 * holds while the pointer stays, and comes back when it leaves. The effect plnty.app runs on
 * its headline, measured there, with three things changed because copying them failed: the
 * reach is an ellipse in the row's own letters, the number lit at once is capped, and a box
 * takes the width of the symbol it shows, so nothing overlaps. The lines break where they did
 * before, however wide the symbols are.
 *
 * Every row on the page shares one set of listeners. The home page's opening drives the same
 * effect through `scrambleAt`, with a drawn cursor in place of the reader's.
 */

/** plnty's ten, plus five that read as code. MAX_WIDTH_RATIO decides which of them a row may use. */
const GLYPHS = [..."*!$><^@#%&/{};+="];

const INKS = ["#D51B0D", "#5646DD", "#EBA42E", "#29B681", "#8260DB", "#09D3CF"];

/** How much wider than the row's average letter a symbol may be, or a line grows past its column. */
const MAX_WIDTH_RATIO = 1.25;

/**
 * The pointer's reach, in the row's average letter across and in its line height down. Down
 * has to stay under half a line, or hovering one line turns letters in the next.
 */
const REACH_CHARS = 1.6;
const REACH_LINES = 0.42;

/** Share of a row that may be lit at once, and its limits: the words must stay legible. */
const LIT = { share: 0.3, least: 2, most: 12 };

const AWAY = -9999;
const randomIndex = (length: number) => (Math.random() * length) | 0;

/* --------------------------------------------------------------------------- */
/* One pointer for every row                                                    */

type Row = { turn: (x: number, y: number) => void; reset: () => void };
const rows = new Set<Row>();
const at = { x: AWAY, y: AWAY };
let frame = 0;
let stopListening: (() => void) | null = null;

/** Turns the letters around a point in the window, or none when called without one. */
export function scrambleAt(x = AWAY, y = AWAY) {
  at.x = x;
  at.y = y;
  schedule();
}

function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    rows.forEach((row) => row.turn(at.x, at.y));
  });
}

function listen() {
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    // A held button is a drag, and a drag over text selects it: what gets copied has to be
    // the sentence, not the symbols.
    if (event.buttons !== 0) scrambleAt();
    else scrambleAt(event.clientX, event.clientY);
  };
  const onLeave = () => scrambleAt();
  const onResize = () => rows.forEach((row) => row.reset());

  window.addEventListener("pointermove", onMove, { passive: true });
  // Scrolling moves the letters past a still pointer and fires no pointermove.
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", onResize);
  document.documentElement.addEventListener("pointerleave", onLeave);
  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", onResize);
    document.documentElement.removeEventListener("pointerleave", onLeave);
  };
}

function subscribe(row: Row) {
  rows.add(row);
  stopListening ??= listen();
  return () => {
    rows.delete(row);
    if (rows.size) return;
    stopListening?.();
    stopListening = null;
  };
}

/* --------------------------------------------------------------------------- */
/* One row                                                                      */

type Metrics = {
  /** Width of each letter, and of each symbol in GLYPHS, in px at the row's own size. */
  letters: number[];
  glyphs: number[];
  /** Indices into GLYPHS narrow enough for this row. */
  allowed: number[];
  average: number;
  fontSize: number;
  lineHeight: number;
};

/**
 * Measured off screen, in the row's own type: a symbol's width has to be known before it is
 * shown. Every string goes in at once and is read back after a single layout.
 */
function measure(root: HTMLElement, letters: string[]): Metrics {
  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;left:-9999px;top:0;white-space:pre;visibility:hidden;pointer-events:none";
  const type = getComputedStyle(root);
  for (const property of [
    "fontFamily",
    "fontSize",
    "fontWeight",
    "fontStyle",
    "fontVariationSettings",
    "fontFeatureSettings",
    "letterSpacing",
  ] as const) {
    probe.style[property] = type[property];
  }
  const spans = [...letters, ...GLYPHS].map((value) => {
    // A line each, so no pair of them kerns.
    const span = probe.appendChild(document.createElement("div")).appendChild(document.createElement("span"));
    span.textContent = value;
    return span;
  });
  document.body.appendChild(probe);
  const widths = spans.map((span) => span.getBoundingClientRect().width);
  probe.remove();

  const own = widths.slice(0, letters.length);
  const glyphs = widths.slice(letters.length);
  const average = own.reduce((sum, width) => sum + width, 0) / (own.length || 1);
  const allowed = GLYPHS.map((_, i) => i).filter((i) => glyphs[i] <= average * MAX_WIDTH_RATIO);
  const fontSize = parseFloat(type.fontSize) || 16;
  return {
    letters: own,
    glyphs,
    // A row of very narrow letters could admit none: the thinnest symbol rather than a hole.
    allowed: allowed.length ? allowed : [glyphs.indexOf(Math.min(...glyphs))],
    average,
    fontSize,
    lineHeight: parseFloat(type.lineHeight) || fontSize * 1.2,
  };
}

function makeRow(root: HTMLElement): Row {
  const cells = Array.from(root.querySelectorAll<HTMLElement>(".scramble-ch"));
  const inners = cells.map((cell) => cell.firstElementChild as HTMLElement);
  const letters = inners.map((inner) => inner.dataset.ch ?? "");
  const words = Array.from(root.querySelectorAll<HTMLElement>(".scramble-word"));
  const gaps = Array.from(root.querySelectorAll<HTMLElement>(".scramble-gap"));
  const lit = new Array<boolean>(cells.length).fill(false);
  const most = Math.min(LIT.most, Math.max(LIT.least, Math.round(cells.length * LIT.share)));
  let metrics: Metrics | null = null;

  /**
   * Room is made at once and given back slowly. Eased both ways, a wide letter coming back
   * landed in a box still as narrow as its symbol and sat on its neighbours.
   */
  const setWidth = (i: number, width: number, now: number) => {
    cells[i].style.transitionDuration = width > now + 0.5 ? "0ms" : "";
    cells[i].style.width = `${width}px`;
  };

  const turnBack = (i: number) => {
    inners[i].textContent = letters[i];
    inners[i].style.color = "";
    inners[i].style.translate = "";
  };

  /** A wider symbol would push the last word of a full line down, and the page with it. */
  const holdLines = (lineHeight: number) => {
    const tops = words.map((word) => word.offsetTop);
    gaps.forEach((gap, i) => gap.toggleAttribute("data-break", tops[i + 1] - tops[i] > lineHeight / 2));
    root.toggleAttribute("data-held", true);
  };

  const reset = () => {
    if (!metrics) return;
    metrics = null;
    root.removeAttribute("data-held");
    gaps.forEach((gap) => gap.removeAttribute("data-break"));
    cells.forEach((cell, i) => {
      lit[i] = false;
      turnBack(i);
      cell.style.width = "";
      cell.style.transitionDuration = "";
    });
  };

  const turn = (x: number, y: number) => {
    // The whole row first: on most frames the pointer is nowhere near it.
    const box = root.getBoundingClientRect();
    const near = x > box.left - 80 && x < box.right + 80 && y > box.top - 40 && y < box.bottom + 40;
    if (!near && !lit.includes(true)) return;
    if (!metrics) {
      // Measured on the first approach, and never in the fallback face.
      if (document.fonts?.status !== "loaded") return;
      metrics = measure(root, letters);
      holdLines(metrics.lineHeight);
      // `transition: width` needs a length to start from.
      cells.forEach((cell, i) => (cell.style.width = `${metrics!.letters[i]}px`));
    }
    const { average, lineHeight, fontSize, allowed, glyphs } = metrics;

    // Read everything, then write. The opening draws the page at half size, so distances on
    // screen are brought back to the size the row was measured at.
    const scale = root.offsetWidth ? box.width / root.offsetWidth : 1;
    const boxes = cells.map((cell) => cell.getBoundingClientRect());
    const chosen = new Set(
      boxes
        .map((cell, i) => ({
          i,
          distance: Math.hypot(
            (x - (cell.left + cell.width / 2)) / (average * REACH_CHARS * scale),
            (y - (cell.top + cell.height / 2)) / (lineHeight * REACH_LINES * scale),
          ),
        }))
        .filter((entry) => entry.distance < 1)
        .sort((a, b) => a.distance - b.distance)
        .slice(0, most)
        .map((entry) => entry.i),
    );

    cells.forEach((_, i) => {
      // Only on the way in and out: re-rolled every frame it reads as noise.
      if (chosen.has(i) === lit[i]) return;
      lit[i] = !lit[i];
      const now = boxes[i].width / scale;
      if (!lit[i]) {
        turnBack(i);
        setWidth(i, metrics!.letters[i], now);
        return;
      }
      let glyph = allowed[randomIndex(allowed.length)];
      // Two neighbours on the same symbol look like a fault.
      if (i > 0 && GLYPHS[glyph] === inners[i - 1].textContent) {
        glyph = allowed[(allowed.indexOf(glyph) + 1) % allowed.length];
      }
      inners[i].textContent = GLYPHS[glyph];
      inners[i].style.color = INKS[randomIndex(INKS.length)];
      inners[i].style.translate = `0 ${(0.02 + Math.random() * 0.035) * fontSize}px`;
      setWidth(i, glyphs[glyph], now);
    });
  };

  return { turn, reset };
}

export function ScrambleText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!ref.current || prefersReducedMotion) return;
    const row = makeRow(ref.current);
    const unsubscribe = subscribe(row);
    return () => {
      unsubscribe();
      row.reset();
    };
  }, [text, prefersReducedMotion]);

  return (
    <>
      {/* What is read out, and it never changes. Out of selection, or dragging across a
          heading copied the sentence twice. */}
      <span className="sr-only select-none">{text}</span>
      <span ref={ref} aria-hidden="true" className="scramble">
        {text.split(" ").map((word, i) => (
          <Fragment key={i}>
            {i > 0 ? <span className="scramble-gap"> </span> : null}
            {/* Whole words, or a line could break between any two letters. */}
            <span className="scramble-word">
              {Array.from(word).map((char, j) => (
                <span key={j} className="scramble-ch">
                  <span className="scramble-ch__i" data-ch={char}>
                    {char}
                  </span>
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}
