// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // Canonical URL. Change here (and nowhere else) if a custom domain is connected later.
  site: "https://yogendergodara.vercel.app",
  // Fully static output: no adapter needed. The Vercel adapter is added in phase 7 for the chat function only.
  output: "static",
  // Prefetch a page when its link is hovered (featured cards also opt in to "viewport").
  prefetch: { defaultStrategy: "hover" },
  // /styleguide is an internal page: noindex and not listed in the sitemap.
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes("/styleguide") })],
  vite: { plugins: [tailwindcss()] },
});
