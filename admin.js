const ALLOWED = new Set(["businesses", "products", "people", "events", "opportunities"]);

function adminAuthorized(req) {
  const expected = process.env.ADMIN_API_KEY;
  const supplied = req.headers["x-admin-key"];
  return Boolean(expected && supplied && supplied === expected);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!adminAuthorized(req)) return res.status(401).json({ error: "Unauthorized. Check your admin API key." });
  if (!["GET", "POST", "PATCH", "DELETE"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST, PATCH, DELETE");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const table = req.query.table;
  if (!ALLOWED.has(table)) return res.status(400).json({ error: "Invalid content type." });

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(503).json({ error: "Database is not configured." });

  const base = `${url}/rest/v1/${table}`;
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    Prefer: "return=representation"
  };

  try {
    if (req.method === "GET") {
      const r = await fetch(`${base}?select=*&order=created_at.desc`, { headers });
      const body = await r.json();
      return res.status(r.status).json(body);
    }

    if (req.method === "POST") {
      const payload = req.body;
      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return res.status(400).json({ error: "Send one JSON object." });
      }
      delete payload.id;
      const r = await fetch(base, { method: "POST", headers, body: JSON.stringify(payload) });
      const body = await r.json();
      return res.status(r.status).json(body);
    }

    const id = req.query.id || req.body?.id;
    if (!id) return res.status(400).json({ error: "A record id is required." });
    if (req.method === "PATCH") {
      const payload = { ...(req.body || {}) };
      delete payload.id;
      const r = await fetch(`${base}?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH", headers, body: JSON.stringify(payload)
      });
      const body = await r.json();
      return res.status(r.status).json(body);
    }

    const r = await fetch(`${base}?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers });
    const body = await r.text();
    return res.status(r.status).json(body ? JSON.parse(body) : { success: true });
  } catch (error) {
    console.error("Admin API:", error);
    return res.status(500).json({ error: "The admin operation failed." });
  }
};
