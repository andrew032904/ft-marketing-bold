"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RotatingText } from "@/components/ui/rotating-text";
import { PhysicsWords } from "@/components/ui/physics-words";
import { hero } from "@/lib/site";

const chips = [
  { label: "Websites", solid: true },
  { label: "Google Ads" },
  { label: "Meta Ads" },
  { label: "Local SEO" },
  { label: "AI Tools", solid: true },
  { label: "Branding" },
  { label: "Landing Pages" },
  { label: "Automation" },
];

export function Hero() {
  const reduce = useReducedMotion();

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const, delay },
  });

  return (
    <section
      id="top"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden pt-28 pb-0"
    >
      <div className="mx-auto w-full max-w-content px-5 sm:px-8">
        {/* tiny index line, editorial style */}
        <motion.div
          {...rise(0)}
          className="mb-8 flex items-center justify-between border-b border-ink/10 pb-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-muted"
        >
          <span>{hero.eyebrow}</span>
          <span className="hidden sm:inline">Est. — Fayetteville, AR</span>
        </motion.div>

        {/* GIANT stacked headline */}
        <motion.h1
          {...rise(0.06)}
          className="font-sans font-black uppercase leading-[0.92] tracking-[-0.03em] text-ink text-[15vw] sm:text-[12vw] lg:text-[8.5rem]"
        >
          <span className="block">We build</span>
          <span className="block">websites</span>
          <span className="block">
            that win{" "}
            <span className="inline-flex">
              <RotatingText
                words={[...hero.rotatingWords]}
                mode="slide"
                className="text-muted"
              />
            </span>
          </span>
        </motion.h1>

        <div className="mt-10 flex flex-col gap-8 border-t border-ink/10 pt-8 md:flex-row md:items-end md:justify-between">
          <motion.p
            {...rise(0.16)}
            className="max-w-[46ch] text-lg leading-relaxed text-muted"
          >
            {hero.subhead}
          </motion.p>

          <motion.div {...rise(0.24)} className="flex flex-col gap-3 sm:flex-row">
            <a href={hero.primaryCta.href}>
              <Button size="lg" className="w-full sm:w-auto">
                {hero.primaryCta.label}
                <ArrowRight size={16} />
              </Button>
            </a>
            <a href={hero.secondaryCta.href}>
              <Button size="lg" variant="ghost" className="w-full sm:w-auto">
                {hero.secondaryCta.label}
              </Button>
            </a>
          </motion.div>
        </div>
      </div>

      {/* physics band — kept in the hero, but below the headline so it doesn't compete */}
      <motion.div
        {...rise(0.3)}
        className="relative mt-12 h-[34vh] min-h-[220px] w-full border-t border-ink/10"
      >
        <PhysicsWords chips={chips} />
        <span className="pointer-events-none absolute right-5 top-4 text-[11px] font-medium uppercase tracking-[0.25em] text-muted sm:right-8">
          What we do · drag us around →
        </span>
      </motion.div>
    </section>
  );
}
