import postgres from "postgres";
const sql = postgres(process.env.DATABASE_URL!, { ssl: "require", max: 1 });
const rows = await sql`SELECT slug, title, featured_image_url FROM blog_posts ORDER BY created_at DESC LIMIT 20`;
console.log(JSON.stringify(rows, null, 2));
await sql.end();
