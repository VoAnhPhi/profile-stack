import type { ReactNode } from "react";
import { ScrambleText } from "./ScrambleText";

export type Fact = { label: string; value: ReactNode };

/**
 * How every page opens: one statement, what follows it on the left, and the facts a
 * reader scans for on the right.
 */
export function PageIntro({
  title,
  facts,
  children,
}: {
  title: string;
  facts?: Fact[];
  children?: ReactNode;
}) {
  return (
    <header className="shell intro">
      <h1 className="max-w-[24ch] text-statement break-words">
        <ScrambleText text={title} />
      </h1>
      <div className="intro__grid">
        <div>{children}</div>
        {facts ? <Facts facts={facts} /> : null}
      </div>
    </header>
  );
}

/** Label and value, one under the other, or side by side across the page when `wide`. */
export function Facts({ facts, wide = false }: { facts: Fact[]; wide?: boolean }) {
  return (
    <dl className={wide ? "facts facts--wide" : "facts"}>
      {facts.map((fact) => (
        <div key={fact.label} className="facts__pair">
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
