import { checkRender } from "./check-render.mjs";
import assert from "node:assert/strict";
import { readFile, readdir, rm } from "node:fs/promises";

// Never clean a preview build when this check is run manually.
assert(
  (await readFile("dist/index.html", "utf8")).includes(
    'rel="canonical" href="https://works.lordmi.com/"'
  )
);
const dist = "dist";
// Keep the CMS and its synthetic media exclusively in preview.
await rm("dist/admin", { recursive: true, force: true });
await rm("dist/assets/sveltia-cms-poc.png", { force: true });

const fixtures =
  /publish-validation-|siri-ai-ios-test|controlcode|testtest2|cloudflare-t09-sveltia|netlify-t09-test|sveltia-cms-poc|PUBLISH_VALIDATION_|astro-paper\.pages\.dev/i;
for (const file of await readdir("dist", { recursive: true })) {
  assert(!fixtures.test(file), file);
  if (/\.(html|xml|js|txt|json)$/.test(file))
    assert(!fixtures.test(await readFile("dist/" + file, "utf8")), file);
}
for (const file of ["index.html", "sitemap-0.xml", "robots.txt", "rss.xml"]) {
  assert(
    (await readFile("dist/" + file, "utf8")).includes(
      "https://works.lordmi.com/"
    ),
    file
  );
}
console.log("Production URL and fixture exclusions passed.");

await checkRender(dist, true);
