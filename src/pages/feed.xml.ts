import { items, site, author } from "../feed";
function escape(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
export async function GET() {
  const entries = await items("atom");
  return new Response(
    `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
<title>${author.name}</title><id>http://irace.me/feed.xml</id>
<link href="${site}/feed.xml" rel="self"/><link href="${site}/"/>
<author><name>${author.name}</name></author>
<updated>${
      entries
        .map((p) => p.date_modified)
        .sort()
        .at(-1) ?? new Date().toISOString()
    }</updated>
${entries
  .slice(0, 10)
  .map(
    (p) => `<entry>
<title>${escape(p.title)}</title><link href="${p.url}"/><id>${p.id}</id>
<published>${p.date_published}</published><updated>${p.date_modified}</updated>
<summary>${escape(p.summary)}</summary>
<content type="html" xml:base="${p.url}">${escape(p.content_html)}</content>
</entry>`,
  )
  .join("\n")}
</feed>`,
    { headers: { "Content-Type": "application/atom+xml" } },
  );
}
