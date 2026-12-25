import localFont from "next/font/local";

/**
 * Self-hosted: src/fonts/README.md has the sources and the commands that cut them.
 *
 * Geist sets the whole site, in two weights. One file holds Latin, Latin-1 and
 * Vietnamese, so the Đ of the name never pulls in a second one.
 */
export const geist = localFont({
  src: "../fonts/geist.woff2",
  weight: "400 500",
  variable: "--font-geist",
  display: "swap",
});

/**
 * Fraunces italic, cut down to the letters of "Võ Đoàn Anh Phi": 4.5KB for the one place
 * the site speaks in another voice. Any other text in it falls back to Georgia.
 */
export const wordmark = localFont({
  src: "../fonts/wordmark.woff2",
  weight: "500",
  style: "italic",
  variable: "--font-wordmark",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const fontVariables = [geist.variable, wordmark.variable].join(" ");
