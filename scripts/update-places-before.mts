import postgres from "postgres";

const sql = postgres(process.env.DATABASE_URL!, { ssl: "require", max: 1 });

const newStates = [
  "A previous developer team handed the project over mid-build",
  "No unified design system: font and colour palette unconfirmed",
  "No database or listings infrastructure",
  "No brand voice or content strategy",
  "Site architecture undefined: no pages, templates, or navigation",
  "a brochure site that hadn't been touched in years.",
  "no engagement, no conversion, no reason to come back.",
];

await sql`UPDATE projects SET before_states = ${newStates} WHERE slug = 'places'`;

const after = await sql`SELECT slug, before_states FROM projects WHERE slug = 'places'`;
console.log("AFTER:", JSON.stringify(after, null, 2));

await sql.end();
