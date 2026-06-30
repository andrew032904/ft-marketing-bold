import { socialProof } from "@/lib/site";
import { Reveal } from "@/components/reveal";

export function SocialProof() {
  return (
    <section className="border-y border-border bg-surface/60">
      <div className="mx-auto max-w-content px-5 py-10 sm:px-8">
        <Reveal>
          <p className="text-center text-sm font-medium uppercase tracking-[0.16em] text-muted">
            {socialProof.heading}
          </p>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {socialProof.stats.map((stat, i) => (
            <Reveal
              key={stat.label}
              delay={i * 0.08}
              className="flex flex-col items-center gap-1 border-border sm:[&:not(:first-child)]:border-l"
            >
              <span className="font-display text-4xl font-bold text-accent sm:text-5xl">
                {stat.value}
              </span>
              <span className="text-sm font-medium uppercase tracking-wider text-foreground/80">
                {stat.label}
              </span>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
