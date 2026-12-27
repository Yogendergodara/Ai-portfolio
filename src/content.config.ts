import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod"; // Astro 6+: Zod 4 comes from astro/zod

const url = z.url();

const metric = z.object({
  value: z.string().max(14), // "335", "86.44%", "0.098 → 0.0086"
  label: z.string().max(40), // "tests passing"
  source: url, // REQUIRED: where the number comes from
  highlight: z.boolean().default(false), // shown on the card (max 3)
});

const decision = z.object({
  decision: z.string().max(90),
  why: z.string().max(240),
  tradeoff: z.string().max(200),
});

const projects = defineCollection({
  loader: glob({ pattern: "*/index.mdx", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().max(40),
        tagline: z.string().min(40).max(110), // one line on the card
        kind: z.enum(["hackathon", "personal", "team", "work"]),
        badges: z
          .array(z.enum(["silver-medal", "hackathon", "team", "research", "open-source"]))
          .max(2),
        event: z.string().max(60).optional(), // "HackerRank Orchestrate, Dec 2026"
        date: z.coerce.date(),
        order: z.number().int().min(1),
        featured: z.boolean(),
        role: z.string().max(120), // what YOU did (required for team projects)
        problem: z.string().min(120).max(420),
        whyHard: z.array(z.string().max(160)).min(2).max(4),
        metrics: z
          .array(metric) // may be empty: no measured result, no number
          .max(6)
          .refine((m) => m.filter((x) => x.highlight).length <= 3, "max 3 highlighted metrics")
          .default([]),
        decisions: z.array(decision).min(2).max(4),
        stack: z.array(z.string().max(24)).min(3).max(10),
        limitations: z.array(z.string().max(180)).min(1).max(4),
        links: z.object({
          github: url.optional(), // omitted for work projects
          demo: url.optional(),
          blog: url.optional(),
        }),
        diagram: image(), // architecture diagram (SVG/PNG)
        diagramAlt: z.string().min(30).max(300),
        cover: image().optional(), // screenshot for the card
        coverAlt: z.string().max(200).optional(),
        // More real UI screenshots for the case study (the cover is shown there too).
        // What the project is, for the hero radar; every tag has a quote in scripts/source-evidence/.
        areas: z
          .array(z.enum(["agents", "evals", "cv", "ml", "mlops"]))
          .min(1)
          .max(4),
        screenshots: z
          .array(z.object({ src: image(), alt: z.string().min(30).max(200) }))
          .max(3)
          .default([]),
        credits: z.string().max(200).optional(), // team members / borrowed work
      })
      .refine((p) => p.kind !== "team" || !!p.credits, "team projects must have credits")
      .refine((p) => p.kind === "work" || !!p.links.github, "non-work projects need a GitHub link")
      .refine((p) => !p.cover || !!p.coverAlt, "cover image needs alt text"),
});

const experience = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/experience" }),
  schema: z.object({
    company: z.string(),
    start: z.coerce.date(),
    // Left out while the job is current: the last step of the track then reads "– Present".
    end: z.coerce.date().optional(),
    // The role track: each step with the month it began.
    steps: z
      .array(z.object({ title: z.string().max(40), start: z.coerce.date() }))
      .min(1)
      .max(3),
    impacts: z.array(z.object({ value: z.string().max(8), label: z.string().max(60) })).max(3),
    bullets: z.array(z.string().max(200)).min(2).max(5),
    stack: z.array(z.string()).max(10),
  }),
});

// Skills and achievements are plain JSON files (LLD §1); the file loader validates them too.
const skills = defineCollection({
  loader: file("src/content/skills.json"),
  schema: z.object({
    title: z.string().max(40),
    items: z.array(z.string().max(60)).min(2).max(10),
  }),
});

const achievements = defineCollection({
  loader: file("src/content/achievements.json"),
  schema: z.object({
    icon: z.enum(["medal", "cloud", "shield", "code"]),
    title: z.string().max(70),
    detail: z.string().max(120),
    link: url.optional(),
  }),
});

export const collections = { projects, experience, skills, achievements };
