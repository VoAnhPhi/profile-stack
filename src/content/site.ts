/**
 * Identity and contact. Names, places, dates and figures come from the CV, the October
 * 2026 "Software Engineer" one served at `cvPath`. The wording is Phi's own.
 */

export const SITE = {
  name: "Võ Đoàn Anh Phi",
  nameLatin: "Vo Doan Anh Phi",
  role: "Software Engineer",
  location: "Ho Chi Minh City, Vietnam",
  email: "voanhphi.dev@gmail.com",
  phone: "0866463002",

  /** Override with NEXT_PUBLIC_SITE_URL once the domain is decided. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://built-by-phi.vercel.app",

  /**
   * The first thing on the home page. "The screen you see" and "what's behind it" are the two
   * sides of the switch on the Work page; keep the two in step. The name is on its own because
   * it stands in a frame.
   */
  headline: {
    greeting: "Hey, I’m",
    name: "Phi",
    claim: "I build web and mobile apps, from the screen you see to the data behind it.",
  },

  /** Phi's own words. Spoken, first person, addressed to the reader. */
  intro:
    "I work on both frontend and backend, mostly with React, Next.js, React Native, " +
      "NestJS and PostgreSQL. I’ve built features for fintech, real estate, " +
      "healthcare and internal business tools, and I enjoy understanding how the " +
      "whole feature works, not just my part of the code.",

  /**
   * What search results and link previews get, which is not the same job as the
   * home page's greeting. A greeting spends the ~155 characters Google renders on words
   * that identify nobody. Same claims as `intro`, none of the hello.
   */
  description:
    "I’m Phi, a software engineer based in Ho Chi Minh City. I work with React, " +
    "Next.js, React Native, NestJS and PostgreSQL, building web and mobile " +
    "features across different products.",

  cvPath: "/cv/vo-doan-anh-phi-software-engineer.pdf",

  socials: [
    { label: "GitHub", href: "https://github.com/VoAnhPhi", handle: "@VoAnhPhi" },
    { label: "Email", href: "mailto:voanhphi.dev@gmail.com", handle: "voanhphi.dev@gmail.com" },
  ],

  availability: "Software Engineer roles",
} as const;
