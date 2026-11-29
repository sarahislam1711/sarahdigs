import postgres from "postgres";
import { existsSync } from "node:fs";
import { join } from "node:path";

const sql = postgres(process.env.DATABASE_URL!, { ssl: "require", max: 1 });
const PUBLIC = join(process.cwd(), "public");

const rows = await sql<{ slug: string; title: string; featured_image_url: string | null; content: string | null }[]>`
  SELECT slug, title, featured_image_url, content FROM blog_posts ORDER BY created_at DESC
`;

const broken: { slug: string; where: string; url: string }[] = [];

for (const r of rows) {
  const urls = new Set<string>();
  if (r.featured_image_url) urls.add(r.featured_image_url);
  if (r.content) {
    const re = /\/uploads\/[A-Za-z0-9._-]+/g;
    for (const m of r.content.matchAll(re)) urls.add(m[0]);
  }
  for (const u of urls) {
    if (!u.startsWith("/uploads/")) continue;
    if (!existsSync(join(PUBLIC, u))) {
      broken.push({
        slug: r.slug,
        where: u === r.featured_image_url ? "featured" : "inline",
        url: u,
      });
    }
  }
}

console.log(JSON.stringify(broken, null, 2));
console.log(`\nTotal broken refs: ${broken.length}`);
await sql.end();
