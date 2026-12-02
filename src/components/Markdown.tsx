import ReactMarkdown from "react-markdown";
import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

/* Renders project descriptions written as Markdown into the site's type
   system. No @tailwindcss/typography dependency — each element is mapped
   explicitly so headings, lists and links read as deliberate design rather
   than browser defaults. Falls back gracefully for plain text (a single
   paragraph) since the source is free-form. Server-safe: no client hooks. */

function isInternal(href: string | undefined): boolean {
  return !!href && (href.startsWith("/") || href.startsWith("#"));
}

export default function Markdown({ content }: { content: string }) {
  return (
    <div className="space-y-6 text-lg leading-relaxed text-muted">
      <ReactMarkdown
        components={{
          h1: (props) => (
            <h2
              className="mt-12 font-display text-2xl font-semibold text-foreground first:mt-0 md:text-3xl"
              {...props}
            />
          ),
          h2: (props) => (
            <h2
              className="mt-12 font-display text-2xl font-semibold text-foreground first:mt-0 md:text-3xl"
              {...props}
            />
          ),
          h3: (props) => (
            <h3
              className="mt-10 font-display text-xl font-semibold text-foreground first:mt-0"
              {...props}
            />
          ),
          p: (props) => <p className="text-muted" {...props} />,
          strong: (props) => (
            <strong className="font-semibold text-foreground" {...props} />
          ),
          em: (props) => <em className="italic" {...props} />,
          ul: (props) => <ul className="space-y-2.5 pl-1" {...props} />,
          ol: (props) => (
            <ol className="list-decimal space-y-2.5 pl-6 marker:text-faint" {...props} />
          ),
          li: ({ children, ...props }: ComponentPropsWithoutRef<"li">) => (
            <li
              className="relative pl-6 before:absolute before:left-0 before:top-[0.65em] before:h-1.5 before:w-1.5 before:-translate-y-1/2 before:rounded-full before:bg-accent [ol>&]:pl-0 [ol>&]:before:hidden"
              {...props}
            >
              {children}
            </li>
          ),
          blockquote: (props) => (
            <blockquote
              className="border-l-2 border-accent pl-5 text-foreground"
              {...props}
            />
          ),
          code: (props) => (
            <code
              className="rounded bg-surface-raised px-1.5 py-0.5 font-mono text-sm text-accent-secondary"
              {...props}
            />
          ),
          a: ({ href, children, ...props }: ComponentPropsWithoutRef<"a">) => {
            const className =
              "text-foreground underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent";
            if (isInternal(href)) {
              return (
                <Link href={href as string} className={className}>
                  {children}
                </Link>
              );
            }
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
                {...props}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
