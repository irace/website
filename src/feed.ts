import { posts } from "./posts";
export const site = "https://irace.me";
export const author = {
  name: "Bryan Irace",
  url: site,
  avatar: site + "/public/bryan.png",
};
export async function items() {
  return (await posts()).map((post) => ({
    // Feed clients use the historical HTTP identifier to deduplicate entries.
    id: "http://irace.me" + post.url,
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
