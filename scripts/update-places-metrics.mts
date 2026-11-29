import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { ssl: "require", max: 1 });

const metrics = [
  { label: "platforms shipped", value: "3" },
  { label: "strategy to live", value: "6 wks" },
  { label: "team-managed cms", value: "100%" },
];

await sql`UPDATE projects SET metrics = ${sql.json(metrics)} WHERE slug = 'places'`;

const after = await sql`SELECT slug, metrics FROM projects WHERE slug = 'places'`;
console.log("AFTER:", JSON.stringify(after, null, 2));

await sql.end();
