import { imageSize } from "image-size";
import { readFileSync } from "node:fs";
const dimensions = new Map<string, ReturnType<typeof imageSize>>();
import { getCollection } from "astro:content";
import { load } from "cheerio";
export async function posts({ includeHidden = false } = {}) {
  const entries = await getCollection("posts");
  const seen = new Set<string>();
  return entries
    .map(({ data, rendered, id }) => {
      const slug = data.permalink;
      if (!rendered || seen.has(slug))
        throw Error("Missing HTML or duplicate permalink: " + slug);
      seen.add(slug);
      const $ = load(rendered.html, null, false);
      $('img[src^="/images/"]').each((_, el) => {
        const img = $(el);
        const src = img.attr("src")!;
        const size =
          dimensions.get(src) ?? imageSize(readFileSync("static" + src));
        dimensions.set(src, size);
        if (!img.attr("width") && !img.attr("height"))
          img.attr({ width: String(size.width), height: String(size.height) });
        else img.css("aspect-ratio", "auto " + size.width + "/" + size.height);
      });
      // Use the authored tweet text and links without injecting resizable widgets.
      $('script[src*="platform.twitter.com/widgets.js"]').remove();
      // Preserve Jekyll footnote targets and return links, including repeated references.
      $('[id],[href^="#"]').each((_, el) => {
        for (const attr of ["id", "href"]) {
          const value = $(el).attr(attr);
          if (value?.match(/^#?user-content-fn/))
            $(el).attr(
              attr,
              value.replace(
                /user-content-(fn(?:ref)?)-(\d+)(?:-(\d+))?/,
                (_, kind, n, repeat) =>
                  kind + ":" + n + (repeat ? ":" + (Number(repeat) - 1) : ""),
              ),
            );
        }
      });
      // Keep return links beside the last word and avoid emoji glyphs on iOS.
      $("a[data-footnote-backref]").each((_, el) => {
        const previous = el.prev;
        if (previous?.type === "text")
          previous.data = previous.data.trimEnd() + "\u00a0";
        $(el)
          .contents()
          .first()
          .replaceWith(
            '<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4v3a3 3 0 0 1-3 3H2m4-4-4 4 4 4"/></svg>',
          );
      });
      const summary = $("p").first().text();
      return {
        ...data,
        id,
        url: "/" + slug,
        html: $.html(),
        summary,
        minutes: Math.ceil($.text().split(/\s+/).length / 220),
      };
    })
    .filter((post) => includeHidden || !post.hidden)
    .sort((a, b) => +b.date - +a.date || b.id.localeCompare(a.id));
}
export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

export function openingParagraphs(post: { html: string; url: string }) {
  const $ = load(post.html, null, false);
  const paragraphs = $.root()
    .children("p")
    .filter((_, p) => !!$(p).text().trim())
    .slice(0, 3);
  // Fragment targets such as footnotes live on the full article.
  paragraphs.find('a[href^="#"]').each((_, a) => {
    $(a).attr("href", post.url + $(a).attr("href"));
  });
  return paragraphs
    .toArray()
    .map((p) => $.html(p))
    .join("");
}
