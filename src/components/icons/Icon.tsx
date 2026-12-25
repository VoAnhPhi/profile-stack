import type { ReactNode, SVGProps } from "react";

/**
 * The few icons the interface needs, on a 24 grid at 1.5 stroke. An icon here says what a
 * control does (copy, close, opens elsewhere); none are drawn for decoration.
 */
export type IconName = "external" | "download" | "copy" | "check" | "close" | "previous" | "next" | "spark";

const PATHS: Record<IconName, ReactNode> = {
  external: <path d="M7.5 16.5 16.5 7.5M9 7.5h7.5V15" />,
  download: <path d="M12 4.5v10.75M7.5 11 12 15.5l4.5-4.5M5.5 19.5h13" />,
  copy: (
    <>
      <rect x="8.75" y="8.75" width="10.75" height="10.75" rx="2.25" />
      <path d="M15.25 8.75V6.5a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 2v6.75a2 2 0 0 0 2 2h2.25" />
    </>
  ),
  check: <path d="m5.5 12.5 4.25 4.25 8.75-9.5" />,
  close: <path d="m6.5 6.5 11 11m0-11-11 11" />,
  previous: <path d="M14.5 5.5 8 12l6.5 6.5" />,
  next: <path d="M9.5 5.5 16 12l-6.5 6.5" />,
  spark: <path d="M12 4c.6 4.9 3.1 7.4 8 8-4.9.6-7.4 3.1-8 8-.6-4.9-3.1-7.4-8-8 4.9-.6 7.4-3.1 8-8Z" />,
};

export type IconProps = SVGProps<SVGSVGElement> & { name: IconName; size?: number };

export function Icon({ name, size = 20, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}
