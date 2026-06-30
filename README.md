# F&T Marketing — Bold Single-Page Site

A production-ready, single-page marketing site for **F&T Marketing LLC** — a bold
digital growth agency in **Fayetteville, Arkansas** (websites, paid ads, AI
automation). Built to do one job: turn local visitors into leads.

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** + shadcn-style components
- **Framer Motion** (scroll reveals, rotating hero text)
- **@paper-design/shaders-react** (animated WebGL service cards)
- **lucide-react** icons
- Fonts: **Space Grotesk** (display) + **Inter** (body) via `next/font`

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm start        # serve the production build
```

## Where things live

| What | File |
| --- | --- |
| **All editable copy** (headlines, services, stats, form options) | `lib/site.ts` |
| Design tokens (colors, fonts, textures) | `tailwind.config.ts`, `app/globals.css` |
| Page assembly / section order | `app/page.tsx` |
| Sections | `components/*.tsx` |
| Reusable UI (Button, RotatingText, shader cards) | `components/ui/*.tsx` |
| Lead form handler (stub) | `app/api/lead/route.ts` |

Change copy in **one place** — `lib/site.ts` — and it flows through the whole site.

## The lead form

The form (`components/contact.tsx`) validates client-side, shows a loading state
("Sending..."), then POSTs JSON to `/api/contact`. On success it swaps the form for
a confirmation; on failure it shows an inline error **without clearing the fields**.

The backend (`app/api/contact/route.ts`):

- validates every required field server-side (name, business, phone, valid email,
  business type, ≥1 service)
- runs a **honeypot** check — a hidden `website` field; if a bot fills it, the route
  returns `{ success: true }` silently and sends nothing
- emails **both founders** (athompson@ + tnolan@ftmarketingllc.com) via **Resend**,
  using the branded React Email template in `emails/LeadNotification.tsx`
- sets **reply-to** to the lead's address, so you reply straight from your inbox
- subject: `🔥 New Lead: <Business> — <Type>`
- `console.error`s all failures with ISO timestamps (shows up in Vercel logs)

### Going live (Resend)

1. Create a free account at [resend.com](https://resend.com) (3,000 emails/mo free).
2. Add your domain **ftmarketingllc.com** and add the DNS records Resend gives you
   to your registrar. Wait for verification.
3. Create an API key → paste it into `.env.local` as `RESEND_API_KEY`.
4. Confirm `RESEND_FROM_EMAIL=leads@ftmarketingllc.com` in `.env.local`.
5. Restart `npm run dev` (env vars load at boot) and submit a test lead.

> Until DNS is verified you can send only to your own Resend account email and
> from `onboarding@resend.dev` — handy for a first smoke test.

Preview the email design without sending: `npm run email` → opens at
http://localhost:3001.

### Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Var | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key |
| `RESEND_FROM_EMAIL` | Verified sender, e.g. `leads@ftmarketingllc.com` |

## Brand tokens

| Token | Value |
| --- | --- |
| Background | `#0A0A0A` |
| Surface | `#111111` |
| Border | `#1E1E1E` |
| Accent (electric yellow) | `#E8FF00` |
| Urgent (hot orange-red) | `#FF3D00` |
| Text | `#FFFFFF` / muted `#888888` |

## Accessibility & polish

- Fully responsive, mobile-first
- Sticky nav highlights the active section while scrolling
- Sections fade/slide in on scroll
- `prefers-reduced-motion` respected (animations + shader motion disabled)
- Keyboard focus rings in brand yellow

---

© F&T Marketing LLC — Fayetteville, Arkansas. Built for local. Built to win.
