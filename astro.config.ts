import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import react from "@astrojs/react";
import remarkToc from "remark-toc";
import remarkCollapse from "remark-collapse";
import sitemap from "@astrojs/sitemap";
import type { Root } from "mdast";
import { SITE } from "./src/config";

// The layout owns the page heading. Keep Markdown anchors and source files intact.
function bodyHeadings() {
  return (tree: Root) => {
    for (const block of tree.children) {
      if (block.type === "heading" && block.depth === 1) block.depth = 2;
    }
  };
}

export default defineConfig({
  site: SITE.website,
  integrations: [
    tailwind({
      applyBaseStyles: false,
    }),
    react(),
    sitemap({ filter: page => !new URL(page).pathname.startsWith("/admin/") }),
  ],
  markdown: {
    remarkPlugins: [
      bodyHeadings,
      remarkToc,
      [
        remarkCollapse,
        {
          test: "Table of contents",
        },
      ],
    ],
    shikiConfig: {
      theme: "github-light",
      wrap: true,
    },
  },
  vite: {
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
  },
  scopedStyleStrategy: "where",
});
