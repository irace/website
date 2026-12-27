import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const base = process.env.BASE_URL || "http://127.0.0.1:4321";
const files = Object.keys(JSON.parse(readFileSync("tests/jekyll.json")).files);
const paths = files.map(
  (file) => "/" + file.replace(/index\.html$|\.html$/, ""),
);
const queue = [...paths];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const path = queue.pop();
      const response = await fetch(base + encodeURI(path));
      assert.equal(response.status, 200, path);
      await response.arrayBuffer();
    }
  }),
);
console.log(paths.length, "paths returned HTTP 200");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
mkdirSync("screenshots", { recursive: true });
try {
  for (const width of [390, 1152]) {
    const page = await browser.newPage({ viewport: { width, height: 950 } });
    await page.route("**/*", (route) =>
      route
        .request()
        .url()
        .startsWith(base + "/")
        ? route.continue()
        : route.abort(),
    );
    const samples = [
      "/",
      "/writing/",
      "/talking/",
      "/about/",
      "/vibe",
      "/graphql",
      "/reading",
    ];
    for (const path of paths.filter(
      (path, i) =>
        files[i].endsWith(".html") && !["/tweets/", "/resume/"].includes(path),
    )) {
      await page.goto(base + path, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.locator("main").count(), path);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " overflows " + width,
      );
      const missing = await page.evaluate(() =>
        [...document.images]
          .filter(
            (i) => i.src.startsWith(location.origin + "/") && !i.naturalWidth,
          )
          .map((i) => i.src),
      );
      assert.deepEqual(missing, [], path);
      if (samples.includes(path))
        await page.screenshot({
          path:
            "screenshots/" +
            (path.replaceAll("/", "") || "home") +
            "-" +
            width +
            ".png",
        });
    }
    console.log(width, "px passed");
    await page.close();
  }
} finally {
  await browser.close();
}
