/** How Phi works, from a request to a finished feature. Opens the About page. */

export const HOW_I_BUILD_HEADLINE = "I like understanding the whole feature.";

export const HOW_I_BUILD_LEAD =
  "I usually start by figuring out what the feature needs to do, who will use it, and how the data should move through the system. Then I work through the UI, API and details that make it usable. It’s not always a straight line, but I like being involved from the first discussion to the final check.";

export type BuildPrinciple = {
  id: string;
  title: string;
  body: string;
  /** An aside under the body. Shorter and blunter than it. */
  note?: string;
};

export const BUILD_PRINCIPLES: BuildPrinciple[] = [
  {
    id: "start-with-flow",
    title: "Understand the user flow",
    body: "Before jumping into components or endpoints, I try to understand what users need to do and what should happen at each step.",
    note: "Clear flows make implementation easier.",
  },
  {
    id: "connect-pieces",
    title: "Know how the pieces connect",
    body: "I enjoy working across the UI, API and database because it helps me see where a problem really comes from. I don’t want to stop at making a screen look right.",
    note: "I like knowing what happens after the button click.",
  },
  {
    id: "make-it-usable",
    title: "Check what happens outside the happy path",
    body: "I test how a feature behaves with real inputs, loading states and errors. A screen can look finished while the full flow still needs work.",
    note: "Loading, empty and error states matter too.",
  },
];

/** A compact view of how the author moves from a request to a working feature. */
export const BUILD_STEPS = [
  "Understand the request",
  "Sketch the user flow",
  "Plan the data",
  "Agree on the API and responsibilities",
  "Build and connect the pieces",
  "Test the complete flow",
] as const;
