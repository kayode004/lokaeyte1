module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const { name, email, message, submission_type } = req.body || {};
  if (!name || !email || !message) return res.status(400).json({ error: "Name, email and message are required." });
  if (String(name).length > 120 || String(email).length > 254 || String(message).length > 5000) {
    return res.status(400).json({ error: "One or more fields are too long." });
  }
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return res.status(503).json({ error: "Submission service is not configured." });
  try {
    const response = await fetch(`${url}/rest/v1/submissions`, {
      method: "POST",
      headers: {
        apikey: key, Authorization: `Bearer ${key}`,
        "Content-Type": "application/json", Prefer: "return=minimal"
      },
      body: JSON.stringify({
        name: String(name).trim(), email: String(email).trim(),
        message: String(message).trim(),
        submission_type: String(submission_type || "general").slice(0, 40)
      })
    });
    if (!response.ok) {
      console.error("Submission insert failed:", await response.text());
      return res.status(500).json({ error: "Could not save your submission." });
    }
    return res.status(201).json({ success: true, message: "Your submission has been received." });
  } catch (error) {
    console.error("Submission API:", error);
    return res.status(500).json({ error: "Could not save your submission." });
  }
};
