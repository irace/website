type Entry = {
  title: string;
  url: string;
  date: Date | string;
  coverage?: { publication: string; title: string; url: string }[];
};
export default function Entries({
  items,
  archive = false,
}: {
  items: Entry[];
  archive?: boolean;
}) {
  return (
    <ul className="entries">
      {items.map(({ title, url, date, coverage }) => {
        const d = new Date(date);
        return (
          <li key={url}>
            <a href={url.replaceAll("&amp;", "&")}>
              <span>
                {title}
                {url.startsWith("http") && <small aria-hidden="true"> ↗</small>}
              </span>
              <time dateTime={d.toISOString().slice(0, 10)}>
                {archive
                  ? d.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      timeZone: "UTC",
                    })
                  : d.getUTCFullYear()}
              </time>
            </a>
            {coverage && coverage.length > 0 && (
              <div className="coverage">
                <span>Related coverage</span>
                {coverage.map((item) => (
                  <a
                    key={item.url}
                    href={item.url}
                    title={item.title}
                    aria-label={item.publication + " — " + item.title}
                  >
                    {item.publication}
                  </a>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
