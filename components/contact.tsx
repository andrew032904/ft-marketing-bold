"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, CheckCircle2, Loader2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";
import { contact, site } from "@/lib/site";
import { cn } from "@/lib/utils";

type FormState = {
  fullName: string;
  businessName: string;
  phone: string;
  email: string;
  businessType: string;
  needs: string[];
  message: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const initial: FormState = {
  fullName: "",
  businessName: "",
  phone: "",
  email: "",
  businessType: "",
  needs: [],
  message: "",
};

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRe = /^[\d\s()+\-.]{7,}$/;

function validate(v: FormState): Errors {
  const e: Errors = {};
  if (!v.fullName.trim()) e.fullName = "Please enter your name.";
  if (!v.businessName.trim()) e.businessName = "Please enter your business name.";
  if (!v.phone.trim()) e.phone = "Please enter a phone number.";
  else if (!phoneRe.test(v.phone)) e.phone = "That phone number looks off.";
  if (!v.email.trim()) e.email = "Please enter your email.";
  else if (!emailRe.test(v.email)) e.email = "That email looks off.";
  if (!v.businessType) e.businessType = "Pick the closest match.";
  return e;
}

const labelCls = "mb-2 block text-sm font-medium text-foreground/90";
const fieldCls =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-[15px] text-foreground placeholder:text-muted/70 transition-colors focus:border-accent focus:outline-none";

export function Contact() {
  const [values, setValues] = React.useState<FormState>(initial);
  const [errors, setErrors] = React.useState<Errors>({});
  const [status, setStatus] = React.useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  // Honeypot: real users never see or fill this. Bots do.
  const [website, setWebsite] = React.useState("");

  const set = <K extends keyof FormState>(key: K, val: FormState[K]) => {
    setValues((p) => ({ ...p, [key]: val }));
    if (errors[key]) setErrors((p) => ({ ...p, [key]: undefined }));
  };

  const toggleNeed = (need: string) => {
    setValues((p) => ({
      ...p,
      needs: p.needs.includes(need)
        ? p.needs.filter((n) => n !== need)
        : [...p.needs, need],
    }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = document.querySelector<HTMLElement>("[data-invalid='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setStatus("submitting");
    try {
      const endpoint = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT;
      if (!endpoint) throw new Error("Formspree endpoint not configured");
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: values.fullName,
          "Business Name": values.businessName,
          phone: values.phone,
          email: values.email,
          "Business Type": values.businessType,
          "Services Needed": values.needs.join(", "),
          message: values.message,
          _gotcha: website, // honeypot — Formspree discards if filled
        }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("success");
    } catch {
      // Keep the form populated so the visitor doesn't lose what they typed.
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 border-t border-border py-24 sm:py-28">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <Reveal className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted">
            Contact
          </p>
          <h2 className="font-sans text-4xl font-black uppercase leading-[0.95] tracking-[-0.02em] text-ink sm:text-5xl md:text-6xl">
            {contact.heading}
          </h2>
          <p className="mt-4 text-lg text-muted">{contact.subhead}</p>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="rounded-3xl border border-border bg-surface p-6 sm:p-9">
            <AnimatePresence mode="wait">
              {status === "success" ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-12 text-center"
                >
                  <span className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <CheckCircle2 size={34} />
                  </span>
                  <h3 className="font-display text-2xl font-bold text-foreground">
                    We got your request!
                  </h3>
                  <p className="mt-3 max-w-sm text-muted">
                    Expect a call or email from us within 24 hours.
                  </p>
                  <p className="mt-4 font-display text-sm font-semibold text-foreground/80">
                    — Fischer &amp; the F&amp;T Team
                  </p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={onSubmit}
                  noValidate
                  className="grid gap-5"
                >
                  {/* Honeypot — hidden from humans, irresistible to bots. */}
                  <div
                    aria-hidden
                    style={{
                      position: "absolute",
                      left: "-9999px",
                      width: 1,
                      height: 1,
                      overflow: "hidden",
                    }}
                  >
                    <label htmlFor="website">Website</label>
                    <input
                      id="website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field
                      label="Full Name"
                      error={errors.fullName}
                      input={
                        <input
                          className={fieldCls}
                          placeholder="Jordan Smith"
                          autoComplete="name"
                          value={values.fullName}
                          onChange={(e) => set("fullName", e.target.value)}
                        />
                      }
                    />
                    <Field
                      label="Business Name"
                      error={errors.businessName}
                      input={
                        <input
                          className={fieldCls}
                          placeholder="Smith's BBQ"
                          autoComplete="organization"
                          value={values.businessName}
                          onChange={(e) => set("businessName", e.target.value)}
                        />
                      }
                    />
                    <Field
                      label="Phone Number"
                      error={errors.phone}
                      input={
                        <input
                          className={fieldCls}
                          placeholder="(501) 555-0123"
                          inputMode="tel"
                          autoComplete="tel"
                          value={values.phone}
                          onChange={(e) => set("phone", e.target.value)}
                        />
                      }
                    />
                    <Field
                      label="Email Address"
                      error={errors.email}
                      input={
                        <input
                          className={fieldCls}
                          placeholder="you@business.com"
                          inputMode="email"
                          autoComplete="email"
                          value={values.email}
                          onChange={(e) => set("email", e.target.value)}
                        />
                      }
                    />
                  </div>

                  <Field
                    label="Business Type"
                    error={errors.businessType}
                    input={
                      <div className="relative">
                        <select
                          className={cn(fieldCls, "appearance-none pr-10", !values.businessType && "text-muted/70")}
                          value={values.businessType}
                          onChange={(e) => set("businessType", e.target.value)}
                        >
                          <option value="" disabled>
                            Select your business type
                          </option>
                          {contact.businessTypes.map((t) => (
                            <option key={t} value={t} className="text-foreground">
                              {t}
                            </option>
                          ))}
                        </select>
                        <svg
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </div>
                    }
                  />

                  <fieldset>
                    <legend className={labelCls}>What do you need?</legend>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {contact.needs.map((need) => {
                        const checked = values.needs.includes(need);
                        return (
                          <button
                            type="button"
                            key={need}
                            onClick={() => toggleNeed(need)}
                            aria-pressed={checked}
                            className={cn(
                              "rounded-xl border px-3 py-3 text-sm font-medium transition-all",
                              checked
                                ? "border-accent bg-accent/10 text-accent"
                                : "border-border bg-background text-muted hover:border-white/25 hover:text-foreground"
                            )}
                          >
                            {need}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <Field
                    label="Message"
                    optional
                    input={
                      <textarea
                        rows={4}
                        className={cn(fieldCls, "resize-none")}
                        placeholder="Tell us a bit about your goals (optional)"
                        value={values.message}
                        onChange={(e) => set("message", e.target.value)}
                      />
                    }
                  />

                  {status === "error" && (
                    <p
                      role="alert"
                      className="rounded-xl border border-urgent/40 bg-urgent/10 px-4 py-3 text-sm font-medium text-urgent"
                    >
                      Something went wrong. Please call us or try again.
                    </p>
                  )}

                  <Button
                    type="submit"
                    size="lg"
                    className="mt-1 w-full"
                    disabled={status === "submitting"}
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        {contact.submitLabel}
                        <ArrowRight size={18} />
                      </>
                    )}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-muted">
            <MapPin size={16} className="text-accent" />
            {site.serviceArea}
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function Field({
  label,
  input,
  error,
  optional,
}: {
  label: string;
  input: React.ReactNode;
  error?: string;
  optional?: boolean;
}) {
  return (
    <label className="block" data-invalid={error ? "true" : "false"}>
      <span className={labelCls}>
        {label}
        {optional && <span className="ml-1 text-muted">(optional)</span>}
      </span>
      {input}
      {error && <span className="mt-1.5 block text-sm text-urgent">{error}</span>}
    </label>
  );
}
