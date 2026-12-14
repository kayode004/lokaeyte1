const TABLES = ["businesses", "products", "people", "events", "opportunities"];

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(503).json({ error: "Database is not configured yet." });

  try {
    const entries = await Promise.all(TABLES.map(async (table) => {
      const response = await fetch(`${url}/rest/v1/${table}?select=*&order=created_at.desc`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` }
      });
      if (!response.ok) throw new Error(`Could not read ${table}: ${await response.text()}`);
      return [table, await response.json()];
    }));
    return res.status(200).json(Object.fromEntries(entries));
  } catch (error) {
    console.error("Content API:", error);
    return res.status(500).json({ error: "Unable to load published content." });
  }
};
