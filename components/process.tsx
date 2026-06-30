import { process } from "@/lib/site";
import { Reveal, RevealGroup, RevealItem } from "@/components/reveal";

export function Process() {
  return (
    <section
      id="process"
      className="scroll-mt-24 border-t border-border bg-surface/40 py-24 sm:py-28"
    >
      <div className="mx-auto max-w-content px-5 sm:px-8">
        <Reveal className="mb-12 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted">
            Process
          </p>
          <h2 className="font-sans text-4xl font-black uppercase leading-[0.95] tracking-[-0.02em] text-ink sm:text-5xl md:text-6xl">
            {process.heading}
          </h2>
        </Reveal>

        <RevealGroup className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
          {process.steps.map((step) => (
            <RevealItem key={step.label} className="h-full">
              <div className="group flex h-full flex-col bg-background p-8 transition-colors duration-300 hover:bg-surface-2">
                <span className="display-tight font-display text-5xl font-bold text-accent transition-transform duration-300 group-hover:translate-x-1 sm:text-6xl">
                  {step.label}
                </span>
                <p className="mt-5 text-base leading-relaxed text-muted">
                  {step.description}
                </p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
