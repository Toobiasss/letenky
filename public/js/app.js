const MARKER = "713309";
const MONTHS = ["Led","Úno","Bře","Dub","Kvě","Čvn","Čvc","Srp","Zář","Říj","Lis","Pro"];
const now = new Date();
let selMonths = new Set([0, 1, 2]);
let chatHistory = [];
let currentDest = "";

// --- Month chips ---
function renderChips() {
  const wrap = document.getElementById("monthChips");
  wrap.innerHTML = "";
  for (let i = 0; i < 12; i++) {
    const mi = (now.getMonth() + i) % 12;
    const yr = now.getFullYear() + Math.floor((now.getMonth() + i) / 12);
    const el = document.createElement("div");
    el.className = "chip" + (selMonths.has(i) ? " on" : "");
    el.textContent = MONTHS[mi] + " " + String(yr).slice(2);
    el.onclick = () => {
      selMonths.has(i) ? selMonths.delete(i) : selMonths.add(i);
      renderChips();
    };
    wrap.appendChild(el);
  }
}

function swapAirports() {
  const o = document.getElementById("origin");
  const d = document.getElementById("dest");
  [o.value, d.value] = [d.value, o.value];
}

// --- Search ---
async function search() {
  const origin = document.getElementById("origin").value.trim().toUpperCase() || "PRG";
  const destRaw = document.getElementById("dest").value.trim();
  if (!destRaw) { alert("Zadej destinaci!"); return; }
  const destCode = toIATA(destRaw);
  currentDest = destRaw;
  const dur = parseInt(document.getElementById("dur").value);
  const months = selMonths.size > 0 ? Array.from(selMonths).sort((a, b) => a - b) : [0, 1, 2];

  const sec = document.getElementById("resultsSection");
  sec.style.display = "block";
  sec.innerHTML = `<div class="loading-wrap"><div class="spinner"></div>Hledám nejlevnější letenky ${origin} → ${destCode}…</div>`;
  document.getElementById("chatSection").style.display = "none";

  const flights = [];

  for (const mo of months.slice(0, 5)) {
    const d = new Date(now.getFullYear(), now.getMonth() + mo, 15);
    const depDate = fmtDate(d);
    const retD = new Date(d);
    retD.setDate(retD.getDate() + dur);
    const retDate = fmtDate(retD);

    const params = new URLSearchParams({ origin, destination: destCode, departure_at: depDate, return_at: retDate, currency: "CZK" });
    try {
      const r = await fetch(`/api/flights?${params}`);
      if (!r.ok) continue;
      const j = await r.json();
      if (j.data && j.data.length) {
        j.data.forEach(f => flights.push({ ...f, depDate, retDate }));
      }
    } catch (e) { console.error(e); }
  }

  flights.sort((a, b) => a.price - b.price);

  if (flights.length === 0) {
    sec.innerHTML = `<div class="empty-state">
      😕 Žádné letenky nenalezeny pro <strong>${origin} → ${destCode}</strong>.<br><br>
      Zkus jiný kód letiště nebo destinaci.<br>
      <small>Příklady: Porto → OPO, Řím → FCO, Londýn → LGW</small><br><br>
      <a href="https://www.aviasales.com/search/${origin}${fmtDate(new Date()).replace(/-/g,"")}${destCode}1?marker=${MARKER}" 
         target="_blank" style="display:inline-block;margin-top:10px;padding:8px 18px;background:#1a6cf0;color:white;border-radius:8px;text-decoration:none;font-size:13px;">
        Hledat ručně na Aviasales →
      </a>
    </div>`;
    showChat(destRaw, destCode);
    return;
  }

  const minPrice = flights[0].price;
  let html = `<div class="results-meta">Nalezeno ${flights.length} spojení · ${origin} → ${destCode} · seřazeno od nejlevnějšího</div><div class="flight-list">`;

  flights.slice(0, 10).forEach((f, i) => {
    const isB = i === 0;
    const badge = isB ? ["badge-best", "🏆 Nejlevnější"] :
      f.price < minPrice * 1.2 ? ["badge-good", "✓ Dobrá cena"] : ["badge-ok", "Dražší varianta"];
    const stops = f.transfers === 0 ? "Přímý let ✈" : `${f.transfers} přestup${f.transfers > 1 ? "y" : ""}`;
    const buyUrl = `https://tp.media/r?marker=${MARKER}&trs=233604&p=4114&u=https%3A%2F%2Fwww.aviasales.com%2Fsearch%2F${origin}${f.depDate.replace(/-/g,"")}${destCode}1&campaign_id=100`;
    const ryanUrl = `https://www.ryanair.com/cs/cs/trip/flights/select?adults=1&teens=0&children=0&infants=0&dateOut=${f.depDate}&isConnectedFlight=false&isReturn=false&originIata=${origin}&destinationIata=${destCode}`;
    const wizzUrl = `https://wizzair.com/#/booking/select-flight/${origin}/${destCode}/${f.depDate}/null/1/0/0/null`;

    html += `<div class="flight-card${isB ? " best" : ""}">
      <div class="fc-airline">${f.airline || "—"}</div>
      <div class="fc-main">
        <div class="fc-route">${origin} → ${destCode}</div>
        <div class="fc-meta">${f.depDate} · ${stops}</div>
      </div>
      <span class="fc-badge ${badge[0]}">${badge[1]}</span>
      <div class="fc-price">
        <div class="fc-amount">${Math.round(f.price).toLocaleString("cs-CZ")} Kč</div>
        <div class="fc-amount-sub">zpáteční / os.</div>
        <button class="btn-buy" onclick="window.open('${buyUrl}','_blank')">Koupit →</button>
        <div class="alt-links">
          <a class="alt-link" href="${ryanUrl}" target="_blank">Ryanair</a>
          <a class="alt-link" href="${wizzUrl}" target="_blank">Wizz Air</a>
        </div>
      </div>
    </div>`;
  });
  html += "</div>";
  sec.innerHTML = html;
  showChat(destRaw, destCode);
}

function fmtDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

// --- Chat ---
function showChat(destRaw, destCode) {
  const sec = document.getElementById("chatSection");
  sec.style.display = "block";
  document.getElementById("chatSubtitle").textContent = `Průvodce pro: ${destRaw} (${destCode})`;
  chatHistory = [];
  document.getElementById("chatMessages").innerHTML = "";
  addBot(`Ahoj! 👋 Jsem tvůj průvodce pro <strong>${destRaw}</strong>. Zeptej se mě na cokoliv — doprava z letiště, památky, jídlo, tipy nebo na co si dát pozor.`);

  const qs = [
    "Jak se dostat z letiště do centra?",
    "Nejlepší památky a co vidět",
    "Tipy na jídlo a restaurace",
    "Na co si dát pozor?",
    "Jaké je tam počasí?"
  ];
  document.getElementById("quickQuestions").innerHTML = qs.map(q =>
    `<button class="qbtn" onclick="sendQ('${q}')">${q}</button>`
  ).join("");
}

function addBot(html) {
  const el = document.createElement("div");
  el.className = "msg bot";
  el.innerHTML = html;
  const msgs = document.getElementById("chatMessages");
  msgs.appendChild(el);
  msgs.scrollTop = msgs.scrollHeight;
}
function addUser(text) {
  const el = document.createElement("div");
  el.className = "msg user";
  el.textContent = text;
  const msgs = document.getElementById("chatMessages");
  msgs.appendChild(el);
  msgs.scrollTop = msgs.scrollHeight;
}
function sendQ(q) {
  document.getElementById("chatInput").value = q;
  sendChat();
}

async function sendChat() {
  const inp = document.getElementById("chatInput");
  const text = inp.value.trim();
  if (!text) return;
  inp.value = "";
  addUser(text);
  chatHistory.push({ role: "user", content: text });

  const thinking = document.createElement("div");
  thinking.className = "msg bot";
  thinking.innerHTML = '<span style="color:#9099ad">Píšu…</span>';
  const msgs = document.getElementById("chatMessages");
  msgs.appendChild(thinking);
  msgs.scrollTop = msgs.scrollHeight;

  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: chatHistory, destination: currentDest })
    });
    const data = await r.json();
    thinking.remove();
    const reply = data.content?.[0]?.text || "Omlouvám se, nepodařilo se získat odpověď.";
    chatHistory.push({ role: "assistant", content: reply });
    addBot(reply);
  } catch (e) {
    thinking.remove();
    addBot("❌ Chyba při připojení k serveru.");
  }
}

// Init
renderChips();
