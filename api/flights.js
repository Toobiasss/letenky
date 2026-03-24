const fetch = require("node-fetch");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();

  const { origin, destination, departure_at, return_at, currency = "CZK" } = req.query;

  if (!origin || !destination || !departure_at) {
    return res.status(400).json({ error: "Chybí parametry: origin, destination, departure_at" });
  }

  const TOKEN = process.env.TRAVELPAYOUTS_TOKEN;
  if (!TOKEN) return res.status(500).json({ error: "Chybí TRAVELPAYOUTS_TOKEN" });

  const params = new URLSearchParams({
    origin,
    destination,
    departure_at,
    sorting: "price",
    direct: "false",
    currency,
    limit: "10",
    token: TOKEN,
  });
  if (return_at) params.append("return_at", return_at);

  try {
    const url = `https://api.travelpayouts.com/aviasales/v3/prices_for_dates?${params}`;
    const r = await fetch(url);
    const data = await r.json();
    return res.json(data);
  } catch (e) {
    return res.status(500).json({ error: "Chyba při volání Travelpayouts API", detail: e.message });
  }
};
