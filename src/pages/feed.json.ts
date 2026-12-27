import { items, site, author } from "../feed";
export async function GET() {
  return Response.json({
    version: "https://jsonfeed.org/version/1",
    title: author.name,
    home_page_url: site,
    feed_url: site + "/feed.json",
    author,
    icon: author.avatar,
    items: await items(),
  });
}
