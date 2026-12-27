// Run only against a legacy Jekyll build, never against Astro output.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { load } from "cheerio";
const root = process.argv[2];
const files = {};
for (const file of readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map(
    (f) =>
      f.parentPath.slice(root.length + 1) +
      (f.parentPath === root ? "" : "/") +
      f.name,
  )
  .sort()) {
  const bytes = readFileSync(root + "/" + file);
  if (file.endsWith(".html")) {
    const $ = load(bytes);
    files[file] = [
      ...new Set(
        $("[id],a[name]")
          .toArray()
          .map((e) => e.attribs.id || e.attribs.name),
      ),
    ];
  } else
    files[file] = file.startsWith("feed.")
      ? null
      : createHash("sha256").update(bytes).digest("hex");
}
const posts = JSON.parse(readFileSync(root + "/feed.json")).items.map(
  ({ id, date_published, title, url }) => ({
    id,
    title,
    path: new URL(url).pathname,
    date: date_published.slice(0, 10),
  }),
);
const xml = load(readFileSync(root + "/feed.xml"), { xml: true });
const atom = Object.fromEntries(
  xml("entry")
    .toArray()
    .map((e) => [
      new URL(xml(e).find("link").attr("href")).pathname,
      xml(e).find("id").text(),
    ]),
);
writeFileSync(
  "tests/jekyll.json",
  JSON.stringify({ files, posts, atom }, null, 2) + "\n",
);
