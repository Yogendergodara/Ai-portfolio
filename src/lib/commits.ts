// The commit feed written by scripts/fetch-commits.mjs before the build; the committed fallback when it has not run
// (dev server, type check).
import fallback from "../data/commits.fallback.json";

export interface Commit {
  slug: string;
  project: string;
  subject: string;
  date: string; // YYYY-MM-DD
  url: string;
}
export interface CommitFeed {
  fetchedAt: string | null;
  commits: Commit[];
}

const generated = import.meta.glob<CommitFeed>("../generated/commits.json", {
  eager: true,
  import: "default",
});

export const commitFeed: CommitFeed = Object.values(generated)[0] ?? fallback;
