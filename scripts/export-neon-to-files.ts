/**
 * One-shot export: Neon → files.
 *
 * Run on a machine that can reach Neon (your laptop):
 *   tsx scripts/export-neon-to-files.ts
 *
 * Produces:
 *   content/projects/*.mdx       - one file per project
 *   content/journal/*.mdx        - one file per blog post
 *   content/pages.json           - page_content dump
 *   backups/inquiries.csv        - every submission so far
 *   backups/subscribers.csv      - every signup so far
 *   backups/categories.csv       - journal categories (reference)
 *   backups/tags.csv             - journal tags (reference)
 *
 * After it runs, commit the content/ and backups/ folders and push.
 * The server rewrite comes next.
 */

import pkg from "pg";
import "dotenv/config";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const { Client } = pkg;

function slugFromAny(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function escYaml(v: unknown): string {
  if (v === null || v === undefined) return '""';
  const s = String(v);
  if (!s.includes("\n") && !s.includes('"') && !s.includes(":") && !s.includes("#")) return `"${s}"`;
  // multi-line or special-char: use block literal
  return `|\n  ${s.replace(/\n/g, "\n  ")}`;
}

function toCsvRow(values: unknown[]): string {
  return values
    .map((v) => {
      if (v === null || v === undefined) return "";
      const s = String(v);
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    })
    .join(",");
}

async function main() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error("DATABASE_URL not set. Load .env first, or run from the project root.");
    process.exit(1);
  }

  const client = new Client({ connectionString: dbUrl });
  await client.connect();
  console.log("→ connected to Neon");

  mkdirSync("content/projects", { recursive: true });
  mkdirSync("content/journal", { recursive: true });
  mkdirSync("backups", { recursive: true });

  // ── 1. Projects → content/projects/*.mdx ────────────────────────────
  const projectRes = await client.query(`SELECT * FROM projects ORDER BY display_order, name`);
  console.log(`→ exporting ${projectRes.rows.length} projects`);

  for (const p of projectRes.rows) {
    const slug = p.slug || slugFromAny(p.name);
    const frontmatter = Object.entries({
      name: p.name,
      slug,
      website: p.website,
      industry: p.industry,
      projectType: p.project_type,
      focus: p.focus,
      results: p.results,
      iconName: p.icon_name,
      imageUrl: p.image_url,
      logoUrl: p.logo_url,
      displayOrder: p.display_order,
      isVisible: p.is_visible,
      metaStatus: p.meta_status,
    })
      .map(([k, v]) => `${k}: ${escYaml(v)}`)
      .join("\n");

    const body = p.focus || p.results || "";
    const file = `---\n${frontmatter}\n---\n\n${body}\n`;
    writeFileSync(join("content/projects", `${slug}.mdx`), file, "utf8");
  }

  // ── 2. Blog posts → content/journal/*.mdx ───────────────────────────
  const postRes = await client.query(`SELECT * FROM blog_posts ORDER BY published_at DESC NULLS LAST, slug`);
  console.log(`→ exporting ${postRes.rows.length} blog posts`);

  for (const post of postRes.rows) {
    const frontmatter = Object.entries({
      title: post.title,
      slug: post.slug,
      status: post.status,
      excerpt: post.excerpt,
      publishedAt: post.published_at,
      categoryId: post.category_id,
      metaDescription: post.meta_description,
      metaTitle: post.meta_title,
      coverImage: post.cover_image,
    })
      .map(([k, v]) => `${k}: ${escYaml(v)}`)
      .join("\n");

    const body = post.content || post.excerpt || "";
    const file = `---\n${frontmatter}\n---\n\n${body}\n`;
    writeFileSync(join("content/journal", `${post.slug}.mdx`), file, "utf8");
  }

  // ── 3. page_content → content/pages.json ───────────────────────────
  const pageRes = await client.query(`SELECT page_slug, content FROM page_content ORDER BY page_slug`);
  const pages: Record<string, unknown> = {};
  for (const row of pageRes.rows) {
    pages[row.page_slug] = row.content;
  }
  writeFileSync("content/pages.json", JSON.stringify(pages, null, 2), "utf8");
  console.log(`→ exported ${pageRes.rows.length} page_content rows → content/pages.json`);

  // ── 4. inquiries → backups/inquiries.csv ───────────────────────────
  try {
    const inqRes = await client.query(`SELECT * FROM inquiries ORDER BY created_at DESC`);
    const inqHeaders = inqRes.rows.length > 0 ? Object.keys(inqRes.rows[0]) : [];
    const inqCsv = [
      inqHeaders.join(","),
      ...inqRes.rows.map((r) => toCsvRow(inqHeaders.map((h) => r[h]))),
    ].join("\n");
    writeFileSync("backups/inquiries.csv", inqCsv, "utf8");
    console.log(`→ backed up ${inqRes.rows.length} inquiries → backups/inquiries.csv`);
  } catch { console.log(`→ skipped inquiries (table not found)`); }

  // ── 5. subscribers → backups/subscribers.csv ───────────────────────
  try {
    const subRes = await client.query(`SELECT * FROM subscribers ORDER BY created_at DESC`);
    const subHeaders = subRes.rows.length > 0 ? Object.keys(subRes.rows[0]) : [];
    const subCsv = [
      subHeaders.join(","),
      ...subRes.rows.map((r) => toCsvRow(subHeaders.map((h) => r[h]))),
    ].join("\n");
    writeFileSync("backups/subscribers.csv", subCsv, "utf8");
    console.log(`→ backed up ${subRes.rows.length} subscribers → backups/subscribers.csv`);
  } catch { console.log(`→ skipped subscribers (table not found)`); }

  // ── 6. categories + tags → backup CSVs ─────────────────────────────
  for (const table of ["categories", "tags"]) {
    try {
      const r = await client.query(`SELECT * FROM ${table}`);
      const headers = r.rows.length > 0 ? Object.keys(r.rows[0]) : [];
      const csv = [headers.join(","), ...r.rows.map((row) => toCsvRow(headers.map((h) => row[h])))].join("\n");
      writeFileSync(`backups/${table}.csv`, csv, "utf8");
      console.log(`→ backed up ${r.rows.length} ${table} → backups/${table}.csv`);
    } catch (e) {
      console.warn(`skipped ${table}: ${(e as Error).message}`);
    }
  }

  await client.end();
  console.log("\n✓ export complete");
  console.log("\nNext:");
  console.log("  git add content/ backups/");
  console.log("  git commit -m 'data: export Neon tables to files + backups'");
  console.log("  git push");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
