const http = require("http");
const os = require("os");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0";
const LOGIN_PIN = "1001";
const ADMIN_PIN = "1001";

const state = {
  profile: {
    fullName: "Vasim Məmmədov Zirəddin",
    phone: "+994 70 628 05 55",
    rawPhone: "0706280555",
  },
  balance: 5657.8,
  transactions: [
    { id: 1, dateGroup: "13 dekabr", type: "kb", title: "Kapital Bank Bankomatı", sub: "Nağdlaşdırma", amount: -36.0 },
    { id: 2, dateGroup: "13 dekabr", type: "visa", title: "4098 58** **** 2636", sub: "Balans artımı", amount: 37.0 },
  ],
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getCookie(req, name) {
  const raw = req.headers.cookie || "";
  const parts = raw.split(";").map((s) => s.trim());
  for (const part of parts) {
    if (part.startsWith(name + "=")) {
      return decodeURIComponent(part.slice(name.length + 1));
    }
  }
  return "";
}

function renderLoginHtml() {
  return `<!doctype html>
<html lang="az">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
  <title>m10 — Giriş</title>
  <style>
    :root{--bg:#0b0c10;--card:#14171f;--line:#262b38;--pink:#ff1e56;--pink2:#c9186b;--muted:#9aa3b2}
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:radial-gradient(circle at top,#281024 0%,var(--bg) 60%);color:#fff}
    .phone{width:100%;max-width:390px;background:var(--card);border:1px solid var(--line);border-radius:32px;padding:28px 22px;box-shadow:0 24px 70px rgba(0,0,0,.55)}
    .brand{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
    .logo{background:linear-gradient(135deg,var(--pink),var(--pink2));padding:8px 14px;border-radius:999px;font-weight:900;font-size:18px;letter-spacing:.5px}
    .tag{font-size:12px;color:var(--muted)}
    .name{font-size:21px;font-weight:800;margin:0}
    .phone-num{color:var(--muted);font-size:14px;margin:6px 0 22px}
    .dots{display:flex;gap:12px;justify-content:center;margin-bottom:14px}
    .dot{width:14px;height:14px;border-radius:50%;border:2px solid #454d61;transition:.15s}
    .dot.on{background:var(--pink);border-color:var(--pink)}
    input{width:100%;padding:14px;border-radius:16px;border:1px solid var(--line);background:#0d1016;color:#fff;font-size:22px;letter-spacing:10px;text-align:center}
    .btn{width:100%;margin-top:14px;padding:15px;border:0;border-radius:18px;background:linear-gradient(135deg,var(--pink),var(--pink2));color:#fff;font-size:16px;font-weight:800;cursor:pointer}
    .err{min-height:20px;margin-top:12px;text-align:center;color:#ff6b8b;font-size:13px}
  </style>
</head>
<body>
  <div class="phone">
    <div class="brand">
      <div class="logo">m10</div>
      <div class="tag">Təhlükəsiz giriş</div>
    </div>
    <h1 class="name">${escapeHtml(state.profile.fullName)}</h1>
    <div class="phone-num">${escapeHtml(state.profile.phone)}</div>
    <div class="dots" id="dots">
      <span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="dot"></span>
    </div>
    <input id="pin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••" />
    <button class="btn" id="loginBtn" type="button">Daxil ol</button>
    <div class="err" id="err"></div>
  </div>
  <script>
    const pin = document.getElementById("pin");
    const err = document.getElementById("err");
    const dots = [...document.querySelectorAll(".dot")];
    function syncDots(){ dots.forEach((d,i)=>d.classList.toggle("on", i < pin.value.length)); }
    pin.addEventListener("input", syncDots);
    async function submitPin(){
      err.textContent = "";
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pin.value.trim() }),
      });
      const data = await res.json();
      if (data.ok) location.href = "/app";
      else { err.textContent = data.error || "PIN səhvdir"; pin.value = ""; syncDots(); }
    }
    document.getElementById("loginBtn").addEventListener("click", submitPin);
    pin.addEventListener("keydown", (e) => { if (e.key === "Enter") submitPin(); });
  </script>
</body>
</html>`;
}

function renderAppHtml() {
  return `<!doctype html>
<html lang="az">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
  <title>m10</title>
  <style>
    :root{--bg:#0b0c10;--panel:#151821;--panel2:#1c202c;--line:#292f3f;--pink:#ff1e56;--pink2:#c9186b;--muted:#9aa3b2;--green:#2ecc71}
    *{box-sizing:border-box}
    body{margin:0;background:var(--bg);color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding-bottom:92px}
    .app{max-width:430px;margin:0 auto;padding:16px}
    .topbar{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
    .user-name{font-size:17px;font-weight:800}
    .user-phone{font-size:12px;color:var(--muted)}
    .logout{color:#ff6b8b;text-decoration:none;font-size:13px;font-weight:700;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}
    .wallet{background:linear-gradient(135deg,#ff1e56 0%,#d91656 52%,#7b1fa2 100%);border-radius:26px;padding:22px;box-shadow:0 16px 40px rgba(255,30,86,.25)}
    .wallet-top{display:flex;justify-content:space-between;align-items:center;font-size:13px;opacity:.92}
    .wallet-logo{font-weight:900;font-size:18px;background:rgba(0,0,0,.22);padding:4px 10px;border-radius:999px}
    .balance{font-size:36px;font-weight:900;margin:10px 0 16px;letter-spacing:-.5px}
    .actions{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
    .act{background:rgba(255,255,255,.16);backdrop-filter:blur(8px);border:0;border-radius:16px;padding:11px 8px;color:#fff;font-weight:700;font-size:12px;cursor:pointer}
    .cards-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0}
    .mini-card{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:14px}
    .mini-card .k{font-size:11px;color:var(--muted)}
    .mini-card .v{font-size:14px;font-weight:800;margin-top:4px}
    .card-box{background:var(--panel);border:1px solid var(--line);border-radius:22px;padding:16px;margin-bottom:14px}
    .card-box h3{margin:0 0 10px;font-size:15px}
    .live-pill{display:inline-flex;align-items:center;gap:6px;font-size:11px;color:var(--green);margin-bottom:10px}
    .dot-live{width:7px;height:7px;border-radius:50%;background:var(--green)}
    .tx-date{font-size:12px;color:var(--muted);font-weight:700;margin:10px 0 6px}
    .tx-row{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #202533}
    .tx-row:last-child{border-bottom:0}
    .tx-ico{width:40px;height:40px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;background:var(--panel2);border:1px solid var(--line);flex-shrink:0}
    .tx-ico.kb{color:#69b7ff}
    .tx-ico.visa{color:#ffd166}
    .tx-meta{flex:1;min-width:0}
    .tx-title{font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .tx-sub{font-size:12px;color:var(--muted);margin-top:2px}
    .tx-amt{font-size:14px;font-weight:800;white-space:nowrap}
    .tx-amt.pos{color:var(--green)}
    .nav{position:fixed;left:0;right:0;bottom:0;background:rgba(15,18,26,.95);backdrop-filter:blur(12px);border-top:1px solid var(--line)}
    .nav-in{max-width:430px;margin:0 auto;display:grid;grid-template-columns:repeat(2,1fr);padding:10px 12px}
    .nav-btn{background:none;border:0;color:var(--muted);font-size:13px;font-weight:700;cursor:pointer;padding:6px}
    .nav-btn.active{color:#fff}
  </style>
</head>
<body>
  <div class="app">
    <div class="topbar">
      <div>
        <div class="user-name" id="fullName">${escapeHtml(state.profile.fullName)}</div>
        <div class="user-phone" id="phone">${escapeHtml(state.profile.phone)}</div>
      </div>
      <a class="logout" href="/">Çıxış</a>
    </div>

    <div class="wallet">
      <div class="wallet-top">
        <span>Ümumi balans</span>
        <span class="wallet-logo">m10</span>
      </div>
      <div class="balance" id="balText">${Number(state.balance).toFixed(2)} ₼</div>
      <div class="actions">
        <button class="act" type="button" onclick="focusTx()">Artır</button>
        <button class="act" type="button" onclick="focusTx()">Köçür</button>
        <button class="act" type="button" onclick="focusTx()">Ödəniş</button>
      </div>
    </div>

    <div class="cards-row">
      <div class="mini-card">
        <div class="k">Mobil nömrə</div>
        <div class="v">${escapeHtml(state.profile.rawPhone)}</div>
      </div>
      <div class="mini-card">
        <div class="k">Status</div>
        <div class="v">Aktiv · AZN</div>
      </div>
    </div>

    <div class="card-box" id="txBox">
      <div class="live-pill"><span class="dot-live"></span>Canlı sinxron aktivdir</div>
      <h3>Əməliyyat tarixçəsi</h3>
      <div id="txSections"></div>
    </div>
  </div>

  <nav class="nav">
    <div class="nav-in">
      <button class="nav-btn active" type="button" onclick="scrollToTop()">Əsas</button>
      <button class="nav-btn" type="button" onclick="focusTx()">Tarixçə</button>
    </div>
  </nav>

  <script>
    function esc(v){ return String(v ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
    function renderTx(list){
      const box = document.getElementById("txSections");
      if (!list || !list.length) { box.innerHTML = '<div class="user-phone">Əməliyyat yoxdur</div>'; return; }
      const map = new Map();
      for (const tx of list) {
        const k = tx.dateGroup || "Digər";
        if (!map.has(k)) map.set(k, []);
        map.get(k).push(tx);
      }
      let html = "";
      for (const [group, items] of map.entries()) {
        html += '<div class="tx-date">' + esc(group) + '</div>';
        for (const t of items) {
          const isPos = Number(t.amount) >= 0;
          const type = t.type === "kb" ? "kb" : t.type === "visa" ? "visa" : "m10";
          const badge = type === "kb" ? "KB" : type === "visa" ? "VISA" : "M10";
          const sign = isPos ? "+" : "";
          html += '<div class="tx-row">' +
            '<div class="tx-ico ' + type + '">' + badge + '</div>' +
            '<div class="tx-meta"><div class="tx-title">' + esc(t.title) + '</div><div class="tx-sub">' + esc(t.sub) + '</div></div>' +
            '<div class="tx-amt ' + (isPos ? "pos" : "") + '">' + sign + Number(t.amount).toFixed(2) + ' ₼</div>' +
          '</div>';
        }
      }
      box.innerHTML = html;
    }
    async function syncState(){
      try {
        const res = await fetch("/api/state", { cache: "no-store" });
        const data = await res.json();
        if (!data.ok) return;
        document.getElementById("balText").textContent = Number(data.state.balance).toFixed(2) + " ₼";
        renderTx(data.state.transactions);
      } catch {}
    }
    function scrollToTop(){ window.scrollTo({top:0,behavior:"smooth"}); }
    function focusTx(){ document.getElementById("txBox").scrollIntoView({behavior:"smooth"}); }
    syncState();
    setInterval(syncState, 3000);
  </script>
</body>
</html>`;
}

function renderAdminHtml(authorized) {
  if (!authorized) {
    return `<!doctype html>
<html lang="az">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Admin Giriş</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:#0b0c10;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
    .box{width:100%;max-width:360px;background:#151821;border:1px solid #292f3f;border-radius:24px;padding:24px}
    h2{margin:0 0 8px}
    p{margin:0 0 16px;color:#9aa3b2;font-size:13px}
    input{width:100%;box-sizing:border-box;padding:13px;border-radius:14px;border:1px solid #292f3f;background:#0d1016;color:#fff;font-size:18px;text-align:center;letter-spacing:6px}
    button{width:100%;margin-top:12px;padding:13px;border:0;border-radius:14px;background:#ff1e56;color:#fff;font-weight:800;cursor:pointer}
    .err{color:#ff6b8b;font-size:13px;margin-top:10px;text-align:center;min-height:18px}
  </style>
</head>
<body>
  <div class="box">
    <h2>Admin Panel</h2>
    <p>Ayrı idarəetmə səhifəsinə daxil olmaq üçün PIN yazın.</p>
    <input id="pin" type="password" inputmode="numeric" maxlength="6" placeholder="PIN" />
    <button id="btn" type="button">Daxil ol</button>
    <div class="err" id="err"></div>
  </div>
  <script>
    async function auth(){
      const pin = document.getElementById("pin").value.trim();
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (data.ok) location.reload();
      else document.getElementById("err").textContent = data.error || "PIN səhvdir";
    }
    document.getElementById("btn").addEventListener("click", auth);
  </script>
</body>
</html>`;
  }

  return `<!doctype html>
<html lang="az">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>m10 — İdarəetmə Paneli</title>
  <style>
    body{margin:0;padding:20px;background:#0b0c10;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
    .wrap{max-width:440px;margin:0 auto}
    .card{background:#151821;border:1px solid #292f3f;border-radius:22px;padding:18px;margin-bottom:14px}
    .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}
    a{color:#ff6b8b;text-decoration:none;font-size:13px;font-weight:700}
    label{display:block;font-size:12px;color:#9aa3b2;margin-bottom:6px}
    input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:1px solid #292f3f;background:#0d1016;color:#fff;font-size:15px;margin-bottom:12px}
    button{width:100%;padding:14px;border:0;border-radius:15px;background:#ff1e56;color:#fff;font-weight:800;font-size:15px;cursor:pointer}
    .msg{margin-top:10px;font-size:13px;color:#2ecc71;min-height:18px;text-align:center}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <div><strong>Ayrı Admin Panel</strong><div style="font-size:12px;color:#9aa3b2">${escapeHtml(state.profile.fullName)}</div></div>
      <a href="/app">Kabinetə bax →</a>
    </div>
    <div class="card">
      <label for="newBal">Balans (AZN)</label>
      <input id="newBal" type="text" value="${Number(state.balance).toFixed(2)}" />
      <label for="txTitle">Əməliyyat başlığı (istəyə bağlı)</label>
      <input id="txTitle" type="text" placeholder="Məs: Köçürmə" />
      <label for="txAmt">Məbləğ (məs: -10 və ya 25)</label>
      <input id="txAmt" type="text" placeholder="Məs: 25" />
      <button id="saveBtn" type="button">Yadda saxla və telefona göndər</button>
      <div class="msg" id="msg"></div>
    </div>
  </div>
  <script>
    document.getElementById("saveBtn").addEventListener("click", async () => {
      const balance = String(document.getElementById("newBal").value || "").replace(",", ".");
      const title = document.getElementById("txTitle").value.trim();
      const amount = String(document.getElementById("txAmt").value || "").replace(",", ".");
      const res = await fetch("/api/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ balance, title, amount }),
      });
      const data = await res.json();
      const msg = document.getElementById("msg");
      if (data.ok) {
        msg.style.color = "#2ecc71";
        msg.textContent = "Yeniləndi: " + Number(data.state.balance).toFixed(2) + " ₼";
      } else {
        msg.style.color = "#ff6b8b";
        msg.textContent = data.error || "Xəta baş verdi";
      }
    });
  </script>
</body>
</html>`;
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try {
        resolve(JSON.parse(raw || "{}"));
      } catch {
        resolve({});
      }
    });
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = parsed.pathname;

  if (pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ ok: true }));
  }

  if (pathname === "/" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(renderLoginHtml());
  }

  if (pathname === "/app" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(renderAppHtml());
  }

  if (pathname === "/admin" && req.method === "GET") {
    const isAdmin = getCookie(req, "m10_admin") === "1";
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(renderAdminHtml(isAdmin));
  }

  if (pathname === "/api/state" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ ok: true, state }));
  }

  if (pathname === "/api/login" && req.method === "POST") {
    const body = await readJsonBody(req);
    if (String(body.pin || "") === LOGIN_PIN) {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      return res.end(JSON.stringify({ ok: true }));
    }
    res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ ok: false, error: "PIN səhvdir" }));
  }

  if (pathname === "/api/admin/login" && req.method === "POST") {
    const body = await readJsonBody(req);
    if (String(body.pin || "") === ADMIN_PIN) {
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Set-Cookie": "m10_admin=1; Path=/; HttpOnly; SameSite=Lax",
      });
      return res.end(JSON.stringify({ ok: true }));
    }
    res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ ok: false, error: "Admin PIN səhvdir" }));
  }

  if (pathname === "/api/update" && req.method === "POST") {
    const isAdmin = getCookie(req, "m10_admin") === "1";
    if (!isAdmin) {
      res.writeHead(403, { "Content-Type": "application/json; charset=utf-8" });
      return res.end(JSON.stringify({ ok: false, error: "Admin icazəsi yoxdur" }));
    }
    const body = await readJsonBody(req);
    const parsedBal = Number(String(body.balance ?? "").replace(",", "."));
    if (!Number.isNaN(parsedBal) && String(body.balance ?? "").trim() !== "") {
      state.balance = parsedBal;
    }
    const parsedAmt = Number(String(body.amount ?? "").replace(",", "."));
    if (body.title && !Number.isNaN(parsedAmt) && String(body.amount ?? "").trim() !== "") {
      state.transactions.unshift({
        id: Date.now(),
        dateGroup: "Bu gün",
        type: "m10",
        title: String(body.title),
        sub: "Admin yeniləməsi",
        amount: parsedAmt,
      });
    }
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ ok: true, state }));
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not Found");
});

server.listen(PORT, HOST, () => {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) ips.push(net.address);
    }
  }
  console.log(`Server running at http://${HOST}:${PORT} (LAN: ${ips.join(", ") || "none"})`);
});
