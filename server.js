const http = require("http");
const os = require("os");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0";
const LOGIN_PIN = "1001";

const state = {
  profile: {
    fullName: "Vasim Məmmədov Zirəddin",
    phone: "+994 70 628 05 55",
    rawPhone: "0706280555",
  },
  balance: 5657.80,
  transactions: [
    { id: 1, dateGroup: "13 dekabr", type: "kb", title: "Kapital Bank Bankomatı", sub: "Nağdlaşdırma", amount: -36.0 },
    { id: 2, dateGroup: "13 dekabr", type: "visa", title: "4098 58** **** 2636", sub: "Balans artımı", amount: 37.0 },
  ],
};

function renderLoginHtml() {
  return `<!doctype html>
<html lang="az">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1" />
  <title>m10 — Giriş</title>
  <style>
    body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#0f1115;color:#fff;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:20px}
    .card{width:100%;max-width:380px;background:#181b22;border:1px solid #2a2f3a;border-radius:24px;padding:24px}
    .badge{display:inline-block;background:#ff2e55;color:#fff;font-weight:700;padding:6px 12px;border-radius:999px;font-size:14px}
    h1{margin:14px 0 4px;font-size:22px}
    p{margin:0 0 18px;color:#9aa3b2;font-size:14px}
    input{width:100%;box-sizing:border-box;padding:14px;border-radius:14px;border:1px solid #323846;background:#101318;color:#fff;font-size:18px;letter-spacing:6px;text-align:center}
    button{width:100%;margin-top:14px;padding:14px;border:0;border-radius:14px;background:#ff2e55;color:#fff;font-weight:700;font-size:16px;cursor:pointer}
    .err{color:#ff6b81;font-size:13px;margin-top:10px;min-height:18px;text-align:center}
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">m10</span>
    <h1>${state.profile.fullName}</h1>
    <p>${state.profile.phone} · PIN daxil edin</p>
    <input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" />
    <button id="btn" type="button">Daxil ol</button>
    <div id="err" class="err"></div>
  </div>
  <script>
    const pinEl = document.getElementById("pin");
    const errEl = document.getElementById("err");
    async function login() {
      errEl.textContent = "";
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinEl.value.trim() }),
      });
      const data = await res.json();
      if (data.ok) location.href = "/app";
      else errEl.textContent = data.error || "PIN səhvdir";
    }
    document.getElementById("btn").addEventListener("click", login);
    pinEl.addEventListener("keydown", (e) => { if (e.key === "Enter") login(); });
  </script>
</body>
</html>`;
}

function renderAppHtml() {
  const txRows = state.transactions
    .map(
      (t) => `<div class="tx">
        <div><strong>${t.title}</strong><div class="sub">${t.dateGroup} · ${t.sub}</div></div>
        <div class="amt">${t.amount > 0 ? "+" : ""}${t.amount.toFixed(2)} ₼</div>
      </div>`
    )
    .join("");

  return `<!doctype html>
<html lang="az">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1" />
  <title>m10 — Kabinet</title>
  <style>
    body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#0f1115;color:#fff;padding:20px}
    .wrap{max-width:440px;margin:0 auto}
    .top{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}
    .bal{background:linear-gradient(135deg,#ff2e55,#b5179e);border-radius:22px;padding:22px;margin-bottom:18px}
    .bal .lbl{font-size:13px;opacity:.9}
    .bal .num{font-size:34px;font-weight:800;margin-top:6px}
    .box{background:#181b22;border:1px solid #2a2f3a;border-radius:20px;padding:16px;margin-bottom:16px}
    .tx{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #262b36}
    .tx:last-child{border-bottom:0}
    .sub{color:#9aa3b2;font-size:12px;margin-top:2px}
    .amt{font-weight:700}
    input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid #323846;background:#101318;color:#fff;margin-bottom:8px}
    button{width:100%;padding:12px;border:0;border-radius:12px;background:#ff2e55;color:#fff;font-weight:700;cursor:pointer}
    a{color:#ff6b81;text-decoration:none;font-size:14px}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <div><strong>${state.profile.fullName}</strong><div class="sub">${state.profile.phone}</div></div>
      <a href="/">Çıxış</a>
    </div>
    <div class="bal">
      <div class="lbl">Balans</div>
      <div class="num" id="bal">${state.balance.toFixed(2)} ₼</div>
    </div>
    <div class="box">
      <h3 style="margin:0 0 10px">Admin — Balansı yenilə</h3>
      <input id="newBal" type="number" step="0.01" value="${state.balance}" placeholder="Yeni balans" />
      <input id="txTitle" type="text" placeholder="Əməliyyat başlığı (məs: Köçürmə)" />
      <input id="txAmt" type="number" step="0.01" placeholder="Məbləğ (məs: -10 və ya 25)" />
      <button id="saveBtn" type="button">Yadda saxla</button>
    </div>
    <div class="box">
      <h3 style="margin:0 0 8px">Əməliyyatlar</h3>
      <div id="txList">${txRows}</div>
    </div>
  </div>
  <script>
    document.getElementById("saveBtn").addEventListener("click", async () => {
      const balance = Number(document.getElementById("newBal").value);
      const title = document.getElementById("txTitle").value.trim();
      const amount = Number(document.getElementById("txAmt").value);
      const res = await fetch("/api/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ balance, title, amount }),
      });
      const data = await res.json();
      if (data.ok) location.reload();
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

  if (pathname === "/api/login" && req.method === "POST") {
    const body = await readJsonBody(req);
    if (String(body.pin || "") === LOGIN_PIN) {
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      return res.end(JSON.stringify({ ok: true }));
    }
    res.writeHead(401, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ ok: false, error: "PIN səhvdir" }));
  }

  if (pathname === "/api/update" && req.method === "POST") {
    const body = await readJsonBody(req);
    if (typeof body.balance === "number" && !Number.isNaN(body.balance)) {
      state.balance = body.balance;
    }
    if (body.title && typeof body.amount === "number" && !Number.isNaN(body.amount)) {
      state.transactions.unshift({
        id: Date.now(),
        dateGroup: "Bu gün",
        type: "manual",
        title: String(body.title),
        sub: "Admin yeniləməsi",
        amount: body.amount,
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
