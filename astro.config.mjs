import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://irace.me",
  devToolbar: { enabled: false },
  publicDir: "./static",
  integrations: [react()],
  markdown: { shikiConfig: { theme: "github-dark" } },
  vite: {
    plugins: [
      {
        name: "legacy-static-indexes",
        configureServer(server) {
          // Vite's public file middleware needs an explicit filename.
          server.middlewares.use((req, res, next) => {
            req.url = req.url?.replace(
              /^\/(resume|tweets)\/(?=\?|$)/,
              "/$1/index.html",
            );
            next();
          });
        },
      },
    ],
  },
});
