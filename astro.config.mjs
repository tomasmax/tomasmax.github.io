import { defineConfig, fontProviders } from "astro/config";
import mdx from "@astrojs/mdx";

import sitemap from "@astrojs/sitemap";

// Font files are downloaded at build time and served from /_astro/.
// Anybody is a variable display face: the wdth axis (50-150) is requested
// explicitly so `font-stretch` can drive the width of the name.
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
      name: "Anybody",
      cssVariable: "--font-display",
      weights: ["100 900"],
      styles: ["normal"],
      fallbacks: ["system-ui", "sans-serif"],
      options: {
        experimental: {
          variableAxis: {
            wdth: [["50", "150"]],
          },
        },
      },
    },
    {
      ...fontDefaults,
      name: "Newsreader",
      cssVariable: "--font-serif",
      weights: [400, 600],
      styles: ["normal", "italic"],
      fallbacks: ["Georgia", "serif"],
    },
  ],
  integrations: [mdx(), sitemap()],
});
