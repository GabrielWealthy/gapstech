import type { Project } from "@/lib/projects";

/* Pure presentation helpers. Deliberately free of server-only imports so
   client components can use them without pulling in the Supabase server
   client (and with it next/headers). */

export function pickFeatured(projects: Project[]): {
  featured: Project | null;
  rest: Project[];
} {
  if (projects.length === 0) return { featured: null, rest: [] };
  // Prefer the newest project that actually has cover art to carry the
  // large treatment; otherwise fall back to the newest project.
  const withCover = projects.find((p) => p.coverImageUrl);
  const featured = withCover ?? projects[0];
  return { featured, rest: projects.filter((p) => p.id !== featured.id) };
}

/* Tags are free-text, so capitalization is inconsistent and some arrive in
   code style ("WEB_APP", "multi-tenant"). Normalize to readable Title Case
   while preserving common acronyms and product names, so the tag row reads
   as consistent labels rather than raw field values. */
const TAG_CASING: Record<string, string> = {
  ai: "AI",
  saas: "SaaS",
  crm: "CRM",
  api: "API",
  apis: "APIs",
  aws: "AWS",
  ui: "UI",
  ux: "UX",
  mvp: "MVP",
  llm: "LLM",
  rag: "RAG",
  n8n: "n8n",
  ios: "iOS",
  ghl: "GoHighLevel",
};

function normalizeTag(raw: string): string {
  return raw
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word) => {
      const lower = word.toLowerCase();
      if (TAG_CASING[lower]) return TAG_CASING[lower];
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

/* A real tag is short and at most three words ("n8n", "Business Intelligence");
   anything longer is a tagline and would render as a broken category row, so it
   is dropped. Normalized values are de-duplicated case-insensitively. */
export function displayTags(tags: string[], limit = 6): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    const t = raw.trim();
    if (t.length === 0 || t.length > 24 || t.split(/\s+/).length > 3) continue;
    const norm = normalizeTag(t);
    const key = norm.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(norm);
    if (out.length >= limit) break;
  }
  return out;
}

/* Only show a repo link when it is genuinely different from the live site. */
export function distinctRepoUrl(project: Project): string | null {
  if (!project.repoUrl) return null;
  if (project.repoUrl === project.liveUrl) return null;
  return project.repoUrl;
}
