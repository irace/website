import { globSync, readFileSync } from "node:fs";
import { parse } from "yaml";

// Read the source independently of the feeds so omissions can be checked.
export const sources = globSync("src/content/posts/**/*.md").map((file) => {
  const raw = readFileSync(file, "utf8").match(
    /^---\r?\n([\s\S]*?)\r?\n---\s*$/m,
  );
  if (!raw) throw Error("Missing front matter: " + file);
  const { permalink, hidden = false } = parse(raw[1]);
  if (typeof permalink !== "string" || !/^[a-z0-9+-]+$/.test(permalink))
    throw Error("Invalid permalink: " + file);
  return { file, path: "/" + permalink, hidden };
});

export const hiddenPaths = new Set(
  sources.filter((post) => post.hidden).map((post) => post.path),
);
