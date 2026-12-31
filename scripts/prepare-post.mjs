import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  lstatSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parse } from "parse5";

const git = (cwd, ...args) =>
  execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const read = file => readFileSync(file, "utf8");
const request = "editorial/publish.json";
const { approval } = JSON.parse(read(request));
assert.equal(typeof approval, "string");
if (approval === "") {
  console.log("No release requested.");
  process.exit(0);
}
assert.match(approval, /^(?![0-9]+@)[a-z0-9]+(?:-[a-z0-9]+)*@[a-f0-9]{40}$/);
const [slug, revision] = approval.split("@");
assert(
  !JSON.parse(read("editorial/fixtures.json")).includes(slug),
  "Test article"
);
assert.equal(
  git(".", "rev-parse", "HEAD^"),
  revision,
  "Refresh the preview before approving"
);
assert.equal(
  git(".", "diff", "--name-only", revision, "HEAD"),
  request,
  "Approval must be a separate save"
);
assert.equal(
  git(".", "status", "--porcelain", "--untracked-files=no"),
  "",
  "Unexpected tracked changes"
);
assert(process.argv[2], "Provide a detached production checkout");
const live = resolve(process.argv[2]);
assert.notEqual(live, process.cwd());
assert.equal(git(live, "rev-parse", "--abbrev-ref", "HEAD"), "HEAD");
assert.equal(
  git(live, "status", "--porcelain"),
  "",
  "Dirty production checkout"
);

function* elements(node) {
  if (node.tagName)
    yield [
      node.tagName,
      Object.fromEntries(node.attrs.map(a => [a.name, a.value])),
      node,
    ];
  for (const child of node.childNodes ?? []) yield* elements(child);
}
// Read Astro's actual collection IDs and HTML before Jampack changes image names.
const list = parse(read("dist/admin/publish/index.html"));
const entries = [...elements(list)].filter(([, a]) => a["data-post"] === slug);
assert.equal(
  entries.length,
  1,
  "Missing, hidden, scheduled or ambiguous article"
);
const file = entries[0][1]["data-source"];
assert.match(file, /^[^/\\]+\.md$/);
const article = "src/content/blog/" + file;
const page = [...elements(parse(read("dist/posts/" + slug + "/index.html")))];
const body = page.find(([tag, a]) => tag === "article" && a.id === "article");
assert(body, "Article body required");
const images = new Set();
function includeImage(value) {
  if (!value) return;
  const url = new URL(value, "https://works.lordmi.com");
  if (
    !["https://works.lordmi.com", "http://localhost:4321"].includes(url.origin)
  )
    return;
  if (!url.pathname.startsWith("/assets/")) return;
  const path = decodeURIComponent(url.pathname.slice(1));
  assert(
    /^assets\/(?:[^/\\]+\/)*[^/\\]+\.(?:png|jpe?g|webp|avif|gif)$/i.test(
      path
    ) && !path.split("/").some(s => s.startsWith(".")),
    "Unsupported image path"
  );
  images.add("public/" + path);
}
for (const [tag, a] of elements(body[2]))
  if (tag === "img") includeImage(a.src);
for (const [tag, a] of page)
  if (tag === "meta" && a.property === "og:image") includeImage(a.content);

function copyTracked(path, media) {
  assert.match(
    git(".", "ls-tree", revision, "--", path),
    /^100644 blob /,
    "Missing regular file: " + path
  );
  const data = execFileSync("git", ["show", revision + ":" + path], {
    maxBuffer: 26 * 1024 * 1024,
  });
  const target = join(live, path);
  for (let dir = dirname(target); dir !== live; dir = dirname(dir)) {
    if (existsSync(dir))
      assert(lstatSync(dir).isDirectory(), "Invalid destination");
  }
  if (existsSync(target)) {
    assert(lstatSync(target).isFile());
    if (media)
      assert(
        data.equals(readFileSync(target)),
        "Rename modified shared image: " + path
      );
    else
      assert(
        readFileSync(target, "utf8").match(
          /^slug:\s*['"]?([a-z0-9-]+)['"]?\s*$/m
        )?.[1] === slug,
        "Existing article slug changed"
      );
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, data);
  git(live, "--literal-pathspecs", "add", "--", path);
}
const filter = "src/utils/postFilter.ts";
const text = read(join(live, filter));
const match = text.match(/const released = new Set<string>\((\[[^\]]*\])\);/);
assert(match, "Unexpected production filter format");
const released = JSON.parse(match[1]);
assert(
  released.every(item => typeof item === "string" && /^[a-z0-9-]+$/.test(item))
);
copyTracked(article, false);
for (const image of images) copyTracked(image, true);
if (!released.includes(slug)) {
  released.push(slug);
  writeFileSync(
    join(live, filter),
    text.replace(
      match[0],
      "const released = new Set<string>(" +
        JSON.stringify(released.sort()) +
        ");"
    )
  );
  git(live, "add", "--", filter);
}
console.log("Prepared", slug, "and", images.size, "local images");
if (process.env.GITHUB_OUTPUT)
  writeFileSync(process.env.GITHUB_OUTPUT, "slug=" + slug + "\n", {
    flag: "a",
  });
