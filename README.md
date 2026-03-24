# ✈ Levné letenky — setup návod

## Co budeš potřebovat (vše zdarma)
- Účet na **github.com**
- Účet na **vercel.com**
- Anthropic API klíč z **console.anthropic.com**

---

## Krok 1 — Nahraj kód na GitHub

1. Jdi na **github.com** a přihlaš se
2. Klikni na zelené tlačítko **"New"** (nový repozitář)
3. Název: `letenky-app`, nastav jako **Public**, klikni **"Create repository"**
4. Na další stránce klikni na **"uploading an existing file"**
5. Nahraj všechny soubory z této složky (zachovej strukturu složek)
6. Klikni **"Commit changes"**

---

## Krok 2 — Nasaď na Vercel

1. Jdi na **vercel.com** a přihlaš se přes GitHub
2. Klikni **"Add New Project"**
3. Vyber svůj repozitář `letenky-app`
4. Klikni **"Deploy"** (nic neměň)

---

## Krok 3 — Přidej API klíče (DŮLEŽITÉ!)

Po nasazení:
1. V projektu na Vercel klikni na **"Settings"**
2. Vlevo klikni na **"Environment Variables"**
3. Přidej tyto dvě proměnné:

| Name | Value |
|------|-------|
| `TRAVELPAYOUTS_TOKEN` | `39ebb21ff02e6a34055661857628699d` |
| `ANTHROPIC_API_KEY` | *(tvůj klíč z console.anthropic.com)* |

4. Klikni **"Save"**
5. Jdi na **"Deployments"** a klikni **"Redeploy"**

---

## Krok 4 — Získej Anthropic API klíč

1. Jdi na **console.anthropic.com**
2. Zaregistruj se (zdarma, dostaneš kredit)
3. Klikni na **"API Keys"** → **"Create Key"**
4. Zkopíruj klíč a vlož do Vercel (viz krok 3)

---

## Hotovo! 🎉

Vercel ti dá URL ve tvaru `https://letenky-app-xxx.vercel.app` — to je tvoje aplikace!

---

## Struktura projektu

```
letenky-app/
├── api/
│   ├── flights.js     ← Travelpayouts API endpoint
│   └── chat.js        ← Claude AI chatbot endpoint
├── public/
│   ├── index.html     ← Hlavní stránka
│   ├── css/style.css  ← Styly
│   └── js/
│       ├── iata.js    ← Převod měst na IATA kódy
│       └── app.js     ← Hlavní logika aplikace
├── vercel.json        ← Vercel konfigurace
└── package.json       ← Node.js závislosti
```
