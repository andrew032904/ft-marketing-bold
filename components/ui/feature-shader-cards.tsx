"use client";

import * as React from "react";
import { MeshGradient } from "@paper-design/shaders-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type ShaderCard = {
  title: string;
  description: string;
  /** brand-tuned gradient colors, dark -> bright */
  colors: string[];
  icon?: React.ReactNode;
  badge?: string;
};

export function FeatureShaderCards({
  cards,
  className,
}: {
  cards: ShaderCard[];
  className?: string;
}) {
  return (
    <div className={cn("grid gap-5 md:grid-cols-3", className)}>
      {cards.map((card, i) => (
        <Card key={card.title} card={card} index={i} />
      ))}
    </div>
  );
}

function Card({ card, index }: { card: ShaderCard; index: number }) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = React.useState(false);

  return (
    <motion.article
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: index * 0.1 }}
      className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-7 transition-colors duration-300 hover:border-ink/25"
    >
      {/* Shader background — masked to the top-right so text stays readable */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: hovered ? 0.65 : 0.4,
          maskImage:
            "radial-gradient(120% 90% at 80% 0%, black 0%, transparent 65%)",
          WebkitMaskImage:
            "radial-gradient(120% 90% at 80% 0%, black 0%, transparent 65%)",
        }}
      >
        {/* CSS fallback so the card is never flat before/without WebGL */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(120% 90% at 80% 0%, ${card.colors[2]}55, transparent 60%)`,
          }}
        />
        <MeshGradient
          colors={card.colors}
          distortion={0.8}
          swirl={0.6}
          speed={reduce ? 0 : hovered ? 0.9 : 0.45}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        />
      </div>

      <div className="relative z-10">
        {card.icon && (
          <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-ink text-accent-foreground">
            {card.icon}
          </div>
        )}
        {card.badge && (
          <span className="mb-4 inline-block rounded-full border border-ink/15 bg-background px-3 py-1 text-xs font-medium uppercase tracking-wider text-muted">
            {card.badge}
          </span>
        )}
        <h3 className="font-display text-2xl font-bold leading-tight text-foreground">
          {card.title}
        </h3>
      </div>

      <p className="relative z-10 mt-6 max-w-[34ch] text-[15px] leading-relaxed text-muted">
        {card.description}
      </p>
    </motion.article>
  );
}
