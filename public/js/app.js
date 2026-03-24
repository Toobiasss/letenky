const MARKER = "713309";
const MONTHS = ["Led","Úno","Bře","Dub","Kvě","Čvn","Čvc","Srp","Zář","Říj","Lis","Pro"];
const now = new Date();
let selMonths = new Set([0, 1, 2]);
let chatHistory = [];
let currentDest = "";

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

function fmtDate(d) {
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
}

async function search() {
  const origin = document.getElementById("origin").value.trim().toUpperCase() || "PRG";
  const destRaw = document.getElementById("dest").value.trim();
  if (!destRaw) { alert("Zadej destinaci!"); return; }
  const destCode = toIATA(destRaw);
  currentDest = destRaw;
  const dur = parseInt(document.getElementById("dur").value);
  const months = selMonths.size > 0 ? Array.from(selMonths).sort((a,b)=>a-b) : [0,1,2];

  const sec = document.getElementById("resultsSection");
  sec.style.display = "block";
  sec.innerHTML = '<div class="loading-wrap"><div class="spinner"></div>Hledám nejlevnější letenky ' + origin + ' → ' + destCode + '…</div>';
  document.getElementById("chatSection").style.display = "none";

  const flights = [];

  for (const mo of months.slice(0, 5)) {
    const d = new Date(now.getFullYear(), now.getMonth() + mo, 15);
    const depDate = fmtDate(d);
    const retD = new Date(d.getFullYear(), d.getMonth(), 15 + dur);
    const retDate = fmtDate(retD);

    const url = "/api/flights?origin=" + origin +
      "&destination=" + destCode +
      "&departure_at=" + depDate +
      "&return_at=" + retDate +
      "&currency=CZK";

    try {
      const r = await fetch(url);
      const txt = await r.text();
      const j = JSON.parse(txt);
      if (j.data && Array.isArray(j.data) && j.data.length > 0) {
        j.data.forEach(function(f) {
          flights.push(Object.assign({}, f, { depDate: depDate, retDate: retDate }));
        });
      }
    } catch(e) {
      console.error("Chyba:", e);
    }
  }

  flights.sort(function(a,b) { return a.price - b.price; });

  if (flights.length === 0) {
    sec.innerHTML = '<div class="empty-state">😕 Žádné letenky nenalezeny pro <strong>' + origin + ' → ' + destCode + '</strong>.<br><br>Zkus jiný kód letiště nebo destinaci.<br><small>Příklady: Porto → OPO, Řím → FCO, Londýn → LGW</small></div>';
    showChat(destRaw, destCode);
    return;
  }

  const minPrice = flights[0].price;
  let html = '<div class="results-meta">Nalezeno ' + flights.length + ' spojení · ' + origin + ' → ' + destCode + ' · seřazeno od nejlevnějšího</div><div class="flight-list">';

  flights.slice(0, 10).forEach(function(f, i) {
    const isB = i === 0;
    let badgeClass, badgeText;
    if (isB) { badgeClass = "badge-best"; badgeText = "🏆 Nejlevnější"; }
    else if (f.price < minPrice * 1.2) { badgeClass = "badge-good"; badgeText = "✓ Dobrá cena"; }
    else { badgeClass = "badge-ok"; badgeText = "Dražší varianta"; }

    const stops = f.transfers === 0 ? "Přímý let ✈" : f.transfers + " přestup" + (f.transfers > 1 ? "y" : "");
    const depClean = f.depDate.replace(/-/g,"");
    const buyUrl = "https://tp.media/r?marker=" + MARKER + "&trs=233604&p=4114&u=https%3A%2F%2Fwww.aviasales.com%2Fsearch%2F" + origin + depClean + destCode + "1&campaign_id=100";
    const ryanUrl = "https://www.ryanair.com/cs/cs/trip/flights/select?adults=1&teens=0&children=0&infants=0&dateOut=" + f.depDate + "&isConnectedFlight=false&isReturn=false&originIata=" + origin + "&destinationIata=" + destCode;
    const wizzUrl = "https://wizzair.com/#/booking/select-flight/" + origin + "/" + destCode + "/" + f.depDate + "/null/1/0/0/null";

    html += '<div class="flight-card' + (isB ? " best" : "") + '">' +
      '<div class="fc-airline">' + (f.airline || "—") + '</div>' +
      '<div class="fc-main">' +
        '<div class="fc-route">' + origin + ' → ' + destCode + '</div>' +
        '<div class="fc-meta">' + f.depDate + ' · ' + stops + '</div>' +
      '</div>' +
      '<span class="fc-badge ' + badgeClass + '">' + badgeText + '</span>' +
      '<div class="fc-price">' +
        '<div class="fc-amount">' + Math.round(f.price).toLocaleString("cs-CZ") + ' Kč</div>' +
        '<div class="fc-amount-sub">zpáteční / os.</div>' +
        '<button class="btn-buy" onclick="window.open(\'' + buyUrl + '\',\'_blank\')">Koupit →</button>' +
        '<div class="alt-links">' +
          '<a class="alt-link" href="' + ryanUrl + '" target="_blank">Ryanair</a>' +
          '<a class="alt-link" href="' + wizzUrl + '" target="_blank">Wizz Air</a>' +
        '</div>' +
      '</div>' +
    '</div>';
  });

  html += '</div>';
  sec.innerHTML = html;
  showChat(destRaw, destCode);
}

function showChat(destRaw, destCode) {
  const sec = document.getElementById("chatSection");
  sec.style.display = "block";
  document.getElementById("chatSubtitle").textContent = "Průvodce pro: " + destRaw + " (" + destCode + ")";
  chatHistory = [];
  document.getElementById("chatMessages").innerHTML = "";
  addBot("Ahoj! 👋 Jsem tvůj průvodce pro <strong>" + destRaw + "</strong>. Zeptej se mě na cokoliv — doprava z letiště, památky, jídlo, tipy nebo na co si dát pozor.");

  const qs = ["Jak se dostat z letiště do centra?","Nejlepší památky a co vidět","Tipy na jídlo a restaurace","Na co si dát pozor?","Jaké je tam počasí?"];
  document.getElementById("quickQuestions").innerHTML = qs.map(function(q) {
    return '<button class="qbtn" onclick="sendQ(\'' + q.replace(/'/g,"\\'") + '\')">' + q + '</button>';
  }).join("");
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
    const txt = await r.text();
    const data = JSON.parse(txt);
    thinking.remove();

    let reply = "Omlouvám se, nepodařilo se získat odpověď.";
    if (data.candidates && data.candidates[0]) {
      reply = data.candidates[0].content.parts[0].text;
    } else if (data.content && data.content[0]) {
      reply = data.content[0].text;
    } else if (data.reply) {
      reply = data.reply;
    } else if (data.error) {
      reply = "Chyba: " + data.error;
    }

    chatHistory.push({ role: "assistant", content: reply });
    addBot(reply);
  } catch(e) {
    thinking.remove();
    addBot("❌ Chyba: " + e.message);
  }
}

renderChips();
