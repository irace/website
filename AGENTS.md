# Maintaining irace.me

- Preserve Bryan’s copy verbatim. Never rewrite, summarize or invent text in his voice. Derive homepage excerpts from the published paragraphs, retaining formatting and links.
- Keep articles in src/content/posts as Markdown with title, date (YYYY-MM-DD), permalink (no slashes), and an optional image. Preserve published permalinks, including unusual spellings. Put images in static/images and use root-relative paths.
- Use `hidden: true` to remove a post from the build, listings and feeds. Its URL must return 404.
- Edit résumé content in src/content/resume/*.md. Keep dates in the paragraph immediately following each role heading and preserve existing anchors. See README.markdown for the format.
- Keep all press links in src/press.json. The optional post field is the essay permalink without slashes. It adds the publication link on Writing and the full coverage entry below the essay on its permalink page.
- Edit homepage selections in src/pages/index.astro and talks in src/talking.json. Use one direct heading per page or section. Skip decorative subtitles.
- Prefer static markup and CSS. Keep the résumé and tweet archive independent of the main layout.
- Run `pnpm check` after edits. Investigate differences against tests/jekyll.json before changing that baseline. For layout changes, also run the browser checks documented in README.markdown.
