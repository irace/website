import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
export const collections = {
  posts: defineCollection({
    loader: glob({ base: "./src/content/posts", pattern: "**/*.md" }),
    schema: z.object({
      title: z.string(),
      date: z.coerce.date(),
      permalink: z.string().regex(/^[a-z0-9+-]+$/),
      image: z.string().optional(),
      excerpt: z.string().optional(),
      "date-updated": z.coerce.date().optional(),
    }),
  }),
};
