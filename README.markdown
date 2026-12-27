# irace.me

Astro generates static HTML from Markdown and server-rendered React components. Use Node 24 and the pnpm version in package.json.

- `pnpm install --frozen-lockfile` installs dependencies.
- `pnpm dev` starts the editable preview.
- `pnpm check` type-checks the project, builds dist and checks the Jekyll URL inventory, file hashes, internal references and feed identities.
- `pnpm preview --port 4333` serves the built site. After `pnpm exec playwright install chromium`, run `BASE_URL=http://127.0.0.1:4333 pnpm browser` to check HTTP responses and mobile and desktop layouts. Screenshots for visual comparison go into screenshots/. Set CHROMIUM_PATH to use an existing Chromium executable.

## Publishing

The workflow checks pull requests. Before merging the migration, switch the Pages source from branch publishing to GitHub Actions and verify the custom domain. The source tree is no longer a Jekyll site. Run “Check and publish site” manually from master with publishing enabled when ready. Keep the previous deployment available until live routes and feeds have been checked.

## Compatibility

tests/jekyll.json was generated with `node scripts/baseline.mjs /path/to/_site` against a separate Jekyll build of 1ba5021 using the GitHub Pages gem on Linux. The original macOS-only Bundler lock was re-resolved for that disposable build. The inventory records every emitted file, historical post metadata and HTML fragment targets. The homepage uses the latest post’s optional excerpt or its first paragraph. Historical homepage footnote bookmarks link to the complete essay. Pagination retains the original three-post grouping.

GitHub Pages resolves /vibe through vibe.html. `scripts/paths.mjs` restores that output shape after Astro builds. Pages like /writing/ use directory indexes. The static directory includes the old public assets, legacy résumé stylesheet, tweet archive and historical root files for URL compatibility.

## License

Available under the [MIT license](http://bryan.mit-license.org).
