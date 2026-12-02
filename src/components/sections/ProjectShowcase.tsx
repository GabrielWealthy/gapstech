"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Project } from "@/lib/projects";
import { displayTags, distinctRepoUrl } from "@/lib/project-display";
import { EASE, viewport } from "@/lib/motion";
import ProjectCoverArt from "@/components/ProjectCoverArt";
import MagneticButton from "@/components/ui/MagneticButton";
import Lightbox from "@/components/ui/Lightbox";

/* One project, presented as text beside a contained device mockup. The
   mockup is bounded (never full-bleed), lifts subtly on hover, and opens an
   accessible lightbox on click or keyboard — a separate action from the
   "View case study" link. Sides alternate via `reverse` so two projects
   read as a rhythm rather than a repeated row. */
export default function ProjectShowcase({
  project,
  reverse = false,
}: {
  project: Project;
  reverse?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const tags = displayTags(project.tags, 4);
  const repo = distinctRepoUrl(project);
  const cover = project.coverImageUrl;
  const liveHost = project.liveUrl?.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <div className="grid items-center gap-x-14 gap-y-10 lg:grid-cols-2">
      {/* Text */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewport}
        transition={{ duration: 0.7, ease: EASE }}
        className={reverse ? "lg:order-2" : ""}
      >
        <h3 className="font-display text-3xl font-semibold leading-tight md:text-4xl">
          {project.title}
        </h3>

        <p className="mt-5 max-w-measure leading-relaxed text-muted">{project.summary}</p>

        {tags.length > 0 && (
          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
            {tags.map((tag) => (
              <li key={tag} className="font-mono text-meta uppercase text-faint">
                {tag}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-9 flex flex-wrap items-center gap-6">
          <MagneticButton href={`/projects/${project.slug}`}>View case study</MagneticButton>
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
      </motion.div>

      {/* Device mockup — bounded, laptop/browser frame */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={viewport}
        transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
        className={reverse ? "lg:order-1" : ""}
      >
        <div className="mx-auto w-full max-w-xl">
          {cover ? (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={`Enlarge ${project.title} preview`}
              className="group block w-full text-left"
            >
              <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-lift transition-all duration-500 ease-out group-hover:-translate-y-1 group-hover:border-line-strong group-hover:shadow-lift-accent group-focus-visible:-translate-y-1">
                {/* Browser chrome */}
                <div className="flex items-center gap-2 border-b border-line bg-surface-raised px-4 py-2.5">
                  <span className="h-2 w-2 rounded-full bg-line-strong" />
                  <span className="h-2 w-2 rounded-full bg-line-strong" />
                  <span className="h-2 w-2 rounded-full bg-line-strong" />
                  {liveHost && (
                    <span className="ml-3 truncate font-mono text-[10px] text-faint">{liveHost}</span>
                  )}
                  <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted transition-colors group-hover:text-accent">
                    <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path
                        d="M6 2H2v4M10 14h4v-4M14 2l-5 5M2 14l5-5"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Enlarge preview
                  </span>
                </div>
                <div className="relative aspect-[16/10] overflow-hidden bg-surface-sunken">
                  <Image
                    src={cover}
                    alt={`${project.title} interface`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 36rem"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </button>
          ) : (
            <div className="overflow-hidden rounded-xl border border-line bg-surface">
              <div className="relative aspect-[16/10]">
                <ProjectCoverArt tags={project.tags} />
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {cover && (
        <Lightbox
          src={cover}
          alt={`${project.title} — full interface preview`}
          open={open}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
