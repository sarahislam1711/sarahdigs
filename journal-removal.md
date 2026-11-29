# Journal Removal + Redirect Plan

_Last updated: 2026-11-29_

Goal: remove the journal cleanly, with zero broken links, zero 404s for anything Google already knows, and the right SEO signal to each old URL.

## Three kinds of URLs to handle

| URL shape | Count | Fate |
|---|---|---|
| `/journal` (the index) | 1 | 301 → `/` (home) |
| `/journal/:category` | N (depends on categories) | 301 → nearest service page, or `/` fallback |
| `/journal/post/:slug` | M (depends on published posts) | 301 → mapped target, or 410 Gone if post is truly dead |

**Why not just 301 everything to `/`?** Google treats a bulk redirect to home as a soft 404 and drops any SEO equity. We lose the backlinks the journal has earned. One-to-one page mapping preserves ranking value.

## Step 1 — Export the current journal inventory

On your laptop, in the `sarahdigs` folder:

```bash
node --input-type=module -e "import pkg from 'pg'; import 'dotenv/config'; const { Client } = pkg; const c = new Client({ connectionString: process.env.DATABASE_URL }); await c.connect(); const p = await c.query(\"SELECT slug, title, status, published_at FROM blog_posts ORDER BY status, slug\"); const cat = await c.query('SELECT slug, name FROM categories ORDER BY slug'); console.log('POSTS'); p.rows.forEach(r => console.log(r.status + ' | ' + r.slug + ' | ' + r.title)); console.log('\nCATEGORIES'); cat.rows.forEach(r => console.log(r.slug + ' | ' + r.name)); await c.end();" > journal-inventory.txt
```

Then paste `journal-inventory.txt` contents to me, or commit it to the branch. Once I have it, I map each row.

## Step 2 — Rank what matters before mapping

Not every post deserves a careful redirect. Classify by inbound traffic + backlinks:

| Class | Rule | Destination |
|---|---|---|
| **Keep** | Has backlinks or organic traffic | 301 to the most relevant service page |
| **Merge** | Topic overlaps a service | 301 to that service |
| **Kill** | No links, no traffic, no value | 410 Gone (tells Google to drop the URL) |

Use Ahrefs `site-explorer-pages-by-backlinks` on `sarahdigs.com` once the site is live and connected to that project. For now, you decide by content.

## Step 3 — Redirect rules to add

Added to `server/redirects.ts`. Order matters: more specific routes first.

### Route-level (deterministic, safe to ship first)

```ts
// --- Journal removal ---
// Specific category mappings (higher priority than catch-all)
{ from: "/journal/category/seo", to: "/the-full-dig" },
{ from: "/journal/category/brand", to: "/services/brand" },
{ from: "/journal/category/ai-search", to: "/the-full-dig" },
{ from: "/journal/category/founder", to: "/dig-in-consultations" },
// Catch any other category → home
{ from: "/journal/:category", to: "/" },
// Journal index
{ from: "/journal", to: "/" },
```

### Post-level (filled in from Step 1 inventory)

```ts
// Mapped posts (preserves backlinks and ranking)
{ from: "/journal/post/how-chatgpt-finds-your-site", to: "/the-full-dig" },
{ from: "/journal/post/schema-markup-for-ai-search", to: "/the-full-dig" },
// ... one line per post we care about

// Everything else → 410 Gone
// (requires a small middleware extension since current redirects
//  only support 301/302. See step 4.)
```

Category slugs above are placeholders. The real ones come from your inventory.

## Step 4 — Add 410 Gone support

The current `redirects.ts` only does 301/302. For "this URL is permanently dead, drop it from your index," Google wants HTTP 410.

Add this to the `RedirectRule` interface:

```ts
export interface RedirectRule {
  from: string;
  to?: string;              // optional now
  status?: 301 | 302 | 410; // 410 added
}
```

And in the middleware, if `status === 410`, respond with 410 Gone instead of redirecting.

## Step 5 — What to delete after redirects ship

Only after the redirects are live and tested:

- `client/src/pages/journal.tsx`
- `client/src/pages/journal-category.tsx`
- `client/src/pages/blog-post.tsx`
- Journal routes in `client/src/App.tsx` (lines 20-22 and 70-72)
- Admin pages for journal management: `admin/posts`, `admin/categories`, `admin/tags`
- Server routes for blog APIs
- Nav links to `/journal` in the header and footer
- Sitemap entries for journal URLs

Don't delete yet:
- The database tables (`blog_posts`, `categories`, `tags`) — keep the data for 90 days in case we want to restore anything.
- The nurture/newsletter flow (you have an active email list)

## Step 6 — Google Search Console actions

After deploy:

1. Submit a fresh sitemap at `/sitemap.xml` (no journal URLs in it)
2. In Search Console → **Removals**, submit the `/journal/` directory for temporary removal (6 months, gives Google time to see the redirects)
3. Watch **Coverage** for 30 days — expect a short spike in "Redirect" status that settles as Google re-crawls

## Step 7 — Tests to run

Add to `server/redirects.test.ts` (new file) before merging:

```ts
// Each case: request path → expected status and location
[
  { path: "/journal", status: 301, location: "/" },
  { path: "/journal/category/seo", status: 301, location: "/the-full-dig" },
  { path: "/journal/post/how-chatgpt-finds-your-site", status: 301, location: "/the-full-dig" },
  { path: "/journal/post/nonexistent-dead-post", status: 410 },
]
```

## Ship order (one PR per step so you can review)

1. **PR 1:** add 410 support to `redirects.ts` + tests. No behavior change yet.
2. **PR 2:** add journal route redirects (category + index). Journal post pages still work.
3. **PR 3:** add per-post redirects from inventory + mark dead posts 410.
4. **PR 4:** delete journal React pages and admin pages, strip nav links, update sitemap.
5. **PR 5:** (90 days later) drop the DB tables.

## What I need from you to move forward

1. Run the inventory export command above and share the output
2. Decide: do we keep the admin UI for case studies (projects), or kill the whole admin and manage projects differently?
3. Confirm the category → service mappings above, or adjust
