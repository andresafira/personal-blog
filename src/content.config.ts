import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

function writing(folder: string) {
  return defineCollection({
    loader: glob({ base: "./src/content/" + folder, pattern: "**/*.{md,mdx}" }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      date: z.iso.date(),
    }),
  });
}
export const collections = {
  notes: writing("notes"),
  projects: writing("projects"),
};
