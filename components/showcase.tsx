"use client";

import * as React from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

type Design = {
  title: string;
  tag: string;
  blurb: string;
  image: string;
  accent: string; // fallback wash while/if image is absent
};

const designs: Design[] = [
  {
    title: "Clean & Minimal",
    tag: "Service Businesses",
    blurb: "Whitespace, sharp type, one clear call to action. Loads in a blink.",
    image: "/showcase/clean.jpg",
    accent: "#F4F4F5",
  },
  {
    title: "Editorial",
    tag: "Studios & Brands",
    blurb: "Magazine-grade layouts that make a small shop feel premium.",
    image: "/showcase/editorial.jpg",
    accent: "#ECECEC",
  },
  {
    title: "Bold Statement",
    tag: "Contractors & Trades",
    blurb: "Big, confident, impossible to scroll past. Built to get the call.",
    image: "/showcase/bold.jpg",
    accent: "#E4E4E7",
  },
  {
    title: "E-Commerce",
    tag: "Retail & Local Shops",
    blurb: "Fast product pages and checkout that actually converts browsers.",
    image: "/showcase/commerce.jpg",
    accent: "#EFEFEF",
  },
  {
    title: "Dark Mode",
    tag: "Tech & Premium",
    blurb: "Moody, high-contrast, and unmistakably modern.",
    image: "/showcase/dark.jpg",
    accent: "#0A0A0A",
  },
];

function Card({ design }: { design: Design }) {
  const dark = design.title === "Dark Mode";
  return (
    <div className="group relative flex h-[440px] w-[300px] shrink-0 flex-col overflow-hidden rounded-3xl border border-border bg-surface sm:h-[520px] sm:w-[400px]">
      <div
        className="relative flex-1 overflow-hidden"
        style={{ backgroundColor: design.accent }}
      >
        {/* Image lives here once generated; the colored wash shows underneath. */}
        <img
          src={design.image}
          alt={`${design.title} website design example`}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.visibility = "hidden";
          }}
        />
        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
            dark ? "bg-white/90 text-ink" : "bg-ink text-accent-foreground"
          }`}
        >
          {design.tag}
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 p-6">
        <div>
          <h3 className="font-display text-xl font-bold tracking-tight text-ink">
            {design.title}
          </h3>
          <p className="mt-1 max-w-[34ch] text-sm leading-relaxed text-muted">
            {design.blurb}
          </p>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/15 text-ink transition-colors group-hover:bg-ink group-hover:text-accent-foreground">
          <ArrowUpRight size={18} />
        </span>
      </div>
    </div>
  );
}

export function Showcase() {
  const reduce = useReducedMotion();
  const targetRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: targetRef });
  // Translate the rail leftward as the pinned section scrolls.
  const x = useTransform(scrollYProgress, [0, 1], ["2%", "-68%"]);

  const heading = (
    <div className="mb-2 flex items-end justify-between gap-6">
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          Our Work · Website Styles
        </p>
        <h2 className="font-sans text-4xl font-black uppercase leading-[0.95] tracking-[-0.02em] text-ink sm:text-5xl md:text-6xl">
          Pick a direction.
          <br />
          We&apos;ll build it.
        </h2>
      </div>
      <p className="hidden max-w-[28ch] text-sm text-muted md:block">
        Six proven directions for Northwest Arkansas businesses — scroll to explore.
      </p>
    </div>
  );

  // Reduced motion / fallback: a normal swipeable horizontal rail.
  if (reduce) {
    return (
      <section id="work" className="bg-background py-24">
        <div className="mx-auto max-w-content px-5 sm:px-8">{heading}</div>
        <div className="no-scrollbar mt-10 flex gap-6 overflow-x-auto px-5 pb-4 sm:px-8">
          {designs.map((d) => (
            <Card key={d.title} design={d} />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section ref={targetRef} id="work" className="relative h-[320vh] bg-background">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-content px-5 sm:px-8">{heading}</div>
        <motion.div style={{ x }} className="mt-10 flex gap-6 px-5 sm:px-8">
          {designs.map((d) => (
            <Card key={d.title} design={d} />
          ))}
          <div className="flex h-[440px] w-[300px] shrink-0 flex-col items-start justify-center rounded-3xl border border-dashed border-ink/20 p-8 sm:h-[520px] sm:w-[360px]">
            <p className="font-display text-2xl font-bold tracking-tight text-ink">
              Don&apos;t see your vibe?
            </p>
            <p className="mt-2 text-sm text-muted">
              We design custom from scratch — book a free consult and we&apos;ll
              mock it up.
            </p>
            <a
              href="#contact"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-accent-foreground"
            >
              Start a project <ArrowUpRight size={16} />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
