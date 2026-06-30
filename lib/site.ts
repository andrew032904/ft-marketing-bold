// ---------------------------------------------------------------------------
// Single source of truth for all editable site copy.
// Edit anything here and it flows through every section.
// ---------------------------------------------------------------------------

export const site = {
  name: "F&T Marketing",
  legalName: "F&T Marketing LLC",
  city: "Fayetteville",
  state: "AR",
  region: "Northwest Arkansas",
  phone: "(501) 442-5285",
  emails: ["athompson@ftmarketingllc.com", "tnolan@ftmarketingllc.com"],
  serviceArea: "Serving Fayetteville, AR & surrounding Northwest Arkansas communities",
} as const;

export const nav = {
  links: [
    { label: "Work", href: "#work" },
    { label: "Services", href: "#services" },
    { label: "Why Us", href: "#why" },
    { label: "Process", href: "#process" },
    { label: "Contact", href: "#contact" },
  ],
  cta: { label: "Get Your Free Quote", href: "#contact" },
} as const;

export const hero = {
  eyebrow: "FAYETTEVILLE, AR'S #1 GROWTH AGENCY",
  headlinePrefix: "We Build Websites That Win More",
  rotatingWords: ["restaurants", "contractors", "salons", "retailers", "clients"],
  subhead:
    "Custom websites, targeted ads, and AI-powered tools that turn local browsers into loyal buyers.",
  primaryCta: { label: "Get My Free Website Quote", href: "#contact" },
  secondaryCta: { label: "See Our Work", href: "#services" },
} as const;

export const socialProof = {
  heading: "Trusted by local businesses across Northwest Arkansas",
  stats: [
    { value: "48hr", label: "Turnaround" },
    { value: "100%", label: "U.S.-Based" },
    { value: "No", label: "Long-Term Contracts" },
  ],
} as const;

export const services = {
  heading: "Everything You Need to Grow Online",
  subhead: "Three services. One goal: more customers walking through your door.",
  cards: [
    {
      title: "Website Design & Development",
      description:
        "A site that actually converts. Fast, mobile-first, and built to rank on Google.",
      // monochrome graphite
      colors: ["#0A0A0A", "#2A2A2A", "#8A8A8A", "#E6E6E6"],
    },
    {
      title: "Paid Ads (Google & Meta)",
      description:
        "We run ads that fill your calendar, not your trash folder.",
      // monochrome slate
      colors: ["#0A0A0A", "#222222", "#7A7A7A", "#D8D8D8"],
    },
    {
      title: "AI Agents & Automation",
      description:
        "Let a 24/7 AI handle your leads, follow-ups, and bookings while you sleep.",
      // monochrome silver
      colors: ["#0A0A0A", "#1A1A1A", "#9A9A9A", "#EDEDED"],
    },
  ],
} as const;

export const why = {
  heading: "Why Local Businesses Choose Us",
  statements: [
    "No bloated retainers. Pay for results.",
    "We speak Arkansas, not agency buzzwords.",
    "You'll actually talk to the person building your site.",
    "Most clients go live in under 2 weeks.",
  ],
} as const;

export const process = {
  heading: "How It Works",
  steps: [
    {
      label: "TALK",
      description: "Tell us about your business. Free 20-min call, no pressure.",
    },
    {
      label: "BUILD",
      description: "We design, develop, and launch your site fast.",
    },
    {
      label: "GROW",
      description: "Ads + AI tools keep leads coming in on autopilot.",
    },
  ],
} as const;

export const contact = {
  heading: "Ready to Get More Customers?",
  subhead: "Fill out the form below. We'll reach out within 24 hours.",
  businessTypes: ["Restaurant", "Contractor", "Retail", "Salon/Med Spa", "Other"],
  needs: ["Website", "Ads", "AI Agent", "Not Sure Yet"],
  submitLabel: "Send My Request",
} as const;

export const footer = {
  tagline: "Built for local. Built to win.",
  links: [
    { label: "Services", href: "#services" },
    { label: "Contact", href: "#contact" },
    { label: "Privacy", href: "#privacy" },
  ],
  copyright: `© ${new Date().getFullYear()} F&T Marketing LLC — Fayetteville, Arkansas`,
} as const;
