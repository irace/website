import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const sample = z.object({
  image: z.string(),
  alt: z.string(),
  width: z.number().positive(),
  height: z.number().positive(),
  url: z.string(),
});
const resume = defineCollection({
  loader: glob({ base: "./src/content/resume", pattern: "*.md" }),
  schema: z.discriminatedUnion("type", [
    z.object({
      type: z.literal("introduction"),
      name: z.string(),
      website: z.url(),
      email: z.email(),
      location: z.string(),
      description: z.string(),
    }),
    z.object({
      type: z.enum(["experience", "education"]),
      name: z.string(),
      anchor: z.string(),
      logo: z.string(),
      wordmark: z.boolean().default(false),
      order: z.number(),
      testimonial: z
        .object({
          quote: z.string(),
          author: z.string(),
          date: z.string(),
          url: z.url(),
        })
        .optional(),
      feature: sample.extend({ title: z.string() }).optional(),
      gallery: z
        .object({ caption: z.string(), images: z.array(sample) })
        .optional(),
    }),
  ]),
});
export const collections = {
  resume,
  posts: defineCollection({
    loader: glob({ base: "./src/content/posts", pattern: "**/*.md" }),
    schema: z.object({
      title: z.string(),
      hidden: z.boolean().default(false),
      date: z.coerce.date(),
      permalink: z.string().regex(/^[a-z0-9+-]+$/),
      image: z.string().optional(),
      "date-updated": z.coerce.date().optional(),
    }),
  }),
};
