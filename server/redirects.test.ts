/**
 * Standalone test for redirects middleware. Run with:
 *   tsx server/redirects.test.ts
 *
 * Exits non-zero on any failure, so it can gate a deploy.
 */

import type { Request, Response, NextFunction } from "express";
import { redirectsMiddleware } from "./redirects";

interface Expectation {
  path: string;
  expectedStatus: 301 | 302 | 410 | 200;
  expectedLocation?: string;
}

function runCase({ path, expectedStatus, expectedLocation }: Expectation): string | null {
  let gotStatus = 200;
  let gotLocation: string | undefined;
  let nextCalled = false;

  const req = {
    method: "GET",
    path,
    url: path,
    headers: { host: "www.sarahdigs.com" },
  } as unknown as Request;

  const res = {
    status(code: number) {
      gotStatus = code;
      return this;
    },
    type() {
      return this;
    },
    send() {
      return this;
    },
    redirect(code: number, location: string) {
      gotStatus = code;
      gotLocation = location;
      return this;
    },
  } as unknown as Response;

  const next: NextFunction = () => {
    nextCalled = true;
  };

  redirectsMiddleware(req, res, next);

  if (expectedStatus === 200) {
    if (!nextCalled) return `expected next() for ${path}, got status ${gotStatus}`;
    return null;
  }

  if (gotStatus !== expectedStatus) {
    return `${path}: expected status ${expectedStatus}, got ${gotStatus}`;
  }
  if (expectedLocation !== undefined && gotLocation !== expectedLocation) {
    return `${path}: expected location ${expectedLocation}, got ${gotLocation}`;
  }
  return null;
}

const cases: Expectation[] = [
  // Journal
  { path: "/journal", expectedStatus: 301, expectedLocation: "/" },
  { path: "/journal/foundations", expectedStatus: 301, expectedLocation: "/the-full-dig" },
  { path: "/journal/perspective", expectedStatus: 301, expectedLocation: "/about" },
  { path: "/journal/the-studio", expectedStatus: 301, expectedLocation: "/about" },
  { path: "/journal/tools", expectedStatus: 301, expectedLocation: "/the-full-dig" },
  { path: "/journal/unknown-category", expectedStatus: 301, expectedLocation: "/" },
  { path: "/journal/post/how-to-get-your-business-found-on-ai-search-in-2026", expectedStatus: 301, expectedLocation: "/the-full-dig" },
  { path: "/journal/post/is-your-website-invisible-to-ai-search", expectedStatus: 301, expectedLocation: "/dig-on-demand" },
  { path: "/journal/post/some-random-dead-post", expectedStatus: 301, expectedLocation: "/" },

  // Consultations (sub-pages removed, one unified page)
  { path: "/dig-in-consultations/strategic-deep-dive", expectedStatus: 301, expectedLocation: "/dig-in-consultations" },
  { path: "/dig-in-consultations/ai-workflow-optimization", expectedStatus: 301, expectedLocation: "/dig-in-consultations" },
  { path: "/dig-in-consultations/leadership-advisory", expectedStatus: 301, expectedLocation: "/dig-in-consultations" },
  { path: "/dig-in-consultations/anything-else", expectedStatus: 301, expectedLocation: "/dig-in-consultations" },
  { path: "/dig-in-consultations/quarterly-strategy-review", expectedStatus: 301, expectedLocation: "/dig-in-consultations" },

  // Legacy /services/consultations/* still collapses correctly
  { path: "/services/consultations", expectedStatus: 301, expectedLocation: "/dig-in-consultations" },
  { path: "/services/consultations/strategic-deep-dive", expectedStatus: 301, expectedLocation: "/dig-in-consultations" },

  // Pre-existing redirects still work
  { path: "/services/seo", expectedStatus: 301, expectedLocation: "/the-full-dig" },
  { path: "/services/brand", expectedStatus: 301, expectedLocation: "/the-full-dig" },
  { path: "/services/dig-on-demand", expectedStatus: 301, expectedLocation: "/dig-on-demand" },

  // Pages that still exist must NOT redirect
  { path: "/", expectedStatus: 200 },
  { path: "/the-full-dig", expectedStatus: 200 },
  { path: "/dig-on-demand", expectedStatus: 200 },
  { path: "/dig-in-consultations", expectedStatus: 200 },
  { path: "/projects", expectedStatus: 200 },
  { path: "/about", expectedStatus: 200 },
  { path: "/contact", expectedStatus: 200 },
];

const failures: string[] = [];
for (const c of cases) {
  const failure = runCase(c);
  if (failure) failures.push(failure);
}

if (failures.length > 0) {
  console.error(`✗ ${failures.length} failure(s) out of ${cases.length}:`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log(`✓ all ${cases.length} redirect cases pass`);
