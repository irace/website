import { readFileSync, renameSync, rmdirSync } from "node:fs";
// GitHub Pages serves /vibe from vibe.html, but /about/ from about/index.html.
for (const item of JSON.parse(readFileSync("dist/feed.json")).items) {
  const dir = "dist" + new URL(item.url).pathname;
  renameSync(dir + "/index.html", dir + ".html");
  rmdirSync(dir);
}
