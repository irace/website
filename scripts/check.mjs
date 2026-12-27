import { readFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { load } from "cheerio";
const read = (f) => readFileSync("dist/" + f);
const { files, posts, atom } = JSON.parse(readFileSync("tests/jekyll.json"));
const errors = new Set();
const pages = new Map();
const origin = "https://irace.me";
const pathFor = (file) => "/" + file.replace(/index\.html$|\.html$/, "");
const built = new Set(
  readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => f.parentPath.slice(4) + "/" + f.name),
);
for (const file of built)
  if (file.endsWith(".html")) pages.set(file, load(read(file)));
function target(path) {
  for (const file of [
    path,
    path + ".html",
    path.replace(/\/?$/, "/index.html"),
  ])
    if (built.has(file)) return file;
}
function anchor($, id) {
  return $("[id],a[name]")
    .toArray()
    .some((e) => e.attribs.id === id || e.attribs.name === id);
}
let anchors = 0;
for (const [file, expected] of Object.entries(files)) {
  if (!built.has("/" + file)) {
    errors.add("Missing " + file);
    continue;
  }
  if (Array.isArray(expected)) {
    const path = pathFor(file);
    if (target(path) !== "/" + file) errors.add("Route mismatch " + path);
    for (const id of expected) {
      anchors++;
      if (!anchor(pages.get("/" + file), id))
        errors.add(path + " missing #" + id);
    }
  } else if (
    expected &&
    createHash("sha256").update(read(file)).digest("hex") !== expected
  )
    errors.add("Changed asset " + file);
}
let count = 0;
for (const [file, $] of pages) {
  const path = pathFor(file.slice(1));
  $("[href],[src]").each((_, e) => {
    const value = e.attribs.href ?? e.attribs.src;
    const url = new URL(value, origin + path);
    if (url.hostname !== "irace.me") return;
    count++;
    const dest = target(decodeURIComponent(url.pathname));
    if (
      !dest ||
      (url.hash &&
        pages.has(dest) &&
        !anchor(pages.get(dest), decodeURIComponent(url.hash.slice(1))))
    )
      errors.add(path + " → " + value);
  });
}
const feed = JSON.parse(read("feed.json"));
const latest = pages.get(target(new URL(feed.items[0].url).pathname));
const home = pages.get("/index.html");
const paragraphs = ($, selector) =>
  $(selector)
    .toArray()
    .map((el) => $(el).text().trim())
    .filter(Boolean);
const opening = paragraphs(latest, "article.prose > p:not(.meta)").slice(0, 3);
const excerpt = paragraphs(home, ".latest .excerpt > p");
if (JSON.stringify(opening) !== JSON.stringify(excerpt))
  errors.add("Latest writing must use the original opening paragraphs");
const xml = load(read("feed.xml"), { xml: true });
for (const post of posts) {
  const item = feed.items.find((p) => p.id === post.id);
  if (
    !item ||
    item.url !== origin + post.path ||
    item.date_published.slice(0, 10) !== post.date ||
    item.title !== post.title
  )
    errors.add("Feed mismatch " + post.path);
  if (
    pages.get("/writing/index.html")?.('a[href="' + post.path + '"]').length !==
    1
  )
    errors.add("Archive mismatch " + post.path);
}
const entries = xml("entry").toArray();
const paths = new Set(
  feed.items.slice(0, 10).map((p) => new URL(p.url).pathname),
);
if (entries.length !== paths.size) errors.add("Atom entry count differs");
for (const e of entries) {
  const path = new URL(xml(e).find("link").attr("href")).pathname;
  if (
    !paths.delete(path) ||
    (atom[path] && xml(e).find("id").text() !== atom[path])
  )
    errors.add("Atom entry mismatch " + path);
}
if (
  !existsSync("dist/.nojekyll") ||
  String(read("CNAME")).trim() !== "irace.me"
)
  errors.add("Pages configuration missing");
console.log(
  Object.keys(files).length,
  "legacy files,",
  posts.length,
  "historical posts,",
  anchors,
  "anchors,",
  count,
  "internal references",
);
for (const message of errors) console.error(message);
if (errors.size) process.exitCode = 1;
