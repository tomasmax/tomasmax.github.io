import { defineConfig, fontProviders } from "astro/config";
import mdx from "@astrojs/mdx";

import sitemap from "@astrojs/sitemap";

// Font files are downloaded from Google Fonts at build time and served from
// /_astro/. Each family is declared once with the weights and styles the site uses.
const fontDefaults = {
  provider: fontProviders.google(),
  subsets: ["latin"],
  display: "swap",
};

// https://astro.build/config
export default defineConfig({
  site: "https://www.tomasmadariaga.com",
  // Astro 6+ defaults to "jsx", which strips whitespace between inline
  // elements (e.g. the logo icon and its label). Keep the previous behaviour.
  compressHTML: true,
  fonts: [
    {
      ...fontDefaults,
      name: "Big Shoulders",
      cssVariable: "--font-display",
      weights: [900],
      styles: ["normal"],
      fallbacks: ["Arial Narrow", "sans-serif"],
    },
    {
      ...fontDefaults,
      name: "Instrument Serif",
      cssVariable: "--font-serif",
      weights: [400],
      styles: ["normal", "italic"],
      fallbacks: ["Georgia", "serif"],
    },
    {
      ...fontDefaults,
      name: "Instrument Sans",
      cssVariable: "--font-sans",
      weights: [400, 600],
      styles: ["normal"],
      fallbacks: ["system-ui", "sans-serif"],
    },
  ],
  integrations: [mdx(), sitemap()],
});
