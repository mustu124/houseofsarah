import localFont from "next/font/local";

/*
 * Brand fonts, ONE LINE EACH.
 *
 * The real brand fonts (from Canva) are:
 *   header     = The Seasons
 *   sub-header = Symphony (script)
 *   body       = Beautifully Delicious
 * They are not on Google Fonts, so these free stand-ins are used:
 *   Cormorant Garamond, Pinyon Script, Jost (SIL Open Font License, see src/fonts/OFL-*.txt).
 *
 * The font files live in src/fonts/ and ship with the site, so builds never
 * download fonts (a failed download would fail a deploy).
 *
 * TO SWAP IN A REAL BRAND FONT: put its .woff2 file in src/fonts/ and change
 * that font's single line below, e.g.
 *   export const headerFont = localFont({ src: "../fonts/the-seasons.woff2", variable: "--font-header", display: "swap" });
 * Keep the `variable` name the same and the whole site picks it up.
 * (Static fonts with several weights take a list:
 *   src: [{ path: "../fonts/x-light.woff2", weight: "300" }, { path: "../fonts/x-regular.woff2", weight: "400" }])
 */
export const headerFont = localFont({ src: "../fonts/cormorant-garamond-var.woff2", weight: "300 500", variable: "--font-header", display: "swap" });
export const scriptFont = localFont({ src: "../fonts/pinyon-script.woff2", weight: "400", variable: "--font-script", display: "swap" });
export const bodyFont = localFont({ src: "../fonts/jost-var.woff2", weight: "300 500", variable: "--font-body", display: "swap" });

export const fontVariables = [headerFont.variable, scriptFont.variable, bodyFont.variable].join(" ");
