/**
 * The objects around the opening of the home page: the layers Phi works on, in the same words
 * as the project cards.
 *
 * Modelled and rendered with docs/concepts/objects/objects.py. A phin and a keycap from the
 * first set are kept there.
 */

import type { StaticImageData } from "next/image";
import braces from "./braces.webp";
import database from "./database.webp";
import windowImage from "./window.webp";

/**
 * The named cursors that lay the home page out. Three are the layers of a project, the
 * fourth is the person working on all of them.
 */
export const PEERS = {
  interface: { name: "Interface", color: "#b42318" },
  api: { name: "API", color: "#2f5bd8" },
  data: { name: "Data", color: "#0b7a51" },
  phi: { name: "Phi", color: "#141413" },
} as const;

export type PeerId = keyof typeof PEERS;

/**
 * Centre of the object, in px from the middle of the page and in percent of the opening's
 * height, and its width in px. From the middle, so they stay by the text on any screen.
 */
type Beside = { x: number; y: number; w: number };

/** Centre across in percent, the gap to the top edge and the width in px. */
type Above = { x: number; top: number; w: number };

export type FloatingObject = {
  id: string;
  label: string;
  /** Whose colour its frame takes. */
  peer: PeerId;
  image: StaticImageData;
  /** Beside the text, on a screen with the room for it. */
  wide: Beside;
  /** In a row next to the portrait, on anything narrower. */
  narrow: Above;
  /** How far it moves against the pointer, in px. */
  depth: number;
};

export const OBJECTS: FloatingObject[] = [
  {
    id: "window",
    label: "Interface",
    peer: "interface",
    image: windowImage,
    wide: { x: -416, y: 36, w: 112 },
    narrow: { x: 47, top: 26, w: 60 },
    depth: 12,
  },
  {
    id: "braces",
    label: "API",
    peer: "api",
    image: braces,
    wide: { x: 396, y: 25, w: 80 },
    narrow: { x: 69, top: 20, w: 42 },
    depth: 16,
  },
  {
    id: "database",
    label: "Data",
    peer: "data",
    image: database,
    wide: { x: 414, y: 65, w: 88 },
    narrow: { x: 88, top: 30, w: 46 },
    depth: 10,
  },
];
