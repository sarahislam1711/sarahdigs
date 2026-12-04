import type { Request, Response, NextFunction } from "express";

/**
 * Redirect rules. Add new entries here.
 *
 *  - `from`: path to match. Can be a literal ("/old-page") or use Express
 *    params ("/old/:slug"). Match is case-insensitive.
 *  - `to`: destination. Can interpolate :params from `from`
 *    (e.g. "/new/:slug"). Omit for status 410.
 *  - `status`: 301 (permanent, default — transfers SEO), 302 (temporary),
 *    or 410 (Gone — tells Google to drop the URL from its index).
 *
 * Order matters — first match wins. Put specific rules before catch-alls.
 */
export interface RedirectRule {
  from: string;
  to?: string;
  status?: 301 | 302 | 410;
}

export const redirects: RedirectRule[] = [
  // ── Flagship service: moved from /services/seo to /the-full-dig ──
  { from: "/services/seo", to: "/the-full-dig" },
  // Retired service pages — all flow into the flagship.
  { from: "/services/product", to: "/the-full-dig" },
  { from: "/services/brand", to: "/the-full-dig" },
  { from: "/services/founder", to: "/the-full-dig" },
  // Retired placeholder project case studies — flow into the work index.
  { from: "/projects/techflow", to: "/projects" },
  { from: "/projects/finsmart", to: "/projects" },
  { from: "/projects/lumina", to: "/projects" },
  // Flattened canonical routes — drop the /services/ prefix.
  { from: "/services/dig-on-demand", to: "/dig-on-demand" },
  { from: "/services/consultations", to: "/dig-in-consultations" },
  // Old consultation sub-slugs collapse to the single consult page.
  { from: "/services/consultations/:slug", to: "/dig-in-consultations" },

  // ── Consultations: three sub-pages retired, one unified sprint page remains.
  { from: "/dig-in-consultations/strategic-deep-dive", to: "/dig-in-consultations" },
  { from: "/dig-in-consultations/ai-workflow-optimization", to: "/dig-in-consultations" },
  { from: "/dig-in-consultations/leadership-advisory", to: "/dig-in-consultations" },
  // Any other slug that ever existed on the consultations page.
  { from: "/dig-in-consultations/:slug", to: "/dig-in-consultations" },

  // ── Removed vertical landing pages → industries section on the-full-dig ──
  { from: "/web-design/law-firms", to: "/the-full-dig" },
  { from: "/web-design/dentists", to: "/the-full-dig" },
  { from: "/web-design/construction", to: "/the-full-dig" },
  { from: "/web-design/:vertical", to: "/the-full-dig" },

  // ── Journal removal (specific first, catch-alls last) ──
  // Published posts map to the service that answers the same question.
  { from: "/journal/post/how-to-get-your-business-found-on-ai-search-in-2026", to: "/the-full-dig" },
  { from: "/journal/post/is-your-website-invisible-to-ai-search", to: "/dig-on-demand" },
  // Any other post slug: send to home (soft catch-all, keeps domain signal).
  { from: "/journal/post/:slug", to: "/" },
  // Known categories map to the nearest service or the about page.
  { from: "/journal/foundations", to: "/the-full-dig" },
  { from: "/journal/perspective", to: "/about" },
  { from: "/journal/the-studio", to: "/about" },
  { from: "/journal/tools", to: "/the-full-dig" },
  // Any other category: home.
  { from: "/journal/:category", to: "/" },
  // Journal index itself.
  { from: "/journal", to: "/" },
];

/**
 * Express middleware. Mounted before static serving so it intercepts
 * matching URLs and issues an HTTP redirect.
 */
// The one canonical host. Everything else (bare domain, Railway subdomain,
// etc.) 301s here so Google consolidates ranking signals to a single origin.
const CANONICAL_HOST = "www.sarahdigs.com";

export function redirectsMiddleware(req: Request, res: Response, next: NextFunction) {
  // Only act on GET/HEAD — never redirect form POSTs or API calls.
  if (req.method !== "GET" && req.method !== "HEAD") return next();
  if (req.path.startsWith("/api")) return next();

  // ── Canonical host: 301 non-www (and any other host) → www ──
  // Skip localhost/dev so local previews aren't redirected.
  const host = (req.headers.host || "").toLowerCase().split(":")[0];
  const isLocal =
    host === "localhost" || host === "127.0.0.1" || host.endsWith(".local");
  const isSarahdigs = host === "sarahdigs.com" || host === CANONICAL_HOST;
  if (!isLocal && isSarahdigs && host !== CANONICAL_HOST) {
    return res.redirect(301, `https://${CANONICAL_HOST}${req.url}`);
  }

  const reqPath = req.path.toLowerCase();

  for (const rule of redirects) {
    const fromParts = rule.from.toLowerCase().split("/").filter(Boolean);
    const reqParts = reqPath.split("/").filter(Boolean);

    if (fromParts.length !== reqParts.length) continue;

    const params: Record<string, string> = {};
    let matches = true;
    for (let i = 0; i < fromParts.length; i++) {
      const f = fromParts[i];
      const r = reqParts[i];
      if (f.startsWith(":")) {
        params[f.slice(1)] = r;
      } else if (f !== r) {
        matches = false;
        break;
      }
    }
    if (!matches) continue;

    const status = rule.status ?? 301;

    // 410 Gone: no redirect target. Tell Google the URL is dead.
    if (status === 410) {
      res.status(410).type("text/plain").send("410 Gone");
      return;
    }

    // Build the destination by substituting :params.
    let to = rule.to ?? "/";
    for (const [key, value] of Object.entries(params)) {
      to = to.replace(`:${key}`, value);
    }

    // Preserve querystring.
    const query = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";

    return res.redirect(status, to + query);
  }

  next();
}
