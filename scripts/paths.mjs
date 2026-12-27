import { renameSync, rmdirSync } from "node:fs";
import { sources } from "./post-sources.mjs";
// GitHub Pages serves /vibe from vibe.html, but /about/ from about/index.html.
for (const item of sources) {
  if (item.hidden) continue;
  const dir = "dist" + item.path;
  renameSync(dir + "/index.html", dir + ".html");
  rmdirSync(dir);
}
