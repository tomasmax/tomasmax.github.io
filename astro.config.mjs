import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://www.tomasmadariaga.com",
  // Astro 6+ defaults to "jsx", which strips whitespace between inline
  // elements (e.g. the logo icon and its label). Keep the previous behaviour.
  compressHTML: true,
  integrations: [mdx(), sitemap()],
});
