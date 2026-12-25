import { useSyncExternalStore } from "react";

/**
 * The state the header marks run on, shared by three owners that load separately:
 *
 *   Header        registers the two 40px slots the marks draw into
 *   Opening       lays the home page out in the main bundle, before three.js arrives
 *   MarkLayer     draws everything, in its own chunk, once three.js is in
 *
 * No three.js here, on purpose: this module ships in the main bundle with the
 * header and the opening, and the whole point of the split is that they cost
 * nothing while the 3D chunk is still on its way.
 *
 * Per-frame values live in plain mutable objects read inside useFrame. Only the
 * few things React must re-render on - slots, the end of the opening - go through
 * useSyncExternalStore.
 */

/* --------------------------------------------------------------------------- */
/* Inputs                                                                       */

export type Input = {
  /** Scroll velocity in px per 60fps frame, Lenis's unit. */
  velocity: number;
  /** Page scroll in px. */
  scroll: number;
  /** Pointer in viewport px; null until it moves, and always null on touch. */
  pointer: { x: number; y: number } | null;
  /** prefers-reduced-motion: every mark holds still. */
  still: boolean;
};

export const INPUT: Input = { velocity: 0, scroll: 0, pointer: null, still: false };

/** One drawn instance of a mark. */
export type Drive = {
  /** Assembly, 0 to 1. 1 is the finished mark. */
  progress: number;
  /** The element the mark sits over, for sizing and to aim its look. */
  anchor: HTMLElement | null;
  input: Input;
};

export const makeDrive = (progress = 1): Drive => ({ progress, anchor: null, input: INPUT });

/*
 * Writes go through named functions rather than inline assignments in components:
 * the objects are deliberately mutable and outside React, and the names keep that
 * visible at every call site.
 */
export function setProgress(drive: Drive, value: number) {
  drive.progress = value;
}

export function setAnchor(drive: Drive, element: HTMLElement | null) {
  drive.anchor = element;
}

export function setPointer(x: number, y: number) {
  INPUT.pointer = { x, y };
}

export function setScroll(scroll: number, velocity: number) {
  INPUT.scroll = scroll;
  INPUT.velocity = velocity;
}

export function setStill(still: boolean) {
  INPUT.still = still;
}

/* --------------------------------------------------------------------------- */
/* Header slots                                                                 */

export type SlotName = "mark" | "entry";
type Slots = Readonly<Record<SlotName, HTMLElement | null>>;

const NO_SLOTS: Slots = { mark: null, entry: null };
let slots: Slots = NO_SLOTS;
const slotListeners = new Set<() => void>();

export function registerSlot(name: SlotName, element: HTMLElement | null) {
  if (slots[name] === element) return;
  slots = { ...slots, [name]: element };
  slotListeners.forEach((listener) => listener());
}

function subscribeSlots(listener: () => void) {
  slotListeners.add(listener);
  return () => {
    slotListeners.delete(listener);
  };
}

export function useSlots(): Slots {
  return useSyncExternalStore(subscribeSlots, () => slots, () => NO_SLOTS);
}

/* --------------------------------------------------------------------------- */
/* The opening                                                                  */

/**
 * Whether the page is still being laid out (artboard/Opening.tsx). The 3D layer waits for it:
 * fetched and compiled in the middle of it, it cost the opening its smoothness, and the page
 * is half size then, with the header's slots nowhere near the header.
 */
let opened = false;
const openedListeners = new Set<() => void>();

export function setOpened() {
  opened = true;
  openedListeners.forEach((listener) => listener());
}

const isOpened = () => opened || !document.documentElement.classList.contains("opening-lock");

export function useOpened(): boolean {
  return useSyncExternalStore(
    (listener) => {
      openedListeners.add(listener);
      return () => {
        openedListeners.delete(listener);
      };
    },
    isOpened,
    () => false,
  );
}

/**
 * Whether this browser will give a canvas a WebGL context at all. Asked before the
 * 3D chunk is fetched: three throws while React renders when it cannot get one, and
 * that took the whole page down with it.
 */
export function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}
