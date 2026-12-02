"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { EASE, clipUp } from "@/lib/motion";
import MagneticButton from "@/components/ui/MagneticButton";
import SystemDiagram from "@/components/sections/SystemDiagram";

const LINES = ["Smarter systems.", "Less manual work."];

/* Agency hero: the headline carries the promise, the workflow diagram
   answers it from the right. No fixed viewport height — the section is
   only as tall as its content, so nothing clips on short screens. */
export default function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-32 lg:pb-28 lg:pt-36">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
      <div className="bg-atmosphere pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-background" />

      <div className="shell relative">
        <div className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-12">
          {/* Text first in source order, so it leads on mobile */}
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="font-mono text-meta uppercase text-faint"
            >
              AI Engineering &amp; Automation Agency
            </motion.p>

            <h1 className="mt-6 font-display text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[0.98] tracking-[-0.04em]">
              {LINES.map((line, i) => (
                <span key={line} className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
                  <motion.span
                    initial="hidden"
                    animate="show"
                    variants={clipUp}
                    transition={{ delay: 0.1 + i * 0.1 }}
                    className={i === 1 ? "block text-accent" : "block"}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
              className="mt-7 max-w-[48ch] text-lg leading-relaxed text-muted"
            >
              We build AI tools, business automations, and custom applications that
              connect your systems and keep work moving.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45, ease: EASE }}
              className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5"
            >
              <MagneticButton href="/#contact">Discuss your project</MagneticButton>
              <Link
                href="/#projects"
                className="font-mono text-meta uppercase text-muted underline decoration-line-strong underline-offset-8 transition-colors hover:text-accent hover:decoration-accent"
              >
                Explore our work
              </Link>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.6, ease: EASE }}
              className="mt-12 flex items-center gap-2.5 font-mono text-meta uppercase text-muted"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              Available for new projects
            </motion.p>
          </div>

          {/* Workflow illustration — balances the headline, follows the text
              on mobile. Decorative, so it never competes for the first read. */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE }}
            className="lg:col-span-5"
          >
            <SystemDiagram className="mx-auto h-auto w-full max-w-[22rem] lg:mr-0 lg:max-w-[26rem]" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
