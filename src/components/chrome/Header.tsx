"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SITE } from "@/content/site";
import { Icon } from "@/components/icons/Icon";
import { PageLink } from "@/components/ui/PageLink";
import { registerSlot, type SlotName } from "@/components/marks/runtime";

/** Contact is the foot of every page, so its link stays on the page the reader is on. */
const NAV = [
  { label: "Work", href: "/work", within: "/work" },
  { label: "About", href: "/about", within: "/about" },
  { label: "CV", href: "/cv", within: "/cv" },
  { label: "Contact", href: "#contact", within: null },
];

/**
 * Registers a 40px box with the mark layer, which draws into it. Made once, at
 * module level: a ref callback made in render is a new function every render, and
 * React would unregister and re-register the slot each time the header re-renders.
 */
const slot = (name: SlotName) => (element: HTMLSpanElement | null) => {
  registerSlot(name, element);
  return () => registerSlot(name, null);
};
const markSlot = slot("mark");
const entrySlot = slot("entry");

/**
 * Fixed header, 64px: the mark, which leads home, four links, and the way into the studio.
 * It takes a hairline and a backdrop once the page has moved under it. All four links fit a
 * phone, so there is no menu to open.
 *
 * Two 3D objects bracket it, drawn by the mark layer into the slots below: the mark
 * on the left - the mascot unless the reader chose otherwise - and on the right the
 * way into the studio, where they can choose. Until the 3D chunk arrives, and on a
 * machine without WebGL, each slot shows a flat poster.
 */
export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`site-header fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        scrolled ? "border-divider bg-canvas/90 backdrop-blur-md" : "border-transparent"
      }`}
    >
      <div className="shell flex h-16 items-center gap-1 min-[360px]:gap-4 sm:gap-6">
        <PageLink href="/" aria-label={`${SITE.nameLatin}, home`} data-cursor className="mr-auto shrink-0">
          <span ref={markSlot} className="mark-slot">
            <Image
              src="/img/mascot/poster.webp"
              alt=""
              width={40}
              height={40}
              loading="eager"
              className="mark-slot__poster"
            />
          </span>
        </PageLink>

        <nav aria-label="Main" className="shrink-0">
          <ul className="flex items-center">
            {NAV.map((item) => {
              const current = item.within !== null && pathname.startsWith(item.within);
              return (
                <li key={item.label}>
                  <PageLink
                    href={item.href}
                    data-cursor
                    aria-current={current ? "page" : undefined}
                    className={`flex h-11 items-center px-1.5 text-[0.875rem] transition-colors duration-200 hover:text-accent min-[360px]:px-2.5 min-[360px]:text-[0.9375rem] sm:px-3.5 ${
                      current ? "text-ink underline decoration-accent decoration-2 underline-offset-[0.5em]" : "text-ink-soft"
                    }`}
                  >
                    {item.label}
                  </PageLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <PageLink
          href="/studio"
          aria-label="Studio: change how this header looks"
          data-cursor
          data-cursor-label="Make it yours"
          className="shrink-0"
        >
          <span ref={entrySlot} className="mark-slot">
            <Icon name="spark" size={22} className="mark-slot__poster" />
          </span>
        </PageLink>
      </div>
    </header>
  );
}
