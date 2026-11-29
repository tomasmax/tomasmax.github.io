import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { ResumeItemSchema, SkillSchema, WorkSchema } from "./schemas";

const work = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/work" }),
  schema: WorkSchema,
});

// Each JSON file holds a single array, so every file becomes one entry whose
// `data` is that array (consumers use `getEntry("about", "education").data`).
const about = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/about" }),
  schema: z.array(ResumeItemSchema),
});

const home = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/home" }),
  schema: z.array(SkillSchema),
});

export const collections = {
  work,
  about,
  home,
};
