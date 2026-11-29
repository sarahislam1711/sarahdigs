# SarahDigs — Session Handoff

_Last updated: 2026-11-29. If you're the next session, read this first before touching anything._

## Who the user is

**Sarah Islam** (`sarahislam676@gmail.com`). Runs **sarahdigs** — a one-person studio. Tech-fluent, builds her own site, handles her own DB. Preferred communication style (from her user preferences, treat as rules not suggestions):

- Sell the end state
- One idea each
- Pass the stranger test
- Select your reader
- **No em dashes**
- Tone matches slot
- Kill empty hedges
- Angles, not synonyms
- Never invent claims
- Truth beats style
- **Numbers beat adjectives**
- Front load the point
- Sound unmistakably brand
- **No AI lexicon** (no "unpack," "dive deep," "elevate," "unlock," "it's not just X, it's Y," "delve," "seamless," "innovative," "solutions")

She reads the docs you write. Don't produce padding.

## What the project is

- **Site:** sarahdigs.com (not yet live as far as this session could reach from a sandbox — her laptop runs the dev server)
- **Repo:** `sarahislam1711/sarahdigs` on GitHub
- **Working branch:** `claude/optimistic-noether-5qlm8f`
- **Stack:** React 18 + Vite + Wouter + TanStack Query + Tailwind v4 + Framer Motion + shadcn/ui on the client; Node/Express + Drizzle ORM + Neon Postgres on the server; GSAP + Lenis; Resend (being set up) for email; Railway for deploy
- **Dev command:** `npm run dev` (serves on `http://localhost:5001`)
- **Env file:** `env` in repo root (copy to `.env` before running)
- **Design tokens** (in `client/src/index.css`): `--color-bone: #F4F1EA`, `--color-ink: #181612`, `--color-oxblood: #6B1421`, `--color-oxblood-soft: #8C2331`
- **Fonts:** Syne (display) + Inter (body)

## The one positioning sentence (locked)

> **the ai-search website studio for service businesses.**

**But "for service businesses" is NEVER written on the actual site.** It's implied through specific scenarios (dentist, saas founder, lawyer) and proof. The audience hears themselves without us naming them as a segment.

## The hero line (locked — Option A, user approved)

> **websites built to win in google and ai search.**
> new site or existing one. we build it, or we fix the one you have, so chatgpt, perplexity, gemini, claude, and google all pick you.

Lowercase on the headline. Sentence underneath is normal case.

## Voice rules (locked, from `voice.md`)

1. Lowercase by default on headlines, buttons, nav. Body paragraphs stay normal case.
2. Short sentences. Contrast structures do the work. ("good-looking is the baseline, results are the point.")
3. Numbers beat adjectives.
4. The "dig" metaphor earns its keep, or it goes. Once per page max.
5. Kill empty words (full list in `voice.md`).
6. **No templated vertical pages.** H1 can repeat vertical + service; hero sentence must not. Never two vertical pages with the same hero sentence.

## Three service tracks (locked)

| Track | URL (unchanged) | Purpose |
|---|---|---|
| **Build — The Full Dig** | `/the-full-dig` | New site, written and shipped to win in Google and AI from day one |
| **Optimize — Dig on Demand** | `/dig-on-demand` | Keep the design, fix the visibility layer |
| **Consult — Dig In** | `/dig-in-consultations` | 90-day AI visibility sprint. ONE offering now, not three. |

User confirmed: keep the Dig names. They fit the voice.

## What's dead on the site

- Brand Strategy service page
- Product-Led Marketing page
- Founder-Led Growth page
- Standalone SEO service page
- Three Dig In sub-pages (Strategic Deep Dive, AI Workflow Optimization, Leadership Advisory) → all 301 to `/dig-in-consultations`
- The entire **journal** (`/journal`, `/journal/:category`, `/journal/post/:slug` all 301 to the mapped target or `/`)
- JournalTeaser section on Home
- Nav "journal" link on desktop and mobile

## What's shipped (merged to main in PR #3)

- 9 new redirect rules in `server/redirects.ts`
- 410 Gone support added to `RedirectRule` interface
- Standalone redirect test with **26 passing cases** in `server/redirects.test.ts` (run `tsx server/redirects.test.ts`)
- `client/src/pages/journal.tsx`, `journal-category.tsx`, `blog-post.tsx`, `consultation-detail.tsx` deleted
- Route cleanup in `client/src/App.tsx`
- Nav journal link stripped from `client/src/components/layout/navbar.tsx`
- Home `JournalTeaser` removed from `client/src/pages/home.tsx`

## What's in the repo as reference (read these next, in order)

| File | Purpose |
|---|---|
| `handoff.md` | This document |
| `positioning.md` | v2 narrow positioning doc |
| `voice.md` | Five voice rules + no-template rule + examples |
| `verticals.md` | 12 vertical pages with distinct hero angles |
| `content-strategy.md` | Full 12-week content plan with real US keyword data from Ahrefs |
| `copy-drafts.md` | 8 blocks of Home page copy awaiting user's ✅/✏️/❌ marks |
| `journal-removal.md` | Reference for redirect decisions |
| `scripts/export-neon-to-files.ts` | One-shot script to migrate Neon data to files (not run yet) |

## The content strategy (summary, full version in `content-strategy.md`)

Three pillars grounded in real US Ahrefs data:

1. **AI Search Optimization (GEO/AEO)** — 30,000+ US searches/month combined across "ai seo," "answer engine optimization," "generative engine optimization," "chatgpt seo," etc. Lowest competition category we can win.
2. **12 vertical website-design pages** — law firm, dental, medical, real estate, restaurant, contractor, dentist, saas, b2b, ecommerce, small business, agencies. Each gets 1K-2.5K searches/month at difficulty 0-10.
3. **Website + SEO combined service** — `website design and seo services` has 1,500 US vol at difficulty 0. Open territory. Must claim.

**Content calendar:** 24 posts + 12 vertical pages + 2 service-page rewrites over 12 weeks = 38 indexable URLs.

**Wedge for first 4 weeks (recommended, awaiting user confirmation):** law firms + dental + saas.

## Decisions still open (ask user, don't decide alone)

1. Wedge verticals right? Law + dental + saas, or swap one.
2. Three tracks (Build / Optimize / Consult) stay separate, or merge Consult into Optimize?
3. Home copy drafts (8 blocks in `copy-drafts.md`) — awaiting marks.
4. Case study numbers for halajapan, places, resvisa, the 20s edit — user needs to share actual data (traffic, bookings, revenue, AI citations) so case study ledes can lead with a number.
5. Pace: 2 posts/week + 1 vertical page/week (my recommended) sustainable, or dial to 1/week?

## The immediate next task

**Kill Neon end-to-end.** Prereqs and steps:

### Prereqs

1. **User must set up Resend** — She said it's already added and onboarding is running. Confirm `RESEND_API_KEY` is in her `.env` before touching email code. Run: `grep RESEND_API_KEY ~/sarahdigs/.env` on her laptop.
2. **User must run the export script** on her laptop (this sandbox can't reach Neon):
   ```bash
   cd ~/sarahdigs
   tsx scripts/export-neon-to-files.ts
   git add content/ backups/
   git commit -m "data: export Neon to files"
   git push
   ```

### Server rewrite (what you ship once prereqs are done)

- Replace projects API (`/api/projects`) to read from `content/projects/*.mdx`
- Replace page-content API to read from `content/pages.json`
- Rewrite contact form endpoint to send email via Resend to `sarah@sarahdigs.com` (no DB save)
- Rewrite newsletter signup to add to a Resend audience
- Delete `server/db.ts`, `server/storage.ts`, `server/auth.ts`, `drizzle/`, `drizzle.config.ts`
- Delete all `client/src/pages/admin/*` pages
- Delete admin routes from `client/src/App.tsx`
- Remove packages: `@neondatabase/serverless`, `drizzle-orm`, `drizzle-kit`, `connect-pg-simple`, `express-session`, `passport`, `passport-local`, `openid-client` (whatever's in use)
- Rebuild or remove `server/nurture.ts` (daily scheduler). If keeping, point it at Resend sequences.
- Session middleware removal
- User runs `drizzle-kit drop` or deletes the Neon project in their console once everything's confirmed working

### After Neon is dead

1. User marks the 8 Home copy blocks in `copy-drafts.md`
2. You rewrite the Home page in React to the agreed copy
3. Ship the three wedge vertical pages (law firms, dental, saas) at `/web-design/law-firms`, `/web-design/dentists`, `/web-design/saas`
4. Start content calendar week 1

## File-based content architecture (when Neon is dead)

- `content/projects/*.mdx` — case studies
- `content/journal/*.mdx` — blog posts (AI-generated per user request, no admin dashboard)
- `content/pages.json` — page content fallbacks
- `backups/*.csv` — read-only archive of inquiries/subscribers/categories/tags
- No DB. No admin. Git is the CMS. User writes a prompt like "write a post on [topic]," you generate the MDX file + hero image, commit, user reviews on localhost, say ship, you merge.

## Image strategy (approved by user)

- Hero images per post: AI-generated via Higgsfield MCP (when needed)
- List thumbnails and inline graphics: brand-styled SVG (oxblood accent, matches site)
- All images live in `public/journal/` or `public/projects/`
- Never ship a stock photo without a specific reason

## Admin dashboard: dead

User's explicit call: no admin dashboard. All content management happens through git / this chat. Inquiries email to Sarah. Subscribers live in Resend.

## Things to never do

1. Push to `main` without an explicit "push to main" from the user. Branch is `claude/optimistic-noether-5qlm8f`.
2. Create a PR without user asking.
3. Write any visible copy that includes "for service businesses" or any phrase that names the audience as a segment.
4. Use em dashes anywhere, in docs or copy.
5. Add AI lexicon ("delve," "unpack," "dive deep," "elevate," "unlock," "seamless," "innovative," "not just X, but Y," "in today's world," "in the ever-evolving landscape of").
6. Add any service page beyond the three tracks without user asking.
7. Add any "systems" or "databases" service page. Backend is a checklist item under Build, not a service.
8. Make the 12 vertical pages feel templated. Each hero is distinct.
9. Ship case studies with vibe-only ledes. Every case study starts with a number.
10. Change the site's visual identity, color tokens, or font pairing without user asking. The brand is locked.

## Attribution for commits + PRs (from this session's rules)

Commit messages end with:
```
Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01BF7zie5MQzcA5gdGtYEnYC
```

PR descriptions end with:
```
🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01BF7zie5MQzcA5gdGtYEnYC
```

A new session will use its own session URL, not this one.

## Quick glossary (the user asked what Neon is, so define things as you go)

- **Neon** — the hosted PostgreSQL database powering the site right now. Being killed.
- **Drizzle** — the TypeScript ORM that talks to Neon. Dies with Neon.
- **Resend** — the email service (sign-up emails, contact-form forwarding, future newsletter). Sarah says it's set up on the dashboard but `RESEND_API_KEY` is not yet in her `.env`. Confirm first.
- **MDX** — Markdown with JSX. The format we'll use for file-based content so posts and case studies can embed React components (image galleries, callouts).
- **Wouter** — the routing library (lightweight React Router alternative). Routes defined in `client/src/App.tsx`.
- **TanStack Query** — client-side data fetching and caching.
- **Lenis + GSAP** — smooth scrolling and animations.
- **shadcn/ui** — the component library (Radix primitives with custom styling). Components live in `client/src/components/ui/`.

## Git state at handoff

- `main` includes PR #3 (merged as `cd33ada`)
- Branch `claude/optimistic-noether-5qlm8f` is clean, tracked, matches origin
- 7 commits on the branch above `main`'s base, all squash-merged into one commit on main
- No uncommitted local changes on Sarah's laptop (she confirmed)

## One-line status for a new session to post back

> "I've read `handoff.md`. Neon kill is next, blocked on Resend API key confirmation + export script run."
