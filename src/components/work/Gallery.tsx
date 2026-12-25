"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Shot } from "@/content/projects";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { Icon } from "@/components/icons/Icon";

/** Every gallery file is 16:10; this is that ratio for the boxes that reserve its space. */
const WIDTH = 1600;
const HEIGHT = 1000;

/**
 * The project's screens. In the grid they are about 540px wide, which shows a layout but
 * not its type, so each opens in a full-window viewer: arrow keys and buttons to move,
 * Esc to leave. A native dialog, so focus is held inside it and handed back on close.
 */
export function Gallery({ title, shots }: { title: string; shots: Shot[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  /** The file the grid drew for each shot, shown under the large one until it arrives. */
  const [drawn, setDrawn] = useState<string[]>([]);
  const { lenisRef } = useSmoothScroll();
  const total = shots.length;

  const step = useCallback(
    (by: number) => setOpen((at) => (at === null ? at : (at + by + total) % total)),
    [total],
  );

  const isOpen = open !== null;
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;
    dialog.showModal();
    // The page behind must hold still: Lenis listens on the window, dialog or not.
    const lenis = lenisRef.current;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [isOpen, lenisRef]);

  const shot = open === null ? null : shots[open];

  return (
    <>
      <ul ref={gridRef} className="gallery">
        {shots.map((item, i) => (
          <li key={item.src}>
            <button
              type="button"
              onClick={() => {
                setDrawn(Array.from(gridRef.current?.querySelectorAll("img") ?? [], (img) => img.currentSrc));
                setOpen(i);
              }}
              data-cursor
              data-cursor-label="View full size"
              aria-label={`View full size: ${item.caption}`}
              className="block w-full text-left"
            >
              <Image
                src={item.src}
                alt=""
                width={WIDTH}
                height={HEIGHT}
                sizes="(min-width: 1216px) 548px, (min-width: 640px) 46vw, 92vw"
                className="gallery__img"
              />
              <span className="mt-2.5 block text-small text-muted">{item.caption}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={`${title} screens`}
        className="viewer"
        onClose={() => setOpen(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        {shot && open !== null ? (
          <>
            <div className="flex items-center gap-1 px-4 py-3 sm:px-6">
              <p aria-live="polite" className="mr-auto text-[0.9375rem]">
                {shot.caption}
                <span className="ml-3 text-muted tabular-nums">
                  {open + 1} of {total}
                </span>
              </p>
              <button type="button" className="icon-button" aria-label="Previous screen" onClick={() => step(-1)}>
                <Icon name="previous" />
              </button>
              <button type="button" className="icon-button" aria-label="Next screen" onClick={() => step(1)}>
                <Icon name="next" />
              </button>
              <button type="button" className="icon-button" aria-label="Close" onClick={() => dialogRef.current?.close()}>
                <Icon name="close" />
              </button>
            </div>
            <div className="px-4 pb-4 sm:px-6 sm:pb-6">
              <Image
                key={shot.src}
                src={shot.src}
                alt={`${title}: ${shot.caption}`}
                width={WIDTH}
                height={HEIGHT}
                sizes="100vw"
                loading="eager"
                className="viewer__img"
                style={drawn[open] ? { backgroundImage: `url("${drawn[open]}")` } : undefined}
              />
            </div>
          </>
        ) : null}
      </dialog>
    </>
  );
}
