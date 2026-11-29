import { defineConfig, fontProviders } from "astro/config";
import mdx from "@astrojs/mdx";

import sitemap from "@astrojs/sitemap";

// Same families, weights and styles the site used to load from Google Fonts
// (Public Sans 400/700/400i, Rubik 500/600). Font files are downloaded at build
// time and served from /_astro/. Astro merges the two Public Sans entries.
const fontDefaults = {
  provider: fontProviders.google(),
  subsets: ["latin"],
  fallbacks: ["sans-serif"],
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
      name: "Public Sans",
      cssVariable: "--font-public-sans",
      weights: [400, 700],
      styles: ["normal"],
    },
    {
      ...fontDefaults,
      name: "Public Sans",
      cssVariable: "--font-public-sans",
      weights: [400],
      styles: ["italic"],
    },
    {
      ...fontDefaults,
      name: "Rubik",
      cssVariable: "--font-rubik",
      weights: [500, 600],
      styles: ["normal"],
    },
  ],
  integrations: [mdx(), sitemap()],
});
