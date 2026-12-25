"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ENTRY_COPY, MARK_COPY } from "@/content/marks";
import { SEEN_KEY } from "@/components/artboard/openingPolicy";
import {
  resetPrefs,
  setPrefs,
  useHeaderPrefs,
  type EntryId,
  type MarkId,
} from "@/lib/headerPrefs";
import { PageIntro } from "@/components/ui/PageIntro";
import { Section } from "@/components/ui/Section";
import { MarkBoundary } from "@/components/marks/MarkBoundary";
import {
  hasWebGL,
  makeDrive,
  setAnchor,
  setProgress,
  type Drive,
} from "@/components/marks/runtime";

/**
 * The studio: where a visitor chooses the header's mark, the object that brought
 * them here, and sees the opening again.
 *
 * Choices apply at once - the real header above is the preview - and are kept in
 * this browser only (lib/headerPrefs.ts).
 *
 * The page text renders on the server; the previews are drawn by a canvas that
 * arrives in its own chunk, under the header like any page content.
 */

/** Without WebGL the previews stay empty; the page, and the header's posters, still work. */
const StudioCanvas = dynamic(async () => (hasWebGL() ? import("./StudioCanvas") : () => null), { ssr: false });

const RULES = [
  ["What happens", "The home page is laid out in front of you on an artboard, then fills the window."],
  ["Once", "It plays on the first visit to the home page and not again for the rest of the visit."],
  ["In a hurry", "Any click, key or scroll speeds it up."],
] as const;

/**
 * The opening again, as a first visit gets it: by being one. Forgetting that this visit has
 * seen it and loading the home page is all a replay is.
 */
function replayOpening() {
  try {
    sessionStorage.removeItem(SEEN_KEY);
  } catch {
    // Storage off: it has never been remembered.
  }
  // A load, not a navigation: the opening is set up before React is there.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/");
}

/* Preview drives, one per card, outside React like every other mark input. */
const MARK_STAGE: Record<MarkId, Drive> = {
  mascot: makeDrive(),
  phin: makeDrive(),
  monogram: makeDrive(),
  cube: makeDrive(),
  keycap: makeDrive(),
  plane: makeDrive(),
};
const ENTRY_STAGE: Record<EntryId, Drive> = {
  palette: makeDrive(),
  dial: makeDrive(),
  brush: makeDrive(),
  toggle: makeDrive(),
  faders: makeDrive(),
  gear: makeDrive(),
  wand: makeDrive(),
  swatches: makeDrive(),
  roller: makeDrive(),
};

/** Marks the object in use, and picks another. */
function Choice({ group, checked, onSelect, name }: { group: string; checked: boolean; onSelect: () => void; name: string }) {
  return (
    <div className="switch shrink-0">
      <label data-cursor>
        <input type="radio" name={group} checked={checked} onChange={onSelect} aria-label={`Use the ${name.toLowerCase()}`} />
        {checked ? "In use" : "Use this"}
      </label>
    </div>
  );
}

export function Studio() {
  const prefs = useHeaderPrefs();
  const [assembly, setAssembly] = useState<Record<MarkId, number>>({
    mascot: 100,
    phin: 100,
    monogram: 100,
    cube: 100,
    keycap: 100,
    plane: 100,
  });

  const markStages: Record<MarkId, RefObject<HTMLDivElement | null>> = {
    mascot: useRef<HTMLDivElement>(null),
    phin: useRef<HTMLDivElement>(null),
    monogram: useRef<HTMLDivElement>(null),
    cube: useRef<HTMLDivElement>(null),
    keycap: useRef<HTMLDivElement>(null),
    plane: useRef<HTMLDivElement>(null),
  };
  const entryStages: Record<EntryId, RefObject<HTMLDivElement | null>> = {
    palette: useRef<HTMLDivElement>(null),
    dial: useRef<HTMLDivElement>(null),
    brush: useRef<HTMLDivElement>(null),
    toggle: useRef<HTMLDivElement>(null),
    faders: useRef<HTMLDivElement>(null),
    gear: useRef<HTMLDivElement>(null),
    wand: useRef<HTMLDivElement>(null),
    swatches: useRef<HTMLDivElement>(null),
    roller: useRef<HTMLDivElement>(null),
  };

  useEffect(() => {
    MARK_COPY.forEach(({ id }) => setAnchor(MARK_STAGE[id], markStages[id].current));
    ENTRY_COPY.forEach(({ id }) => setAnchor(ENTRY_STAGE[id], entryStages[id].current));
    // The ref objects are stable for the life of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrub = (id: MarkId, value: number) => {
    setProgress(MARK_STAGE[id], value / 100);
    setAssembly((current) => ({ ...current, [id]: value }));
  };

  const replayAssembly = (id: MarkId) => {
    const proxy = { v: 0 };
    gsap.to(proxy, { v: 100, duration: 1.8, ease: "none", onUpdate: () => scrub(id, Math.round(proxy.v)) });
  };

  return (
    <main id="top">
      <PageIntro title="Make the header your own.">
        <p className="max-w-[56ch] text-ink-soft">
          Choose the small objects shown in the corners of the site and replay the opening.
          Your choices stay in this browser.
        </p>
      </PageIntro>

      <div className="mt-[calc(var(--section-gap)/2)]">
        <Section id="mark" title="The mark" aside="Top left, every page">
          <p className="max-w-[60ch] text-ink-soft">
            This object moves with your cursor and reacts as you scroll. Use the slider to
            see how it comes together.
          </p>

          <div role="radiogroup" aria-labelledby="mark-title" className="mt-7 grid gap-x-6 gap-y-10 sm:grid-cols-2">
            {MARK_COPY.map(({ id, name, blurb }) => (
              <article key={id} className="flex flex-col">
                <div ref={markStages[id]} className="relative aspect-[4/3] w-full rounded-[0.875rem] bg-canvas-sunk" />

                <div className="mt-4 flex items-center justify-between gap-4">
                  <h3 className="text-sub">{name}</h3>
                  <Choice group="studio-mark" checked={prefs.mark === id} onSelect={() => setPrefs({ mark: id })} name={name} />
                </div>
                <p className="mt-1.5 text-ink-soft">{blurb}</p>

                {/* Pinned to the card's foot, so the bars line up across a row whatever the blurb's length. */}
                <div className="mt-auto flex items-center gap-4 pt-4 text-small">
                  <label htmlFor={`assembly-${id}`} className="shrink-0 text-muted">
                    Assembly
                  </label>
                  <input
                    id={`assembly-${id}`}
                    type="range"
                    min={0}
                    max={100}
                    value={assembly[id]}
                    onChange={(event) => scrub(id, Number(event.target.value))}
                    className="h-8 w-full accent-[var(--ink)]"
                  />
                  <button
                    type="button"
                    data-cursor
                    onClick={() => replayAssembly(id)}
                    aria-label={`Build the ${name.toLowerCase()} again`}
                    className="text-link shrink-0 py-2"
                  >
                    Build
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section id="entry" title="The way in" aside="Top right, every page">
          <p className="max-w-[60ch] text-ink-soft">
            Pick another small object for the top-right corner. Each one reacts a little
            differently.
          </p>

          <div role="radiogroup" aria-labelledby="entry-title" className="mt-7 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3">
            {ENTRY_COPY.map(({ id, name, blurb }) => (
              <article key={id} className="flex flex-col">
                <div ref={entryStages[id]} className="aspect-square w-full rounded-[0.875rem] bg-canvas-sunk" />
                <h3 className="mt-4 text-sub">{name}</h3>
                <p className="mt-1 text-ink-soft">{blurb}</p>
                <div className="mt-auto pt-4">
                  <Choice group="studio-entry" checked={prefs.entry === id} onSelect={() => setPrefs({ entry: id })} name={name} />
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section id="opening" title="The opening" aside="Once per visit">
          <dl className="max-w-[64ch]">
            {RULES.map(([name, text]) => (
              <div key={name} className="grid gap-x-6 gap-y-1 border-t border-divider py-3.5 first:border-t-0 first:pt-0 sm:grid-cols-[9rem_minmax(0,1fr)]">
                <dt className="text-muted">{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>

          <button type="button" data-cursor onClick={replayOpening} className="button button--main mt-6">
            Replay the opening
          </button>
        </Section>

        <Section id="reset" title="Your choices">
          <p className="max-w-[60ch] text-ink-soft">Saved in this browser. Resetting site data will clear your choices.</p>
          <button type="button" data-cursor onClick={() => resetPrefs()} className="button mt-5">
            Reset to default
          </button>
        </Section>
      </div>

      <MarkBoundary>
        <StudioCanvas
          marks={MARK_COPY.map(({ id }) => ({ id, track: markStages[id], drive: MARK_STAGE[id] }))}
          entries={ENTRY_COPY.map(({ id }) => ({ id, track: entryStages[id], drive: ENTRY_STAGE[id] }))}
        />
      </MarkBoundary>
    </main>
  );
}
