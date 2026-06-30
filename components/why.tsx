import { Check } from "lucide-react";
import { why } from "@/lib/site";
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal";

export function Why() {
  return (
    <section id="why" className="scroll-mt-24 border-t border-border py-24 sm:py-28">
      <div className="mx-auto max-w-content px-5 sm:px-8">
        <Reveal className="mb-12 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted">
            Why Us
          </p>
          <h2 className="font-sans text-4xl font-black uppercase leading-[0.95] tracking-[-0.02em] text-ink sm:text-5xl md:text-6xl">
            {why.heading}
          </h2>
        </Reveal>

        <RevealGroup className="grid gap-5 sm:grid-cols-2">
          {why.statements.map((statement) => (
            <RevealItem
              key={statement}
              className="group flex items-start gap-4 rounded-2xl border border-border bg-surface p-7 transition-colors duration-300 hover:border-accent/50"
            >
              <span className="mt-0.5 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-transform duration-300 group-hover:scale-110">
                <Check size={18} strokeWidth={3} />
              </span>
              <p className="font-display text-xl font-semibold leading-snug text-foreground sm:text-2xl">
                {statement}
              </p>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
