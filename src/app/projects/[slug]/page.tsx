import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getProjectBySlug } from "@/lib/projects";
import { displayTags, distinctRepoUrl } from "@/lib/project-display";
import Markdown from "@/components/Markdown";
import MagneticButton from "@/components/ui/MagneticButton";
import JsonLd from "@/components/JsonLd";

const SITE_URL = "https://www.gapstechs.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found — Gapstech" };
  return {
    title: `${project.title} — Gapstech`,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: {
      title: `${project.title} — Gapstech`,
      description: project.summary,
      type: "article",
      url: `/projects/${slug}`,
      images: project.coverImageUrl ? [project.coverImageUrl] : [],
    },
  };
}

/* Turn a YouTube watch/short/share link into an embeddable URL. Any other
   link is returned unchanged so a self-hosted embed still works. */
function toEmbedUrl(link: string): string {
  try {
    const url = new URL(link);
    if (url.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed${url.pathname}`;
    }
    if (url.hostname.includes("youtube.com")) {
      const id = url.searchParams.get("v");
      if (id) return `https://www.youtube.com/embed/${id}`;
      if (url.pathname.startsWith("/embed/")) return link;
    }
    return link;
  } catch {
    return link;
  }
}

function formatDate(value: string): string | null {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const tags = displayTags(project.tags);
  const repo = distinctRepoUrl(project);
  const dateLabel = formatDate(project.projectDate);
  const liveHost = project.liveUrl?.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const canonical = `${SITE_URL}/projects/${project.slug}`;
  const projectDate = new Date(project.projectDate);
  const dateCreated = Number.isNaN(projectDate.getTime())
    ? undefined
    : projectDate.toISOString().slice(0, 10);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Work", item: `${SITE_URL}/#projects` },
      { "@type": "ListItem", position: 3, name: project.title, item: canonical },
    ],
  };

  const workJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.summary,
    url: canonical,
    creator: { "@id": `${SITE_URL}/#gabriel` },
    ...(project.coverImageUrl ? { image: project.coverImageUrl } : {}),
    ...(dateCreated ? { dateCreated } : {}),
    ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
  };

  return (
    <article className="relative pb-32 pt-32 md:pt-40">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={workJsonLd} />
      <div className="mx-auto w-full max-w-4xl px-6">
        {/* Return path — keeps the case study inside the site's narrative */}
        <Link
          href="/#projects"
          className="group inline-flex items-center gap-2 font-mono text-meta uppercase text-faint transition-colors hover:text-accent"
        >
          <span aria-hidden="true" className="transition-transform group-hover:-translate-x-1">
            &larr;
          </span>
          All work
        </Link>

        <header className="mt-10">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-meta uppercase text-faint">
            <span>Case study</span>
            {dateLabel && (
              <>
                <span aria-hidden="true" className="h-3 w-px bg-line-strong" />
                <span>{dateLabel}</span>
              </>
            )}
          </p>

          <h1 className="mt-6 font-display text-display-md font-semibold text-foreground">
            {project.title}
          </h1>

          <p className="mt-6 max-w-measure text-xl leading-relaxed text-muted">
            {project.summary}
          </p>

          {(tags.length > 0 || project.liveUrl || repo) && (
            <div className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-6 border-t border-line pt-6">
              {tags.length > 0 && (
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                  {tags.map((tag) => (
                    <li key={tag} className="font-mono text-meta uppercase text-faint">
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap items-center gap-6">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-meta uppercase text-muted underline decoration-line-strong underline-offset-8 transition-colors hover:text-accent hover:decoration-accent"
                  >
                    Visit live
                  </a>
                )}
                {repo && (
                  <a
                    href={repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-meta uppercase text-muted underline decoration-line-strong underline-offset-8 transition-colors hover:text-accent hover:decoration-accent"
                  >
                    Source
                  </a>
                )}
              </div>
            </div>
          )}
        </header>

        {/* Cover, framed as a browser window to match the featured treatment */}
        {project.coverImageUrl && (
          <div className="mt-12 overflow-hidden rounded-lg border border-line bg-surface">
            <div className="flex items-center gap-2 border-b border-line bg-surface-raised px-4 py-2.5">
              <span className="h-2 w-2 rounded-full bg-line-strong" />
              <span className="h-2 w-2 rounded-full bg-line-strong" />
              <span className="h-2 w-2 rounded-full bg-line-strong" />
              {liveHost && (
                <span className="ml-3 truncate font-mono text-[10px] text-faint">{liveHost}</span>
              )}
            </div>
            <div className="relative aspect-[16/9] bg-surface-sunken">
              <Image
                src={project.coverImageUrl}
                alt={`${project.title} interface`}
                fill
                sizes="(max-width: 1024px) 100vw, 56rem"
                className="object-cover object-top"
                priority
              />
            </div>
          </div>
        )}

        {(project.videoLink || project.videoUrl) && (
          <div className="mt-8 overflow-hidden rounded-lg border border-line bg-surface-sunken">
            <div className="relative aspect-video">
              {project.videoLink ? (
                <iframe
                  className="absolute inset-0 h-full w-full"
                  src={toEmbedUrl(project.videoLink)}
                  title={`${project.title} walkthrough`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  className="absolute inset-0 h-full w-full"
                  src={project.videoUrl ?? undefined}
                  controls
                  playsInline
                />
              )}
            </div>
          </div>
        )}

        {project.description?.trim() && (
          <div className="mt-16">
            <Markdown content={project.description} />
          </div>
        )}

        {project.galleryImageUrls.length > 0 && (
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {project.galleryImageUrls.map((url) => (
              <div
                key={url}
                className="relative aspect-video overflow-hidden rounded-lg border border-line bg-surface-sunken"
              >
                <Image src={url} alt="" fill sizes="(max-width: 640px) 100vw, 28rem" className="object-cover" />
              </div>
            ))}
          </div>
        )}

        {/* End CTA — carry the reader from proof to conversation */}
        <div className="mt-24 border-t border-line pt-12">
          <h2 className="max-w-measure font-display text-2xl font-semibold text-foreground md:text-3xl">
            Have a workflow that should run like this?
          </h2>
          <p className="mt-4 max-w-measure leading-relaxed text-muted">
            Tell me where work is getting stuck and I&apos;ll show you how automation and the right
            systems could take it off your team.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <MagneticButton href="/#contact">Discuss a project</MagneticButton>
            <Link
              href="/#projects"
              className="font-mono text-meta uppercase text-muted underline decoration-line-strong underline-offset-8 transition-colors hover:text-accent hover:decoration-accent"
            >
              See more work
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
