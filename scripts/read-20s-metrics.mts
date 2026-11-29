import postgres from "postgres";
const sql = postgres(process.env.DATABASE_URL!, { ssl: "require", max: 1 });
const rows = await sql`SELECT slug, metrics, before_states FROM projects WHERE slug = 'the-20s-edit'`;
console.log(JSON.stringify(rows, null, 2));
await sql.end();
