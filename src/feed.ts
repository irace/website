import { posts } from "./posts";
export const site = "https://irace.me";
export const author = {
  name: "Bryan Irace",
  url: site,
  avatar: site + "/public/bryan.png",
};
export async function items(format: "json" | "atom" = "json") {
  const entries = await posts();
  // Jekyll Feed uses filename slugs and ascending order within a day.
  if (format === "atom")
    entries.sort((a, b) => +b.date - +a.date || a.id.localeCompare(b.id));
  return entries.map((post) => ({
    // Feed clients use the historical HTTP identifier to deduplicate entries.
    id:
      "http://irace.me" +
      (format === "atom"
        ? "/" + post.id.replace(/^\d{4}-\d{2}-\d{2}-/, "")
        : post.url),
    url: site + post.url,
    title: post.title,
    date_published: post.date.toISOString(),
    date_modified: (post["date-updated"] ?? post.date).toISOString(),
    author,
    summary: post.summary,
    content_html: post.html.replaceAll(
      /(href|src)="\/(?!\/)/g,
      '$1="' + site + "/",
    ),
  }));
}
