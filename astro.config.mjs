import { defineConfig, fontProviders } from "astro/config";
import mdx from "@astrojs/mdx";

import sitemap from "@astrojs/sitemap";

// Display: Bricolage Grotesque (variable). Requested with the wdth and opsz
// axes so the hero can use the widest width; weight 400-700.
// Body/UI: Atkinson Hyperlegible Next, 400/700 and 400 italic.
// Font files are downloaded at build time and served from /_astro/.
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
      name: "Bricolage Grotesque",
      cssVariable: "--font-display-face",
      weights: ["400 700"],
      styles: ["normal"],
      options: {
        experimental: {
          variableAxis: {
            wdth: [[75, 100]],
            opsz: [[12, 96]],
          },
        },
      },
    },
    {
      ...fontDefaults,
      name: "Atkinson Hyperlegible Next",
      cssVariable: "--font-body-face",
      weights: [400, 700],
      styles: ["normal"],
    },
    {
      ...fontDefaults,
      name: "Atkinson Hyperlegible Next",
      cssVariable: "--font-body-face",
      weights: [400],
      styles: ["italic"],
    },
  ],
  integrations: [mdx(), sitemap()],
});
