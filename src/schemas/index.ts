import type { SchemaContext } from "astro/content/config";
import { z } from "astro/zod";
import { iconPathKeys } from "../components/IconPaths";

// `img` is a path relative to the Markdown file and resolves to ImageMetadata,
// so it is processed by astro:assets and rendered with <Image>.
const WorkSchema = ({ image }: SchemaContext) =>
  z.object({
    title: z.string(),
    description: z.string(),
    publishDate: z.coerce.date(),
    tags: z.array(z.string()),
    img: image(),
    img_alt: z.string().optional(),
    role: z.string(),
    company: z.string(),
    companyUrl: z.url().optional(),
    start: z.coerce.date(),
    end: z.coerce.date().optional(),
    location: z.string().optional()
  });

const ResumeItemSchema = z.object({
  date: z.string(),
  title: z.string(),
  description: z.string()
});

const [firstKey, ...otherKeys] = iconPathKeys

const SkillSchema = z.object({
  title: z.string(),
  description: z.string(),
  icon: z.enum([firstKey, ...otherKeys])
});


export { WorkSchema, ResumeItemSchema, SkillSchema }
