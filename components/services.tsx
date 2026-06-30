import { Globe, Target, Bot } from "lucide-react";
import { services } from "@/lib/site";
import { Reveal } from "@/components/reveal";
import {
  FeatureShaderCards,
  type ShaderCard,
} from "@/components/ui/feature-shader-cards";

const icons = [
  <Globe key="g" size={22} />,
  <Target key="t" size={22} />,
  <Bot key="b" size={22} />,
];

const badges = ["Lead Service", "Fill Your Calendar", "Works 24/7"];

export function Services() {
  const cards: ShaderCard[] = services.cards.map((c, i) => ({
    ...c,
    colors: [...c.colors],
    icon: icons[i],
    badge: badges[i],
  }));

  return (
    <section id="services" className="scroll-mt-24 py-24 sm:py-28">
      <div className="mx-auto max-w-content px-5 sm:px-8">
        <Reveal className="mb-12 max-w-2xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted">
            Services
          </p>
          <h2 className="font-sans text-4xl font-black uppercase leading-[0.95] tracking-[-0.02em] text-ink sm:text-5xl md:text-6xl">
            {services.heading}
          </h2>
          <p className="mt-4 text-lg text-muted">{services.subhead}</p>
        </Reveal>

        <FeatureShaderCards cards={cards} />
      </div>
    </section>
  );
}
