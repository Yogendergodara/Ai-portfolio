// Structured data (LLD §9). Every value comes from the content files or data/site.ts; nothing is stated here only.
import type { CollectionEntry } from "astro:content";
import { site } from "../data/site";

const KNOWS = ["Agentic AI", "Multi-agent systems", "RAG", "MCP", "LLM engineering"];
// Stack entries that are programming languages; the rest are libraries and services.
const LANGUAGE = /^(Python|TypeScript|Java)\b/;

const author = (base: URL) => ({
  "@type": "Person",
  name: site.name,
  url: new URL("/", base).href,
});

/** The home page. */
export const person = (base: URL, company: string) => ({
  "@context": "https://schema.org",
  ...author(base),
  jobTitle: site.jobTitle,
  worksFor: { "@type": "Organization", name: company },
  sameAs: [site.links.github, site.links.linkedin],
  knowsAbout: KNOWS,
});

/** A case study. On a team project the owner is a contributor, never the author. */
export const sourceCode = (project: CollectionEntry<"projects">, url: URL, base: URL) => {
  const { title, tagline, stack, links, kind } = project.data;
  const languages = stack.filter((s) => LANGUAGE.test(s));
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: title,
    description: tagline,
    url: url.href,
    ...(links.github && { codeRepository: links.github }),
    ...(languages.length && { programmingLanguage: languages }),
    [kind === "team" ? "contributor" : "author"]: author(base),
  };
};
