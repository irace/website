import { getCollection } from "astro:content";
import { load } from "cheerio";
export async function posts() {
  const entries = await getCollection("posts");
  const seen = new Set<string>();
  return entries
    .map(({ data, rendered, id }) => {
      const slug = data.permalink;
      if (!rendered || seen.has(slug))
        throw Error("Missing HTML or duplicate permalink: " + slug);
      seen.add(slug);
      const $ = load(rendered.html, null, false);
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
    .sort((a, b) => +b.date - +a.date || b.id.localeCompare(a.id));
}
export const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
