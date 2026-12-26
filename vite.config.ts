import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { dayInBrasilia } from "./src/lib/brasilia-day";
import { SEO_PAGES } from "./src/lib/seo-pages";
import { SITE_URL } from "./src/lib/site";

export default defineConfig({
  // At the top level, so that the `ssr` environment that prerenders and the client one get the same
  // literal. Declared in src/build-constants.d.ts. BUILD_DAY builds the site as of another day, to
  // see what the turn of the year does to it: BUILD_DAY=2027-01-01 pnpm run build.
  define: {
    __BUILD_DAY__: JSON.stringify(process.env.BUILD_DAY || dayInBrasilia(new Date())),
  },
  plugins: [
    tailwindcss(),
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart({
      pages: SEO_PAGES.map((page) => ({
        path: page.path,
        sitemap: {
          lastmod: page.lastmod,
          changefreq: page.changefreq,
          priority: page.priority,
        },
      })),
      sitemap: {
        enabled: true,
        host: SITE_URL,
        outputPath: "sitemap.xml",
      },
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: false,
        crawlLinks: false,
        failOnError: true,
      },
    }),
    react(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    host: true,
    port: 8080,
  },
  preview: {
    host: true,
    port: 4173,
  },
});
