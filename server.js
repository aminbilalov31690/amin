const http = require("http");
const os = require("os");
const { URL } = require("url");

const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0";
const LOGIN_PIN = "1001";
const ADMIN_PIN = "2121";

const state = {
  profile: {
    fullName: "Vasim Məmmədov Zirəddin",
    phone: "+994 70 628 05 55",
    rawPhone: "0706280555",
    version: "Versiya m10 1.475.3",
  },
  balance: 146650.50,
  transactions: [
    { id: 1, dateGroup: "13 dekabr", type: "kb", title: "Kapital Bank Bankomatı", subtitle: "Nağdlaşdırma", amount: -36.0 },
    { id: 2, dateGroup: "13 dekabr", type: "visa", title: "4098 58** **** 2636", subtitle: "Balans artımı", amount: 37.0 },
    { id: 3, dateGroup: "13 dekabr", type: "kb", title: "Kapital Bank Bankomatı", subtitle: "Nağdlaşdırma", amount: -30.0 },
    { id: 4, dateGroup: "13 dekabr", type: "visa", title: "4098 58** **** 2636", subtitle: "Balans artımı", amount: 31.0 },
    { id: 5, dateGroup: "13 dekabr", type: "kb", title: "Kapital Bank Bankomatı", subtitle: "Nağdlaşdırma", amount: -20.0 },
    { id: 6, dateGroup: "13 dekabr", type: "visa", title: "4098 58** **** 2636", subtitle: "Balans artımı", amount: 4.0 },
    { id: 7, dateGroup: "13 dekabr", type: "visa", title: "4169 73** **** 9071", subtitle: "Karta köçürmə", amount: -5.0 },
    { id: 8, dateGroup: "12 dekabr", type: "visa", title: "4098 58** **** 2636", subtitle: "Balans artımı", amount: 15.0 },

    // 13 dekabr
    { id: 9, dateGroup: "13 dekabr", type: "visa", title: "4128 34** **** 5190", subtitle: "Balans artımı", amount: 165.0 },
    { id: 10, dateGroup: "13 dekabr", type: "visa", title: "4539 12** **** 7741", subtitle: "Balans artımı", amount: 182.5 },
    { id: 11, dateGroup: "13 dekabr", type: "visa", title: "4916 88** **** 3024", subtitle: "Balans artımı", amount: 154.0 },

    // 14 dekabr
    { id: 12, dateGroup: "14 dekabr", type: "visa", title: "4201 65** **** 1183", subtitle: "Balans artımı", amount: 190.0 },
    { id: 13, dateGroup: "14 dekabr", type: "visa", title: "4715 90** **** 6459", subtitle: "Balans artımı", amount: 158.0 },
    { id: 14, dateGroup: "14 dekabr", type: "visa", title: "4852 27** **** 8902", subtitle: "Balans artımı", amount: 173.5 },
    { id: 15, dateGroup: "14 dekabr", type: "visa", title: "4390 74** **** 2516", subtitle: "Balans artımı", amount: 198.0 },

    // 15 dekabr
    { id: 16, dateGroup: "15 dekabr", type: "visa", title: "4623 51** **** 4078", subtitle: "Balans artımı", amount: 152.0 },
    { id: 17, dateGroup: "15 dekabr", type: "visa", title: "4027 83** **** 9631", subtitle: "Balans artımı", amount: 186.0 },
    { id: 18, dateGroup: "15 dekabr", type: "visa", title: "4981 19** **** 7325", subtitle: "Balans artımı", amount: 169.5 },

    // 16 dekabr
    { id: 19, dateGroup: "16 dekabr", type: "visa", title: "4154 60** **** 5814", subtitle: "Balans artımı", amount: 177.0 },
    { id: 20, dateGroup: "16 dekabr", type: "visa", title: "4472 38** **** 1297", subtitle: "Balans artımı", amount: 161.5 },
    { id: 21, dateGroup: "16 dekabr", type: "visa", title: "4798 94** **** 8340", subtitle: "Balans artımı", amount: 194.0 },
    { id: 22, dateGroup: "16 dekabr", type: "visa", title: "4269 06** **** 6705", subtitle: "Balans artımı", amount: 155.0 },

    // 17 dekabr
    { id: 23, dateGroup: "17 dekabr", type: "visa", title: "4518 71** **** 3462", subtitle: "Balans artımı", amount: 188.5 },
    { id: 24, dateGroup: "17 dekabr", type: "visa", title: "4836 45** **** 9128", subtitle: "Balans artımı", amount: 163.0 },
    { id: 25, dateGroup: "17 dekabr", type: "visa", title: "4609 22** **** 5047", subtitle: "Balans artımı", amount: 179.0 },

    // 18 dekabr
    { id: 26, dateGroup: "18 dekabr", type: "visa", title: "4192 87** **** 7683", subtitle: "Balans artımı", amount: 151.5 },
    { id: 27, dateGroup: "18 dekabr", type: "visa", title: "4741 14** **** 2950", subtitle: "Balans artımı", amount: 196.0 },
    { id: 28, dateGroup: "18 dekabr", type: "visa", title: "4317 69** **** 4819", subtitle: "Balans artımı", amount: 171.0 },
    { id: 29, dateGroup: "18 dekabr", type: "visa", title: "4955 30** **** 6134", subtitle: "Balans artımı", amount: 184.5 },

    // 19 dekabr
    { id: 30, dateGroup: "19 dekabr", type: "visa", title: "4064 53** **** 8572", subtitle: "Balans artımı", amount: 167.0 },
    { id: 31, dateGroup: "19 dekabr", type: "visa", title: "4580 96** **** 1706", subtitle: "Balans artımı", amount: 191.5 },
    { id: 32, dateGroup: "19 dekabr", type: "visa", title: "4829 18** **** 3391", subtitle: "Balans artımı", amount: 159.0 },

    // 20 dekabr (3–4 artım + 2500.0 əlavə)
    { id: 33, dateGroup: "20 dekabr", type: "visa", title: "4135 77** **** 9408", subtitle: "Balans artımı", amount: 180.0 },
    { id: 34, dateGroup: "20 dekabr", type: "visa", title: "4678 42** **** 5263", subtitle: "Balans artımı", amount: 153.5 },
    { id: 35, dateGroup: "20 dekabr", type: "visa", title: "4904 61** **** 7015", subtitle: "Balans artımı", amount: 175.0 },
    { id: 36, dateGroup: "20 dekabr", type: "visa", title: "4283 09** **** 2847", subtitle: "Balans artımı", amount: 199.0 },
    { id: 37, dateGroup: "20 dekabr", type: "visa", title: "4532 19** **** 8412", subtitle: "Balans artımı", amount: 2500.0 },

    // 21 dekabr
    { id: 38, dateGroup: "21 dekabr", type: "visa", title: "4760 84** **** 6529", subtitle: "Balans artımı", amount: 164.5 },
    { id: 39, dateGroup: "21 dekabr", type: "visa", title: "4348 26** **** 1984", subtitle: "Balans artımı", amount: 187.0 },
    { id: 40, dateGroup: "21 dekabr", type: "visa", title: "4972 55** **** 4103", subtitle: "Balans artımı", amount: 172.5 },

    // 22 dekabr
    { id: 41, dateGroup: "22 dekabr", type: "visa", title: "4091 39** **** 8760", subtitle: "Balans artımı", amount: 193.0 },
    { id: 42, dateGroup: "22 dekabr", type: "visa", title: "4615 72** **** 3648", subtitle: "Balans artımı", amount: 156.5 },
    { id: 43, dateGroup: "22 dekabr", type: "visa", title: "4847 11** **** 5921", subtitle: "Balans artımı", amount: 181.0 },
    { id: 44, dateGroup: "22 dekabr", type: "visa", title: "4219 64** **** 7456", subtitle: "Balans artımı", amount: 168.0 },

    // 23 dekabr
    { id: 45, dateGroup: "23 dekabr", type: "visa", title: "4563 89** **** 2035", subtitle: "Balans artımı", amount: 176.5 },
    { id: 46, dateGroup: "23 dekabr", type: "visa", title: "4784 20** **** 9172", subtitle: "Balans artımı", amount: 197.5 },
    { id: 47, dateGroup: "23 dekabr", type: "visa", title: "4406 57** **** 6389", subtitle: "Balans artımı", amount: 160.0 },

    // 24 dekabr
    { id: 48, dateGroup: "24 dekabr", type: "visa", title: "4938 76** **** 4512", subtitle: "Balans artımı", amount: 157.0 },
    { id: 49, dateGroup: "24 dekabr", type: "visa", title: "4176 32** **** 8094", subtitle: "Balans artımı", amount: 185.0 },
    { id: 50, dateGroup: "24 dekabr", type: "visa", title: "4651 95** **** 1267", subtitle: "Balans artımı", amount: 170.5 },
    { id: 51, dateGroup: "24 dekabr", type: "visa", title: "4883 48** **** 5730", subtitle: "Balans artımı", amount: 192.0 },

    // 25 dekabr
    { id: 52, dateGroup: "25 dekabr", type: "visa", title: "4245 16** **** 3819", subtitle: "Balans artımı", amount: 189.0 },
    { id: 53, dateGroup: "25 dekabr", type: "visa", title: "4507 63** **** 7496", subtitle: "Balans artımı", amount: 162.5 },
    { id: 54, dateGroup: "25 dekabr", type: "visa", title: "4729 81** **** 9501", subtitle: "Balans artımı", amount: 178.0 },

    // 26 dekabr (tək 1 balans artımı)
    { id: 55, dateGroup: "26 dekabr", type: "visa", title: "4960 44** **** 6185", subtitle: "Balans artımı", amount: 122650.0 }
    function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getCookie(req, name) {
  const raw = req.headers.cookie || "";
  for (const part of raw.split(";").map((s) => s.trim())) {
    if (part.startsWith(name + "=")) return decodeURIComponent(part.slice(name.length + 1));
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
    *{box-sizing:border-box}
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:#f4f5f7;color:#141519;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
    .card{width:100%;max-width:390px;background:#fff;border-radius:28px;padding:26px 22px;box-shadow:0 14px 40px rgba(0,0,0,.08)}
    .top{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
    .logo{background:#18e0b5;color:#0b2b24;font-weight:900;padding:6px 12px;border-radius:999px;font-size:15px}
    .sub{font-size:12px;color:#6d727d}
    h1{margin:0;font-size:20px}
    .phone{color:#6d727d;font-size:14px;margin:4px 0 18px}
    input{width:100%;padding:14px;border-radius:16px;border:1px solid #e2e5ea;background:#f7f8fa;font-size:22px;letter-spacing:10px;text-align:center}
    button{width:100%;margin-top:12px;padding:15px;border:0;border-radius:18px;background:#111318;color:#fff;font-size:15px;font-weight:800;cursor:pointer}
    .err{min-height:20px;margin-top:10px;text-align:center;color:#d92d52;font-size:13px}
  </style>
</head>
<body>
  <div class="card">
    <div class="top"><span class="logo">m10</span><span class="sub">PIN ilə giriş</span></div>
    <h1>${escapeHtml(state.profile.fullName)}</h1>
    <div class="phone">${escapeHtml(state.profile.phone)}</div>
    <input id="pin" type="password" inputmode="numeric" maxlength="4" placeholder="••••" />
    <button id="btn" type="button">Daxil ol</button>
    <div class="err" id="err"></div>
  </div>
  <script>
    const pin = document.getElementById("pin"), err = document.getElementById("err");
    async function go(){
      err.textContent = "";
      const r = await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pin:pin.value.trim()})});
      const d = await r.json();
      if(d.ok) location.href="/app"; else err.textContent = d.error || "PIN səhvdir";
    }
    document.getElementById("btn").addEventListener("click", go);
    pin.addEventListener("keydown", e => { if(e.key==="Enter") go(); });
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
    :root{--bg:#f5f6f8;--card:#fff;--ink:#121316;--muted:#6c717a;--line:#eceef2;--mint:#18e0b5;--green:#16a34a}
    *{box-sizing:border-box}
    body{margin:0;background:var(--bg);color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;padding-bottom:88px}
    .wrap{max-width:430px;margin:0 auto;padding:14px 16px}
    .hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
    .qr-btn{display:flex;align-items:center;gap:10px;background:none;border:0;font-size:16px;font-weight:700;cursor:pointer;padding:0;color:var(--ink)}
    .qr-ico{width:38px;height:38px;border-radius:50%;background:#fff;display:grid;place-items:center;border:1px solid var(--line);font-weight:900}
    .hdr-r{display:flex;gap:10px;align-items:center}
    .hide-btn{width:36px;height:36px;border-radius:50%;border:0;background:#fff;cursor:pointer;font-size:16px}
    .chat-ico{width:36px;height:36px;border-radius:50%;background:var(--mint);display:grid;place-items:center;font-weight:900;color:#083329}
    .bal-card{background:var(--card);border-radius:24px;padding:20px;box-shadow:0 4px 18px rgba(0,0,0,.03)}
    .bal-lbl{font-size:13px;color:var(--muted)}
    .bal-num{font-size:40px;font-weight:900;letter-spacing:-1px;margin:6px 0 16px}
    .bal-num span{font-size:24px;font-weight:700}
    .actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .act{border:0;border-radius:16px;background:#f1f2f5;padding:14px;font-size:15px;font-weight:700;color:var(--ink);cursor:pointer}
    .sec-h{display:flex;justify-content:space-between;align-items:center;margin:20px 0 10px;font-size:19px;font-weight:800}
    .sec-h small{font-size:14px;font-weight:600;color:var(--muted)}
    .hscroll{display:flex;gap:10px;overflow-x:auto;padding-bottom:4px}
    .pay-item{min-width:96px;background:var(--card);border-radius:18px;padding:12px 10px;text-align:center;flex-shrink:0}
    .pay-ava{width:44px;height:44px;border-radius:14px;margin:0 auto 8px;display:grid;place-items:center;font-weight:800;color:#fff;font-size:13px}
    .pay-t{font-size:12px;font-weight:700}
    .pay-s{font-size:11px;color:var(--muted);margin-top:2px}
    .box-card{background:var(--card);border-radius:20px;padding:16px}
    .add-box{margin-top:12px;display:inline-flex;align-items:center;gap:8px;background:#f1f2f5;border:0;border-radius:14px;padding:12px 16px;font-weight:700;cursor:pointer}
    .story{min-width:112px;height:132px;border-radius:18px;padding:12px;color:#fff;font-weight:800;font-size:15px;display:flex;align-items:flex-end;border:3px solid #3b82f6;flex-shrink:0}
    .srv-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .srv{background:var(--card);border-radius:20px;padding:16px;min-height:116px;display:flex;flex-direction:column;justify-content:space-between;font-weight:700;font-size:15px}
    .srv .badge{align-self:flex-start;background:#16a34a;color:#fff;font-size:11px;padding:3px 8px;border-radius:999px}
    .search{width:100%;padding:13px 16px;border-radius:16px;border:1px solid var(--line);background:#fff;font-size:15px;margin-bottom:12px}
    .cat-row{display:flex;align-items:center;justify-content:space-between;background:var(--card);padding:14px 16px;border-radius:16px;margin-bottom:8px;font-weight:600}
    .pct{background:#6d5dfc;color:#fff;font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px}
    .tx-date{font-size:15px;font-weight:800;color:var(--muted);margin:14px 0 8px}
    .tx{display:flex;align-items:center;gap:12px;background:var(--card);padding:12px 14px;border-radius:16px;margin-bottom:8px}
    .tx-b{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:11px;flex-shrink:0}
    .tx-b.kb{background:#be123c;color:#fff}
    .tx-b.visa{background:#eef2ff;color:#1d4ed8}
    .tx-b.m10{background:#d1fae5;color:#065f46}
    .tx-m{flex:1;min-width:0}
    .tx-t{font-weight:700;font-size:14px}
    .tx-s{font-size:12px;color:var(--muted)}
    .tx-a{font-weight:800;font-size:14px}
    .tx-a.pos{color:var(--green)}
    .prof-card{background:var(--card);border-radius:18px;padding:4px 14px;margin-bottom:12px}
    .prof-row{display:flex;justify-content:space-between;align-items:center;padding:14px 2px;border-bottom:1px solid var(--line);font-weight:600;cursor:pointer}
    .prof-row:last-child{border-bottom:0}
    .exit-btn{width:100%;background:var(--card);border:0;border-radius:16px;padding:15px;font-size:15px;font-weight:700;text-align:left;cursor:pointer;color:var(--ink)}
    .ver{text-align:center;color:var(--muted);font-size:13px;margin:14px 0}
    .qr-modal{position:fixed;inset:0;background:var(--mint);z-index:50;display:none;flex-direction:column;align-items:center;justify-content:center;padding:24px}
    .qr-modal.open{display:flex}
    .qr-close{position:fixed;top:18px;right:18px;width:42px;height:42px;border-radius:50%;border:0;background:#fff;font-size:18px;font-weight:800;cursor:pointer}
    .qr-box{width:100%;max-width:340px;background:#fff;border-radius:26px;padding:24px;text-align:center}
    .qr-grid{width:210px;height:210px;margin:16px auto;border:10px solid #111;position:relative;background:repeating-conic-gradient(#111 0% 25%, #fff 0% 50%) 0 0 / 22px 22px}
    .qr-mid{position:absolute;inset:0;margin:auto;width:54px;height:42px;border-radius:12px;background:var(--mint);display:grid;place-items:center;font-weight:900;color:#083329}
    .qr-act{width:100%;max-width:340px;margin-top:12px;border:0;border-radius:16px;background:#fff;padding:14px;font-size:15px;font-weight:700;cursor:pointer}
    .tabbar{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid var(--line);z-index:20}
    .tabbar-in{max-width:430px;margin:0 auto;display:grid;grid-template-columns:repeat(5,1fr);padding:8px 4px}
    .tab{background:none;border:0;color:var(--muted);font-size:11px;font-weight:700;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px}
    .tab.active{color:var(--ink)}
    .hidden{display:none}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hdr" id="topHdr">
      <button class="qr-btn" type="button" onclick="toggleQr(true)"><span class="qr-ico">QR</span>Mənim QR</button>
      <div class="hdr-r">
        <button class="hide-btn" type="button" onclick="toggleHide()">👁</button>
        <div class="chat-ico">••</div>
      </div>
    </div>

    <section id="tab-home">
      <div class="bal-card">
        <div class="bal-lbl">m10 balansım</div>
        <div class="bal-num" id="balText">5657<span>.80 ₼</span></div>
        <div class="actions">
          <button class="act" type="button" onclick="switchTab('pay')">+ Artırmaq</button>
          <button class="act" type="button" onclick="switchTab('history')">↗ Köçürmək</button>
        </div>
      </div>

      <div class="sec-h">Mənim ödənişlərim <small onclick="switchTab('pay')" style="cursor:pointer">Hamısı &gt;</small></div>
      <div class="hscroll" id="homeFavs"></div>

      <div class="sec-h">Kartlarım və hesablarım <small>Hamısı &gt;</small></div>
      <div class="box-card">
        <div style="color:var(--muted)">Qoşulmuş hesab yoxdur</div>
        <button class="add-box" type="button" onclick="switchTab('profile')">+ Hesab əlavə et</button>
      </div>

      <div class="hscroll" style="margin-top:16px">
        <div class="story" style="background:linear-gradient(160deg,#991b1b,#ef4444)">Sehrli təqvim</div>
        <div class="story" style="background:linear-gradient(160deg,#7e22ce,#ec4899)">GTA VI burada!</div>
        <div class="story" style="background:linear-gradient(160deg,#4338ca,#a78bfa)">Hesabların bir yerdə!</div>
        <div class="story" style="background:linear-gradient(160deg,#0f766e,#18e0b5)">Yeni funksiya</div>
      </div>

      <div class="sec-h">Servislərimiz</div>
      <div class="srv-grid">
        <div class="srv"><div>m10-da 50 000 ₼-dək kredit</div><div>💳</div></div>
        <div class="srv"><div>BakıKart</div><div>🪪</div></div>
        <div class="srv"><div>Qarajım</div><div>🚗</div></div>
        <div class="srv"><div>Beynəlxalq köçürmələr</div><div>🪙</div></div>
        <div class="srv"><div>eSim</div><div>📶</div></div>
        <div class="srv"><div>Rəqəmsal xidmətlər mərkəzi</div><span class="badge">Yeni</span></div>
      </div>
    </section>

    <section id="tab-pay" class="hidden">
      <div class="sec-h">Mənim ödənişlərim <small>Hamısı &gt;</small></div>
      <div class="hscroll" id="payFavs"></div>
      <input class="search" id="srvSearch" placeholder="Axtarış" oninput="renderCats()" />
      <div id="catList"></div>
    </section>

    <section id="tab-qr" class="hidden">
      <div class="box-card" style="text-align:center;margin-top:12px">
        <h3>Bir Pay QR</h3>
        <p style="color:var(--muted);font-size:14px">Ödəniş və ya köçürmə üçün Mənim QR ekranını açın.</p>
        <button class="act" style="width:100%" type="button" onclick="toggleQr(true)">Mənim QR-ı göstər</button>
      </div>
    </section>

    <section id="tab-history" class="hidden">
      <div class="hdr" style="margin-top:4px"><h2 style="margin:0;font-size:28px">Tarixçə</h2><div class="hdr-r"><button class="hide-btn" onclick="toggleHide()">👁</button></div></div>
      <div id="txList"></div>
    </section>

    <section id="tab-profile" class="hidden">
      <h2 style="margin:6px 0 4px;font-size:28px">Profil</h2>
      <div style="color:var(--muted);margin-bottom:14px" id="profPhone">${escapeHtml(state.profile.phone)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">
        <div class="box-card" style="text-align:center"><div style="color:#6d5dfc;font-size:22px">👤</div><div style="font-weight:700;margin-top:6px">Məlumatlarım</div><div style="font-size:12px;color:var(--muted)">${escapeHtml(state.profile.fullName)}</div></div>
        <div class="box-card" style="text-align:center;cursor:pointer" onclick="toggleQr(true)"><div style="color:#6d5dfc;font-size:22px">▦</div><div style="font-weight:700;margin-top:6px">Mənim QR</div></div>
      </div>
      <div class="prof-card">
        <div class="prof-row"><span>Tənzimləmələr</span><span>&gt;</span></div>
        <div class="prof-row"><span>Sənədlər</span><span>&gt;</span></div>
        <div class="prof-row"><span>Tariflər və limitlər</span><span>&gt;</span></div>
        <div class="prof-row"><span>Hesabdan çıxarış</span><span>&gt;</span></div>
        <div class="prof-row"><span>Açıq bankçılıq</span><span>&gt;</span></div>
        <div class="prof-row"><span>Əlaqə</span><span>&gt;</span></div>
        <div class="prof-row"><span>Dil · Azərbaycan</span><span>&gt;</span></div>
        <div class="prof-row"><span>PashaPay-də karyera</span><span>&gt;</span></div>
      </div>
      <button class="exit-btn" type="button" onclick="location.href='/'">m10-dan çıxmaq</button>
      <div class="ver">${escapeHtml(state.profile.version)}</div>
    </section>
  </div>

  <div class="qr-modal" id="qrModal">
    <button class="qr-close" type="button" onclick="toggleQr(false)">✕</button>
    <div class="qr-box">
      <h3 style="margin:0">Mənim QR</h3>
      <div class="qr-grid"><div class="qr-mid">m10</div></div>
      <div style="color:var(--muted);font-size:13px">Kodu oxutmaq üçün göstərin və pul köçürməsini əldə edin</div>
    </div>
    <button class="qr-act" type="button" onclick="alert('QR linki kopyalandı')">↗ Paylaşmaq</button>
    <button class="qr-act" type="button" onclick="window.print()">⎙ Yadda saxla</button>
  </div>

  <nav class="tabbar">
    <div class="tabbar-in">
      <button class="tab active" id="btn-home" onclick="switchTab('home')"><span>🏠</span>Əsas</button>
      <button class="tab" id="btn-pay" onclick="switchTab('pay')"><span>💳</span>Ödənişlər</button>
      <button class="tab" id="btn-qr" onclick="toggleQr(true)"><span>⛶</span>Bir Pay QR</button>
      <button class="tab" id="btn-history" onclick="switchTab('history')"><span>🕒</span>Tarixçə</button>
      <button class="tab" id="btn-profile" onclick="switchTab('profile')"><span>👤</span>Profil</button>
    </div>
  </nav>

  <script>
    const CATS = [
      ["Mobil operatorlar","1%"],["Kommunal xidmət","1%"],["Bank xidmətləri",""],["BakıKart",""],
      ["Rəqəmsal xidmətlər mərkəzi",""],["Telefon","1%"],["Dövlət ödənişləri",""],["İnternet","1%"],
      ["Sığorta",""],["Nəqliyyat",""],["Cərimələr",""],["Mağazalar şəbəkəsi E-ticarət",""],
      ["Çatdırılma xidməti",""],["Elanlar və kuponlar",""],["Əyləncə",""]
    ];
    let hidden = false, latestState = null;
    function esc(v){return String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
    function toggleQr(open){document.getElementById("qrModal").classList.toggle("open",!!open);}
    function toggleHide(){hidden=!hidden;if(latestState)paint(latestState);}
    function switchTab(t){
      for(const k of ["home","pay","qr","history","profile"]){
        document.getElementById("tab-"+k).classList.toggle("hidden",k!==t);
        const b=document.getElementById("btn-"+k); if(b) b.classList.toggle("active",k===t);
      }
      document.getElementById("topHdr").classList.toggle("hidden",t==="history"||t==="profile");
    }
    function renderFavs(p){
      const html =
        '<div class="pay-item"><div class="pay-ava" style="background:#3b82f6">📱</div><div class="pay-t">Nömrəm</div><div class="pay-s">'+esc(p.phone.slice(0,11))+'...</div></div>'+
        '<div class="pay-item"><div class="pay-ava" style="background:#e11d48">nar</div><div class="pay-t">V</div><div class="pay-s">'+esc(p.rawPhone)+'</div></div>'+
        '<div class="pay-item"><div class="pay-ava" style="background:#6d28d9">α</div><div class="pay-t">Azercell</div><div class="pay-s">504266112</div></div>'+
        '<div class="pay-item"><div class="pay-ava" style="background:#6d28d9">α</div><div class="pay-t">Azercell</div><div class="pay-s">50513...</div></div>';
      document.getElementById("homeFavs").innerHTML = html;
      document.getElementById("payFavs").innerHTML = html;
    }
    function renderCats(){
      const q = (document.getElementById("srvSearch").value||"").toLowerCase();
      document.getElementById("catList").innerHTML = CATS.filter(([n])=>n.toLowerCase().includes(q))
        .map(([n,p])=>'<div class="cat-row"><span>'+esc(n)+'</span>'+(p?'<span class="pct">♦ '+p+'</span>':'')+'</div>').join("");
    }
    function renderTx(list){
      const map = new Map();
      for(const t of list||[]){const k=t.dateGroup||"Digər";if(!map.has(k))map.set(k,[]);map.get(k).push(t);}
      let out="";
      for(const [g,items] of map.entries()){
        out+='<div class="tx-date">'+esc(g)+'</div>';
        for(const t of items){
          const amtNum = Number(t.amount);
          const pos = amtNum >= 0, cls = t.type==="kb"?"kb":t.type==="visa"?"visa":"m10", lbl = t.type==="kb"?"KB":t.type==="visa"?"VISA":"M10";
          const amt = hidden?"•••• ₼":(Number.isNaN(amtNum)?"0.00 ₼":(pos?"+":"")+amtNum.toFixed(2)+" ₼");
          const subText = t.subtitle ?? t.sub ?? "";
          out+='<div class="tx"><div class="tx-b '+cls+'">'+lbl+'</div><div class="tx-m"><div class="tx-t">'+esc(t.title)+'</div><div class="tx-s">'+esc(subText)+'</div></div><div class="tx-a '+(pos?"pos":"")+'">'+amt+'</div></div>';
        }
      }
      document.getElementById("txList").innerHTML = out;
    }
    function paint(s){
      latestState = s;
      const n = Number(s.balance).toFixed(2).split(".");
      document.getElementById("balText").innerHTML = hidden ? "•••• <span>₼</span>" : esc(n[0])+'<span>.'+esc(n[1])+' ₼</span>';
      document.getElementById("profPhone").textContent = s.profile.phone;
      renderFavs(s.profile);
      renderTx(s.transactions);
    }
    async function sync(){
      try{const r=await fetch("/api/state",{cache:"no-store"});const d=await r.json();if(d.ok)paint(d.state);}catch{}
    }
    renderCats();
    sync();
    setInterval(sync,3000);
  </script>
</body>
</html>`;
}

function renderAdminHtml(authorized) {
  if (!authorized) {
    return `<!doctype html><html lang="az"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Admin Giriş</title>
    <style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f5f7;font-family:sans-serif}.box{width:92%;max-width:360px;background:#fff;padding:24px;border-radius:22px}input,button{width:100%;padding:13px;border-radius:12px;margin-top:10px;box-sizing:border-box}button{border:0;background:#111318;color:#fff;font-weight:700;cursor:pointer}</style></head>
    <body><div class="box"><h3 style="margin:0 0 8px">Ayrı Admin Panel</h3><input id="pin" type="password" placeholder="Admin PIN"/><button id="b">Daxil ol</button><div id="e" style="color:#d92d52;margin-top:8px"></div></div>
    <script>document.getElementById("b").onclick=async()=>{const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pin:document.getElementById("pin").value.trim()})});const d=await r.json();if(d.ok)location.reload();else document.getElementById("e").textContent=d.error||"Səhv PIN";};</script></body></html>`;
  }
  return `<!doctype html><html lang="az"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>m10 Admin</title>
  <style>body{margin:0;padding:20px;background:#f4f5f7;font-family:sans-serif}.wrap{max-width:440px;margin:0 auto;background:#fff;padding:20px;border-radius:22px}input,button{width:100%;padding:12px;border-radius:12px;border:1px solid #ddd;margin:6px 0 12px;box-sizing:border-box}button{border:0;background:#18e0b5;color:#083329;font-weight:800;cursor:pointer}</style></head>
  <body><div class="wrap"><div style="display:flex;justify-content:space-between"><strong>Admin İdarəetmə</strong><a href="/app">Kabinet →</a></div>
  <label>Balans (₼)</label><input id="bal" value="${Number(state.balance).toFixed(2)}"/>
  <label>Yeni əməliyyat başlığı</label><input id="title" placeholder="Məs: Kapital Bank ATM"/>
  <label>Məbləğ (məs: -25 və ya 100)</label><input id="amt" placeholder="0"/>
  <button id="save">Yadda saxla və sinxronla</button><div id="msg" style="font-weight:700"></div></div>
  <script>document.getElementById("save").onclick=async()=>{const r=await fetch("/api/update",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({balance:document.getElementById("bal").value.replace(",","."),title:document.getElementById("title").value.trim(),amount:document.getElementById("amt").value.replace(",",".")})});const d=await r.json();document.getElementById("msg").textContent=d.ok?"Yeniləndi: "+Number(d.state.balance).toFixed(2)+" ₼":(d.error||"Xəta");};</script></body></html>`;
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); } });
  });
}

const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`).pathname;
  if (pathname === "/health") { res.writeHead(200,{"Content-Type":"application/json"}); return res.end('{"ok":true}'); }
  if (pathname === "/" && req.method === "GET") { res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"}); return res.end(renderLoginHtml()); }
  if (pathname === "/app" && req.method === "GET") { res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"}); return res.end(renderAppHtml()); }
  if (pathname === "/admin" && req.method === "GET") { res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"}); return res.end(renderAdminHtml(getCookie(req,"m10_admin")==="1")); }
  if (pathname === "/api/state" && req.method === "GET") { res.writeHead(200,{"Content-Type":"application/json; charset=utf-8"}); return res.end(JSON.stringify({ok:true,state})); }
  if (pathname === "/api/login" && req.method === "POST") {
    const b = await readJsonBody(req);
    if (String(b.pin || "") === LOGIN_PIN) { res.writeHead(200,{"Content-Type":"application/json"}); return res.end('{"ok":true}'); }
    res.writeHead(401,{"Content-Type":"application/json"}); return res.end('{"ok":false,"error":"PIN səhvdir"}');
  }
  if (pathname === "/api/admin/login" && req.method === "POST") {
    const b = await readJsonBody(req);
    if (String(b.pin || "") === ADMIN_PIN) {
      res.writeHead(200,{"Content-Type":"application/json","Set-Cookie":"m10_admin=1; Path=/; HttpOnly; SameSite=Lax"});
      return res.end('{"ok":true}');
    }
    res.writeHead(401,{"Content-Type":"application/json"}); return res.end('{"ok":false,"error":"PIN səhvdir"}');
  }
  if (pathname === "/api/update" && req.method === "POST") {
    if (getCookie(req,"m10_admin") !== "1") { res.writeHead(403,{"Content-Type":"application/json"}); return res.end('{"ok":false,"error":"Admin icazəsi yoxdur"}'); }
    const b = await readJsonBody(req);
    const bal = Number(String(b.balance ?? "").replace(",", "."));
    if (!Number.isNaN(bal) && String(b.balance ?? "").trim() !== "") state.balance = bal;
    const amt = Number(String(b.amount ?? "").replace(",", "."));
    if (b.title && !Number.isNaN(amt) && String(b.amount ?? "").trim() !== "") {
      state.transactions.unshift({id:Date.now(),dateGroup:"Bu gün",type:"m10",title:String(b.title),sub:"Admin yeniləməsi",amount:amt});
    }
    res.writeHead(200,{"Content-Type":"application/json; charset=utf-8"});
    return res.end(JSON.stringify({ok:true,state}));
  }
  res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"});
  res.end("Not Found");
});

server.listen(PORT, HOST, () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(n => n && n.family === "IPv4" && !n.internal).map(n => n.address);
  console.log(`Server running at http://${HOST}:${PORT} (LAN: ${ips.join(", ") || "none"})`);
});
  ]
};
