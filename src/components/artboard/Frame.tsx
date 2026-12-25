import { PEERS, type PeerId } from "@/content/objects";

/**
 * The selection frame of a design tool: a line, four handles, a name above and, where it is
 * known, a size below. It fills whatever positioned box it is put in (globals.css, "Frames
 * and cursors") and takes the colour of whoever holds it.
 */
export function Frame({ label, size = false, className = "" }: { label?: string; size?: boolean; className?: string }) {
  return (
    <span className={`frame ${className}`} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      {label ? <span className="frame__label">{label}</span> : null}
      {size ? <span className="frame__size" data-frame-size /> : null}
    </span>
  );
}

/** Someone else's cursor on the page: an arrow with a name on it. */
export function Peer({ who }: { who: PeerId }) {
  const { name, color } = PEERS[who];
  return (
    <span className="peer" data-peer={who} style={{ "--peer": color } as React.CSSProperties} aria-hidden="true">
      <svg width="16" height="18" viewBox="0 0 16 18">
        <path d="M1.5 1.5 14 8.2 8.2 10 5.4 15.7Z" fill="var(--peer)" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      <span className="peer__name">{name}</span>
    </span>
  );
}
