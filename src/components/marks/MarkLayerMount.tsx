"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { MarkBoundary } from "./MarkBoundary";
import { hasWebGL, useOpened } from "./runtime";

/**
 * three.js never renders on the server and never sits in the main bundle: the mark layer is
 * its own chunk, and the header's posters cover the gap. Without WebGL the chunk is never
 * fetched and the posters stay.
 *
 * Once the page has loaded and the opening is over, not as soon as it hydrates: the chunk is
 * a quarter of a megabyte, and on a phone it was fetched alongside the fonts and images the
 * first screen was still waiting on.
 */
const MarkLayer = dynamic(
  async () => {
    if (!hasWebGL()) return () => null;
    return import("./MarkLayer");
  },
  { ssr: false },
);

const onLoad = (callback: () => void) => {
  window.addEventListener("load", callback);
  return () => window.removeEventListener("load", callback);
};

export function MarkLayerMount() {
  const loaded = useSyncExternalStore(
    onLoad,
    () => document.readyState === "complete",
    () => false,
  );

  const opened = useOpened();

  return <MarkBoundary>{loaded && opened && <MarkLayer />}</MarkBoundary>;
}
