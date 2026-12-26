// Recent commits for the hero tile (docs/LLD.md §14): runs before `astro build` and writes
// src/generated/commits.json. No token. For each project repo it takes the newest commit by the site owner that
// passes the filter; if GitHub cannot be read, the committed src/data/commits.fallback.json is used for that repo.
// The build never fails because of GitHub.
//   node scripts/fetch-commits.mjs                  write src/generated/commits.json
//   node scripts/fetch-commits.mjs --write-fallback also refresh the committed fallback (read the diff first)
import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PROJECTS = join(ROOT, "src/content/projects");
const FALLBACK = join(ROOT, "src/data/commits.fallback.json");
const OUT = join(ROOT, "src/generated/commits.json");
const CACHE = join(ROOT, "node_modules/.cache/portfolio-commits.json");
const OWNER = "Yogendergodara";
const SHOWN = 5;
const CACHE_MS = 60 * 60 * 1000;

// Housekeeping commits say nothing about the work, and some name things the home page must not advertise.
const SKIP_START = /^(merge|revert|remove|chore)\b/i;
const SKIP_ANY =
  /\b(secret|token|password|credential|certificate|tls|private key|api[- ]?key|dev[- ]?key)s?\b|claude|\.env\b/i;

const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));

async function projects() {
  const list = [];
  for (const slug of (await readdir(PROJECTS)).sort()) {
    const source = await readFile(join(PROJECTS, slug, "index.mdx"), "utf8");
    const data = parse(source.split(/^---\s*$/m)[1]);
    const repo = data.links?.github?.match(/github\.com\/([^/]+)\/([^/#?]+)/);
    if (repo && repo[1] === OWNER) list.push({ slug, project: data.title, repo: repo[2] });
  }
  return list;
}

/** The newest commit of the owner that may be shown, or null. Throws if GitHub cannot be read. */
async function latest({ slug, project, repo }) {
  const response = await fetch(
    `https://api.github.com/repos/${OWNER}/${repo}/commits?author=${OWNER}&per_page=20`,
    {
      headers: { "user-agent": "portfolio-build", accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(5000),
    },
  );
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  for (const c of await response.json()) {
    const subject = c.commit.message.split("\n")[0].trim();
    if (c.parents.length > 1 || SKIP_START.test(subject) || SKIP_ANY.test(subject)) continue;
    return {
      slug,
      project,
      subject: subject.length > 72 ? `${subject.slice(0, 71).trimEnd()}…` : subject,
      date: c.commit.author.date.slice(0, 10),
      url: c.html_url,
    };
  }
  return null;
}

const newestFirst = (a, b) => b.date.localeCompare(a.date) || a.project.localeCompare(b.project);
const save = async (file, data) => {
  await mkdir(join(file, ".."), { recursive: true });
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`);
};

const writeFallback = process.argv.includes("--write-fallback");
let feed = null;
if (!writeFallback) {
  try {
    if (Date.now() - (await stat(CACHE)).mtimeMs < CACHE_MS) feed = await readJson(CACHE);
  } catch {
    /* no cache yet */
  }
}

if (!feed) {
  const fallback = await readJson(FALLBACK).catch(() => ({ fetchedAt: null, commits: [] }));
  const commits = [];
  let fellBack = 0;
  for (const p of await projects()) {
    try {
      const commit = await latest(p);
      if (commit) commits.push(commit);
    } catch (error) {
      fellBack++;
      console.warn(`commits: ${p.repo}: ${error.message}; using the committed fallback`);
      const old = fallback.commits.find((c) => c.slug === p.slug);
      if (old) commits.push(old);
    }
  }
  commits.sort(newestFirst);
  const today = new Date().toISOString().slice(0, 10);
  // "As of" must not claim more than the oldest data shown.
  feed = { fetchedAt: fellBack ? (fallback.fetchedAt ?? today) : today, commits };
  if (!fellBack) await save(CACHE, feed);
  if (writeFallback) {
    if (fellBack) throw new Error("fallback not written: GitHub could not be read for every repo");
    await save(FALLBACK, feed);
  }
}

await save(OUT, { fetchedAt: feed.fetchedAt, commits: feed.commits.slice(0, SHOWN) });
console.log(`commits: ${Math.min(feed.commits.length, SHOWN)} shown, as of ${feed.fetchedAt}`);
