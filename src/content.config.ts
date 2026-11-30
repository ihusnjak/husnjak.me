import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

// Dates and text fields are plain strings on purpose: until Ivan supplies the real data they
// hold a literal "TODO(hus): ..." placeholder (see src/components/Field.astro), which a date
// type would reject.

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/[^_]*.{md,mdx}' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        summary: z.string(),
        // Shown on the card's tab; required so every new project picks one.
        category: z.string().min(1),
        date: z.string().optional(),
        tags: z.array(z.string()).default([]),
        stack: z.array(z.string()).default([]),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        repo: z.url().optional(),
        featured: z.boolean().default(false),
        order: z.number().optional(),
        draft: z.boolean().default(false),
      })
      .refine((p) => !p.cover || p.coverAlt, {
        message: 'coverAlt is required when cover is set',
        path: ['coverAlt'],
      }),
});

// No routes in v1; the collection exists so posts can be added without a schema change.
const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/[^_]*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const experience = defineCollection({
  loader: file('./src/content/experience.yaml'),
  schema: z.object({
    role: z.string(),
    company: z.string(),
    location: z.string().optional(),
    remote: z.boolean().optional(),
    start: z.string(),
    end: z.string().optional(),
    highlights: z.array(z.string()).default([]),
    tech: z.array(z.string()).default([]),
  }),
});

// Education and courses share one shape. Source: Ivan's CV.
const credential = z.object({
  title: z.string(),
  institution: z.string(),
  location: z.string().optional(),
  start: z.string(),
  end: z.string().optional(),
  notes: z.array(z.string()).default([]),
});

const education = defineCollection({
  loader: file('./src/content/education.yaml'),
  schema: credential,
});

const courses = defineCollection({
  loader: file('./src/content/courses.yaml'),
  schema: credential,
});

export const collections = { projects, posts, experience, education, courses };
