import postgres from "postgres";
const sql = postgres(process.env.DATABASE_URL!, { ssl: "require", max: 1 });
const rows = await sql`SELECT slug, metrics FROM projects WHERE slug = 'places'`;
console.log(JSON.stringify(rows, null, 2));
await sql.end();
