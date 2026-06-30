import { footer, site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface/40">
      <div className="mx-auto max-w-content px-5 py-14 sm:px-8">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <a
              href="#top"
              className="font-sans text-base font-bold uppercase tracking-[0.2em] text-ink"
            >
              F&amp;T <span className="text-muted">Marketing</span>
            </a>
            <p className="mt-3 font-display text-lg font-semibold text-foreground/80">
              {footer.tagline}
            </p>
          </div>

          <nav>
            <ul className="flex flex-wrap gap-x-7 gap-y-3">
              {footer.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm font-medium text-muted transition-colors hover:text-accent"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-border pt-7 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{footer.copyright}</p>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className="hover:text-foreground">
              {site.phone}
            </a>
            {site.emails.map((email) => (
              <span key={email} className="flex items-center gap-x-2">
                <span className="text-border">|</span>
                <a href={`mailto:${email}`} className="hover:text-foreground">
                  {email}
                </a>
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
