# irace.me

Astro generates static HTML from Markdown and server-rendered React components. Use Node 24 and the pnpm version in package.json.

- `pnpm install --frozen-lockfile` installs dependencies.
- `pnpm dev` starts the editable preview.
- `pnpm check` type-checks the project, builds dist and checks the Jekyll URL inventory, file hashes, internal references and feed identities.
- `pnpm preview --port 4333` serves the built site. After `pnpm exec playwright install chromium`, run `BASE_URL=http://127.0.0.1:4333 pnpm browser` to check HTTP responses and mobile and desktop layouts. Screenshots for visual comparison go into screenshots/. Set CHROMIUM_PATH to use an existing Chromium executable.

## Hiding a post

Add `hidden: true` between the opening `---` lines of a post in [src/content/posts](src/content/posts). Remove the line or set it to `false` to list it again. Rebuild and publish for the change to reach the live site.

Hidden posts are unlisted, not private. They stay readable at the same URL with a `noindex` directive. They disappear from Latest writing, Selected writing, the archive, pagination and both feeds. Existing links in other articles and copies in feed readers can still lead readers to them.

## Editing the résumé

Edit the Markdown files in [src/content/resume](src/content/resume). [introduction.md](src/content/resume/introduction.md) contains the contact details and opening paragraph. Each employer or school has its own file.

- Use a `##` heading for each role or degree. Leave a blank line, put the dates in their own paragraph, then write prose or bullets. See [stripe.md](src/content/resume/stripe.md).
- The YAML at the top controls the name, logo and order within each group. Use `type: experience` or `type: education`. Keep existing `anchor` values stable for bookmarked links.
- Optional web-only samples live in the same YAML. Stripe has a testimonial, Prefer has a linked image and Tumblr has a gallery. Captions and quotes accept inline Markdown.

Preview changes with `pnpm dev` at `/resume/`. The layout lives in [resume.astro](src/pages/resume.astro) and screen and print styles live in [resume.css](src/styles/resume.css).

## Publishing

The workflow checks pull requests. Before merging the migration, switch the Pages source from branch publishing to GitHub Actions and verify the custom domain. The source tree is no longer a Jekyll site. Run “Check and publish site” manually from master with publishing enabled when ready. Keep the previous deployment available until live routes and feeds have been checked.

## Compatibility

tests/jekyll.json was generated with `node scripts/baseline.mjs /path/to/_site` against a separate Jekyll build of 1ba5021 using the GitHub Pages gem on Linux. The original macOS-only Bundler lock was re-resolved for that disposable build. The inventory records every emitted file, historical post metadata and HTML fragment targets. The homepage uses the first three prose paragraphs from the latest post. Historical homepage footnote bookmarks link to the complete essay. Pagination retains the original three-post grouping.

GitHub Pages resolves /vibe through vibe.html. `scripts/paths.mjs` restores that output shape after Astro builds. Pages like /writing/ use directory indexes. The static directory includes the old public assets, legacy résumé stylesheet, tweet archive and historical root files for URL compatibility.

## License

Available under the [MIT license](http://bryan.mit-license.org).
