import { sources, hiddenPaths } from "./post-sources.mjs";
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const base = process.env.BASE_URL || "http://127.0.0.1:4321";
const files = Object.keys(JSON.parse(readFileSync("tests/jekyll.json")).files);
const paths = files.map(
  (file) => "/" + file.replace(/index\.html$|\.html$/, ""),
);
const hiddenUrls = new Set(
  [...hiddenPaths].flatMap((path) => [
    path,
    path + ".html",
    path + "/",
    path + "/index.html",
  ]),
);
const queue = [...new Set([...paths, ...hiddenUrls])];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const path = queue.pop();
      const response = await fetch(base + encodeURI(path));
      assert.equal(response.status, hiddenUrls.has(path) ? 404 : 200, path);
      await response.arrayBuffer();
    }
  }),
);
console.log(
  paths.filter((path) => !hiddenUrls.has(path)).length,
  "paths returned HTTP 200,",
  hiddenUrls.size,
  "hidden URL variants returned HTTP 404",
);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
mkdirSync("screenshots", { recursive: true });
try {
  for (const width of [390, 1152]) {
    const page = await browser.newPage({ viewport: { width, height: 950 } });
    await page.addInitScript(() => {
      window.layoutShift = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries())
          if (!entry.hadRecentInput) window.layoutShift += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    let navPosition;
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
      "/resume/",
      "/about/",
      "/vibe",
      "/graphql",
      "/reading",
    ];
    for (const path of paths.filter(
      (path, i) =>
        files[i].endsWith(".html") &&
        path !== "/tweets/" &&
        !hiddenUrls.has(path),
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
      if (samples.includes(path)) {
        if (path === "/resume/") {
          assert.equal(await page.locator("nav,footer").count(), 0);
          const tops = await page
            .locator(".contact > *")
            .evaluateAll((nodes) =>
              nodes.map((node) => node.getBoundingClientRect().top),
            );
          assert.equal(new Set(tops).size, 1, "Résumé contact row wrapped");
          assert.equal(
            await page
              .locator("h2")
              .first()
              .innerText()
              .then((t) => t.toLowerCase()),
            "experience",
          );
        } else {
          const nav = await page.locator("header nav").boundingBox();
          navPosition ??= nav.x;
          assert.equal(nav.x, navPosition, path + " navigation moved");
        }
        if (path === "/") {
          assert.equal(
            await page.locator(".latest .continue").count(),
            Number(sources.some((post) => !post.hidden)),
          );
          assert.equal(await page.locator(".latest .footnotes").count(), 0);
        }
        await page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(() => r())),
            ),
        );
        const shift = await page.evaluate(() => window.layoutShift);
        assert.ok(shift < 0.005, path + " layout shift " + shift);
        await page.screenshot({
          path:
            "screenshots/" +
            (path.replaceAll("/", "") || "home") +
            "-" +
            width +
            ".png",
        });
      }
    }
    if (paths.includes("/vibe") && !hiddenUrls.has("/vibe")) {
      await page.emulateMedia({ colorScheme: width < 600 ? "dark" : "light" });
      await page.goto(base + "/vibe");
      await page.evaluate(() => document.fonts.ready);
      const sections = page.locator(
        ".prose > :is(.footnotes,.related-coverage)",
      );
      if ((await sections.count()) === 2) {
        const metrics = await sections.evaluateAll((nodes) =>
          nodes.map((section) => {
            const heading = section.querySelector("h2");
            return [
              getComputedStyle(heading).fontSize,
              heading.getBoundingClientRect().top -
                section.getBoundingClientRect().top,
            ];
          }),
        );
        assert.deepEqual(
          metrics[0],
          metrics[1],
          "Mismatched article section headings",
        );
        await sections
          .first()
          .evaluate((node) =>
            window.scrollBy(0, node.getBoundingClientRect().top - 80),
          );
        await page.screenshot({
          path: "screenshots/vibe-end-" + width + ".png",
        });
      }
    }
    console.log(width, "px passed");
    await page.close();
  }
} finally {
  await browser.close();
}
