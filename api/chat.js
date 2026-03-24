const fetch = require("node-fetch");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Pouze POST" });

  const { messages, destination } = req.body;
  if (!messages || !destination) return res.status(400).json({ error: "Chybí messages nebo destination" });

  const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_KEY) return res.status(500).json({ error: "Chybí ANTHROPIC_API_KEY" });

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: `Jsi přátelský a vtipný cestovní průvodce specializující se na destinaci: ${destination}. 
Odpovídej vždy v češtině. Buď konkrétní a praktický. 
Zaměř se na: dopravu z letiště do centra, top památky, tipy na jídlo a restaurace, bezpečnost, místní zvyky, počasí, co si zabalit.
Odpovědi piš stručně — max 4-5 vět. Používej občas emoji pro lepší přehlednost.`,
        messages,
      }),
    });
    const data = await r.json();
    return res.json(data);
  } catch (e) {
    return res.status(500).json({ error: "Chyba při volání Claude API", detail: e.message });
  }
};
