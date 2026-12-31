import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

// Audit the final HTML after Jampack, including encoded Chinese asset paths.
export async function checkRender(dist, production) {
  const files = new Set(await readdir(dist, { recursive: true }));
  const pages = [...files].filter(
    file => file.endsWith(".html") && !file.startsWith("admin/")
  );
  for (const name of [
    "index.html",
    "search/index.html",
    "posts/index.html",
    "404.html",
  ])
    assert(files.has(name), name);
  for (const file of pages) {
    const html = await readFile(join(dist, file), "utf8");
    assert.equal(html.match(/<h1\b/gi)?.length, 1, file + " must have one h1");
    assert.equal(
      html.match(/<main\b/gi)?.length,
      1,
      file + " must have one main"
    );
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert(canonical, file + " lacks canonical URL");
    if (production && !file.startsWith("posts/"))
      assert.equal(new URL(canonical).origin, "https://works.lordmi.com", file);
    assert.equal(
      html.includes('name="robots" content="noindex"'),
      !production,
      file + " indexing policy"
    );
    assert.match(html, /<a [^>]*href="\/search\/"[^>]*data-astro-reload/, file);
    const links = html.matchAll(
      /<(?:a|img|script|link)\b[^>]*?\s(?:href|src)="(\/(?!\/)[^"]*)"/g
    );
    for (const [, link] of links) {
      const path = decodeURIComponent(
        new URL(link, "https://works.lordmi.com").pathname.slice(1)
      );
      assert(
        files.has(path.endsWith("/") || !path ? path + "index.html" : path) ||
          files.has(path + "/index.html"),
        file + " broken target " + link
      );
    }
  }
  console.log(
    "Checked headings, navigation, metadata and local links on " +
      pages.length +
      " pages."
  );
}
