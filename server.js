const http = require("http");
const os = require("os");
const { URL } = require("url");

const PORT = 3000;
const HOST = "0.0.0.0";
const LOGIN_PIN = "4827";

const state = {
  profile: {
    fullName: "Vasim Məmmədov Zirəddin",
    phone: "+994 70 628 05 55",
    rawPhone: "0706280555"
  },
  balance: 0.2,
  transactions: [
    { id: 1, dateGroup: "13 dekabr", type: "kb", title: "Kapital Bank ATM", sub: "Nağdlaşdırma", amount: -36.0 },
    { id: 2, dateGroup: "13 dekabr", type: "visa", title: "4098 58•• •••• 2636", sub: "Balans artımı", amount: 37.0 },
    { id: 3, dateGroup: "13 dekabr", type: "kb", title: "Kapital Bank ATM", sub: "Nağdlaşdırma", amount: -30.0 },
    { id: 4, dateGroup: "13 dekabr", type: "visa", title: "4098 58•• •••• 2636", sub: "Balans artımı", amount: 31.0 },
    { id: 5, dateGroup: "13 dekabr", type: "kb", title: "Kapital Bank ATM", sub: "Nağdlaşdırma", amount: -20.0 },
    { id: 6, dateGroup: "13 dekabr", type: "visa", title: "4098 58•• •••• 2636", sub: "Balans artımı", amount: 4.0 },
    { id: 7, dateGroup: "13 dekabr", type: "visa", title: "4169 73•• •••• 9071", sub: "Karta köçürmə", amount: -5.0 }
  ]
};

function getLocalIPs() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === "IPv4" && !net.internal) ips.push(net.address);
    }
  }
  return ips.length ? ips : ["127.0.0.1"];
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function splitMoney(val) {
  const fixed = Number(val || 0).toFixed(2);
  const [whole, frac] = fixed.split(".");
  return { whole, frac };
}

function readBody(req, callback) {
  let raw = "";
  req.on("data", (chunk) => {
    raw += chunk.toString("utf8");
    if (raw.length > 1e6) req.destroy();
  });
  req.on("end", () => callback(raw));
  req.on("error", () => callback(""));
}

function send(res, statusCode, contentType, body) {
  res.writeHead(statusCode, {
    "Content-Type": contentType,
    "Cache-Control": "no-store, no-cache, must-revalidate"
  });
  res.end(body);
}

function getManifest() {
  return JSON.stringify(
    {
      name: "m10",
      short_name: "m10",
      start_url: "/",
      display: "standalone",
      background_color: "#f8f8fa",
      theme_color: "#f8f8fa",
      icons: []
    },
    null,
    2
  );
}

function getMainAppHtml() {
  const { whole, frac } = splitMoney(state.balance);

  const grouped = {};
  state.transactions.forEach((tx) => {
    const g = tx.dateGroup || "13 dekabr";
    if (!grouped[g]) grouped[g] = [];
    grouped[g].push(tx);
  });

  const historyHtml = Object.keys(grouped)
    .map((dateGroup) => {
      const items = grouped[dateGroup]
        .map((tx) => {
          const isPos = tx.amount >= 0;
          const sign = isPos ? "+" : "-";
          const cls = isPos ? "pos" : "neg";
          const icon =
            tx.type === "kb"
              ? `<div class="tx-ico kb">K</div>`
              : `<div class="tx-ico visa">VISA</div>`;
          return `
            <div class="tx-row">
              ${icon}
              <div class="tx-info">
                <div class="tx-title">${escapeHtml(tx.title)}</div>
                <div class="tx-sub">${escapeHtml(tx.sub)}</div>
              </div>
              <div class="tx-amt ${cls}">${sign}${Math.abs(tx.amount).toFixed(2)} ₼</div>
            </div>
          `;
        })
        .join("");
      return `<div class="date-head">${escapeHtml(dateGroup)}</div>${items}`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="az">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#f8f8fa" />
  <link rel="manifest" href="/manifest.json" />
  <title>m10</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif; -webkit-tap-highlight-color: transparent; }
    body { background: #eef0f3; color: #16181d; display: flex; justify-content: center; min-height: 100vh; }
    .app { width: 100%; max-width: 430px; min-height: 100vh; background: #fbfbfd; position: relative; overflow-x: hidden; padding-bottom: 84px; box-shadow: 0 0 40px rgba(0,0,0,0.08); }
    .hidden { display: none !important; }

    /* Auth */
    .auth-wrap { min-height: 100vh; padding: 48px 22px 24px; display: flex; flex-direction: column; justify-content: flex-start; background: #fff; }
    .auth-logo { font-size: 32px; font-weight: 800; color: #16181d; margin-bottom: 8px; letter-spacing: -0.5px; }
    .auth-logo span { color: #00e5a0; }
    .auth-sub { font-size: 14px; color: #6e7381; margin-bottom: 28px; }
    .auth-label { font-size: 13px; font-weight: 600; color: #474c59; margin-bottom: 8px; }
    .auth-input { width: 100%; padding: 15px 16px; border-radius: 16px; border: 1.5px solid #e3e6ed; background: #f7f8fb; font-size: 17px; color: #16181d; outline: none; margin-bottom: 14px; }
    .auth-input:focus { border-color: #6c47ff; background: #fff; }
    .auth-btn { width: 100%; padding: 15px; border: none; border-radius: 16px; background: #16181d; color: #fff; font-size: 16px; font-weight: 700; cursor: pointer; }
    .auth-err { color: #dc2626; font-size: 13px; margin-top: 10px; min-height: 18px; }

    /* Header */
    .topbar { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 10px; }
    .qr-chip { display: flex; align-items: center; gap: 10px; font-size: 15px; font-weight: 600; color: #16181d; cursor: pointer; }
    .qr-circle { width: 38px; height: 38px; border-radius: 50%; background: #f0f2f6; display: flex; align-items: center; justify-content: center; font-size: 16px; }
    .top-actions { display: flex; align-items: center; gap: 12px; }
    .icon-btn { width: 38px; height: 38px; border-radius: 50%; border: none; background: transparent; display: flex; align-items: center; justify-content: center; font-size: 19px; cursor: pointer; color: #16181d; }
    .chat-btn { background: #18e0aa; color: #053328; font-size: 17px; }

    /* Balance card */
    .bal-card { margin: 10px 16px 20px; background: #ffffff; border-radius: 24px; padding: 20px; box-shadow: 0 8px 24px rgba(17, 24, 39, 0.04); }
    .bal-title { font-size: 14px; color: #6e7381; font-weight: 500; margin-bottom: 6px; }
    .bal-num { font-size: 40px; font-weight: 800; letter-spacing: -1px; color: #16181d; margin-bottom: 18px; }
    .bal-num small { font-size: 26px; font-weight: 700; color: #6e7381; }
    .bal-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .act-btn { border: none; border-radius: 999px; background: #f2f1f5; color: #16181d; padding: 14px 10px; font-size: 15px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; }
    .act-btn:active { background: #e6e4ec; }

    /* Sections */
    .sec-head { display: flex; align-items: center; justify-content: space-between; padding: 0 16px; margin: 18px 0 12px; }
    .sec-title { font-size: 20px; font-weight: 800; color: #16181d; letter-spacing: -0.3px; }
    .sec-more { font-size: 14px; font-weight: 600; color: #474c59; }

    /* Quick Payments */
    .quick-row { display: flex; gap: 10px; overflow-x: auto; padding: 0 16px 6px; scrollbar-width: none; }
    .quick-row::-webkit-scrollbar { display: none; }
    .q-card { min-width: 108px; background: #fff; border-radius: 18px; padding: 12px; box-shadow: 0 4px 14px rgba(0,0,0,0.03); }
    .q-ico { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 13px; margin-bottom: 10px; }
    .q-ico.blue { background: #5a94f3; }
    .q-ico.red { background: #d6285a; }
    .q-ico.purp { background: #5c348f; }
    .q-name { font-size: 13px; font-weight: 700; color: #16181d; }
    .q-sub { font-size: 11px; color: #7f8493; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    /* Cards empty */
    .empty-card-text { padding: 0 16px; font-size: 15px; color: #7f8493; margin-bottom: 12px; }
    .add-acc-row { display: flex; align-items: center; gap: 12px; padding: 0 16px; margin-bottom: 20px; }
    .add-plus { width: 42px; height: 42px; border-radius: 14px; background: #f2f1f5; display: flex; align-items: center; justify-content: center; font-size: 22px; color: #16181d; }

    /* Services Grid */
    .srv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 0 16px 20px; }
    .srv-card { background: #fff; border-radius: 20px; padding: 14px; min-height: 116px; display: flex; flex-direction: column; justify-content: space-between; box-shadow: 0 4px 14px rgba(0,0,0,0.03); }
    .srv-title { font-size: 14px; font-weight: 700; color: #16181d; line-height: 1.25; }
    .srv-emo { font-size: 32px; align-self: flex-end; }
    .pill-new { display: inline-block; background: #009c7c; color: #fff; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 999px; margin-top: 6px; }

    /* Payments page */
    .search-box { margin: 8px 16px 14px; background: #fff; border: 1px solid #e6e8ef; border-radius: 14px; padding: 12px 14px; display: flex; align-items: center; gap: 8px; color: #8c91a0; font-size: 15px; }
    .cat-list { padding: 0 16px; display: flex; flex-direction: column; }
    .cat-item { display: flex; align-items: center; justify-content: space-between; padding: 14px 2px; border-bottom: 1px solid #f0f1f5; }
    .cat-left { display: flex; align-items: center; gap: 14px; font-size: 15px; font-weight: 500; color: #16181d; }
    .cat-ico { width: 32px; height: 32px; border-radius: 10px; background: #f2f4f8; display: flex; align-items: center; justify-content: center; font-size: 17px; }
    .cashback { background: #6b4eff; color: #fff; font-size: 11px; font-weight: 700; padding: 4px 9px; border-radius: 999px; }

    /* History */
    .page-title { font-size: 28px; font-weight: 800; padding: 18px 16px 10px; letter-spacing: -0.5px; }
    .date-head { font-size: 18px; font-weight: 700; padding: 12px 16px 8px; color: #16181d; }
    .tx-row { display: flex; align-items: center; gap: 12px; padding: 12px 16px; }
    .tx-ico { width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0; }
    .tx-ico.kb { background: #b51f43; color: #fff; font-size: 18px; }
    .tx-ico.visa { background: #f0f2f7; color: #1a2c80; font-size: 11px; letter-spacing: 0.5px; }
    .tx-info { flex: 1; }
    .tx-title { font-size: 15px; font-weight: 600; color: #16181d; }
    .tx-sub { font-size: 13px; color: #8b90a0; margin-top: 2px; }
    .tx-amt { font-size: 15px; font-weight: 600; }
    .pos { color: #059669; }
    .neg { color: #16181d; }

    /* Profile */
    .prof-phone { padding: 0 16px 16px; font-size: 15px; color: #565b68; }
    .prof-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 0 16px 16px; }
    .prof-card { background: #f1f2f6; border-radius: 20px; padding: 16px; cursor: pointer; }
    .prof-card-ico { width: 42px; height: 42px; border-radius: 50%; background: #6b4eff; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 18px; margin-bottom: 14px; }
    .prof-card-title { font-size: 15px; font-weight: 600; color: #16181d; }
    .menu-group { margin: 0 16px 14px; background: #f2f3f7; border-radius: 22px; overflow: hidden; }
    .menu-row { display: flex; align-items: center; justify-content: space-between; padding: 15px 16px; font-size: 15px; color: #16181d; border-bottom: 1px solid rgba(0,0,0,0.04); }
    .menu-row:last-child { border-bottom: none; }
    .menu-left { display: flex; align-items: center; gap: 12px; }
    .menu-arrow { color: #9ea3b0; font-size: 16px; }
    .logout-box { margin: 0 16px 12px; background: #f2f3f7; border-radius: 18px; padding: 15px 16px; font-size: 15px; color: #16181d; cursor: pointer; }
    .ver-txt { text-align: center; font-size: 13px; color: #8c91a0; margin-bottom: 16px; }

    /* Personal Info Modal */
    .info-modal { position: fixed; inset: 0; background: #fbfbfd; z-index: 55; padding: 18px; overflow-y: auto; }
    .info-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
    .info-top h2 { font-size: 22px; font-weight: 800; }
    .info-close { width: 36px; height: 36px; border-radius: 50%; border: none; background: #eef0f5; font-size: 18px; cursor: pointer; }
    .info-box { background: #fff; border-radius: 20px; padding: 16px; box-shadow: 0 4px 16px rgba(0,0,0,0.04); }
    .info-row { padding: 12px 0; border-bottom: 1px solid #f0f1f5; }
    .info-row:last-child { border-bottom: none; }
    .info-lbl { font-size: 12px; color: #7f8493; margin-bottom: 4px; }
    .info-val { font-size: 16px; font-weight: 600; color: #16181d; }

    /* Bottom nav */
    .bnav { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 430px; height: 70px; background: #ffffff; border-top: 1px solid #eceef2; display: flex; align-items: center; justify-content: space-around; z-index: 30; }
    .bnav-item { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 11px; color: #8c91a0; cursor: pointer; border: none; background: transparent; width: 20%; }
    .bnav-item .ico { font-size: 20px; }
    .bnav-item.active { color: #16181d; font-weight: 700; }

    /* Transfer Sheet */
    .overlay { position: fixed; inset: 0; background: rgba(17, 24, 39, 0.4); z-index: 50; display: flex; justify-content: center; align-items: flex-end; }
    .sheet { width: 100%; max-width: 430px; background: #fff; border-radius: 26px 26px 0 0; padding: 12px 18px 24px; }
    .sheet-bar { width: 38px; height: 4px; border-radius: 99px; background: #d5d8e0; margin: 0 auto 14px; }
    .sheet-row { display: flex; align-items: center; gap: 14px; padding: 12px 0; font-size: 16px; font-weight: 500; color: #16181d; }
    .sh-ico { width: 42px; height: 42px; border-radius: 50%; background: #6b4eff; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 18px; }
    .sh-new { margin-left: auto; background: #26f7bd; color: #052e24; font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; border: 1px solid #052e24; }
    .cancel-btn { width: 100%; margin-top: 14px; padding: 14px; border: none; border-radius: 16px; background: #f2f1f5; font-size: 16px; font-weight: 600; color: #16181d; cursor: pointer; }

    /* Full QR Modal */
    .qr-modal { position: fixed; inset: 0; background: #00ebb0; z-index: 60; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; }
    .qr-close { position: fixed; top: 18px; right: 18px; width: 38px; height: 38px; border-radius: 50%; background: #fff; border: none; font-size: 20px; cursor: pointer; }
    .qr-card { width: 100%; max-width: 310px; background: #fff; border-radius: 26px; padding: 24px 20px; text-align: center; box-shadow: 0 18px 40px rgba(0,0,0,0.08); }
    .qr-card h2 { font-size: 20px; margin-bottom: 16px; }
    .qr-grid { width: 190px; height: 190px; margin: 0 auto 14px; background: repeating-conic-gradient(#111 0% 25%, #fff 0% 50%) 50% / 22px 22px; border: 8px solid #fff; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
    .qr-mid { background: #00ebb0; color: #053328; font-weight: 900; padding: 6px 8px; border-radius: 8px; font-size: 13px; }
    .qr-desc { font-size: 13px; color: #7f8493; line-height: 1.35; }
    .qr-action { width: 100%; max-width: 310px; margin-top: 10px; background: #fff; border: none; border-radius: 14px; padding: 13px 16px; font-size: 15px; font-weight: 600; color: #16181d; }
  </style>
</head>
<body>
  <div class="app">
    <!-- Auth Screen -->
    <div id="authView" class="auth-wrap">
      <div class="auth-logo">m<span>10</span></div>
      <div class="auth-sub">Hesaba daxil olun</div>

      <div id="stepPhone">
        <div class="auth-label">Mobil nömrə</div>
        <input id="phoneInput" class="auth-input" type="tel" value="${escapeHtml(state.profile.rawPhone)}" />
        <button class="auth-btn" onclick="goPinStep()">Davam et</button>
      </div>

      <div id="stepPin" class="hidden">
        <div class="auth-label">PIN kod</div>
        <input id="pinInput" class="auth-input" type="password" inputmode="numeric" maxlength="6" placeholder="••••" />
        <button class="auth-btn" onclick="loginWithPin()">Daxil ol</button>
      </div>

      <div id="authErr" class="auth-err"></div>
    </div>

    <!-- Main App -->
    <div id="mainApp" class="hidden">
      <!-- Tab: Esas -->
      <div id="tab-home">
        <div class="topbar">
          <div class="qr-chip" onclick="openQr()">
            <div class="qr-circle">⊞</div>
            <span>Mənim QR</span>
          </div>
          <div class="top-actions">
            <button class="icon-btn" onclick="toggleBal()">👁</button>
            <button class="icon-btn chat-btn">💬</button>
          </div>
        </div>

        <div class="bal-card">
          <div class="bal-title">m10 balansım</div>
          <div class="bal-num" id="balText">${whole}<small>.${frac} ₼</small></div>
          <div class="bal-actions">
            <button class="act-btn" onclick="openPlus()">+ Artırmaq</button>
            <button class="act-btn" onclick="openSheet()">↗ Köçürmək</button>
          </div>
        </div>

        <div class="sec-head">
          <div class="sec-title">Mənim ödənişlərim</div>
          <div class="sec-more">Hamısı ›</div>
        </div>

        <div class="quick-row">
          <div class="q-card">
            <div class="q-ico blue">📱</div>
            <div class="q-name">Nömrəm</div>
            <div class="q-sub">+99470628...</div>
          </div>
          <div class="q-card">
            <div class="q-ico red">nar</div>
            <div class="q-name">V</div>
            <div class="q-sub">0706280555</div>
          </div>
          <div class="q-card">
            <div class="q-ico purp">α</div>
            <div class="q-name">Azercell</div>
            <div class="q-sub">504266112</div>
          </div>
          <div class="q-card">
            <div class="q-ico purp">α</div>
            <div class="q-name">Azercell</div>
            <div class="q-sub">50513...</div>
          </div>
        </div>

        <div class="sec-head">
          <div class="sec-title">Kartlarım və hesablarım</div>
          <div class="sec-more">Hamısı ›</div>
        </div>
        <div class="empty-card-text">Qoşulmuş hesab yoxdur</div>
        <div class="add-acc-row">
          <div class="add-plus">+</div>
          <div style="font-size:15px;font-weight:600;">Hesab əlavə et</div>
        </div>

        <div class="sec-head">
          <div class="sec-title">Servislərimiz</div>
        </div>
        <div class="srv-grid">
          <div class="srv-card">
            <div class="srv-title">m10-da 50 000₼-dək kredit</div>
            <div class="srv-emo">💸</div>
          </div>
          <div class="srv-card">
            <div class="srv-title">BakıKart</div>
            <div class="srv-emo">🚌</div>
          </div>
          <div class="srv-card">
            <div class="srv-title">Qarajım</div>
            <div class="srv-emo">🚙</div>
          </div>
          <div class="srv-card">
            <div class="srv-title">Beynəlxalq köçürmələr</div>
            <div class="srv-emo">🪙</div>
          </div>
          <div class="srv-card">
            <div class="srv-title">eSim</div>
            <div class="srv-emo">📶</div>
          </div>
          <div class="srv-card">
            <div>
              <div class="srv-title">Rəqəmsal xidmətlər mərkəzi</div>
              <span class="pill-new">Yeni</span>
            </div>
            <div class="srv-emo">🎮</div>
          </div>
        </div>
      </div>

      <!-- Tab: Odenisler -->
      <div id="tab-payments" class="hidden">
        <div class="page-title">Mənim ödənişlərim</div>
        <div class="search-box">🔍 Axtarış</div>
        <div class="cat-list">
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">📱</div>Mobil operatorlar</div><span class="cashback">◆ 1%</span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">🏠</div>Kommunal xidmət</div><span class="cashback">◆ 1%</span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">💳</div>Bank xidmətləri</div><span></span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">🚌</div>BakıKart</div><span></span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">🎮</div>Rəqəmsal xidmətlər mərkəzi</div><span class="pill-new">Yeni</span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">📞</div>Telefon</div><span class="cashback">◆ 1%</span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">🏛</div>Dövlət ödənişləri</div><span></span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">📶</div>İnternet</div><span class="cashback">◆ 1%</span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">☂️</div>Sığorta</div><span></span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">🚍</div>Nəqliyyat</div><span></span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">📄</div>Cərimələr</div><span></span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">🛍</div>Mağazalar şəbəkəsi E-ticarət</div><span></span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">📦</div>Çatdırılma xidməti</div><span></span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">🎟</div>Elanlar və kuponlar</div><span></span></div>
          <div class="cat-item"><div class="cat-left"><div class="cat-ico">🎲</div>Əyləncə</div><span></span></div>
        </div>
      </div>

      <!-- Tab: Tarixce -->
      <div id="tab-history" class="hidden">
        <div class="page-title">Tarixçə</div>
        ${historyHtml}
      </div>

      <!-- Tab: Profil -->
      <div id="tab-profile" class="hidden">
        <div class="page-title">Profil</div>
        <div class="prof-phone">${escapeHtml(state.profile.phone)}</div>
        <div class="prof-cards">
          <div class="prof-card" onclick="openInfo()">
            <div class="prof-card-ico">👤</div>
            <div class="prof-card-title">Məlumatlarım</div>
          </div>
          <div class="prof-card" onclick="openQr()">
            <div class="prof-card-ico">⊞</div>
            <div class="prof-card-title">Mənim QR</div>
          </div>
        </div>

        <div class="menu-group">
          <div class="menu-row"><div class="menu-left">⚙️ <span>Tənzimləmələr</span></div><span class="menu-arrow">›</span></div>
          <div class="menu-row"><div class="menu-left">📄 <span>Sənədlər</span></div><span class="menu-arrow">›</span></div>
          <div class="menu-row"><div class="menu-left">% <span>Tariflər və limitlər</span></div><span class="menu-arrow">›</span></div>
          <div class="menu-row"><div class="menu-left">🧾 <span>Hesabdan çıxarış</span></div><span class="menu-arrow">›</span></div>
          <div class="menu-row"><div class="menu-left">🏛 <span>Açıq bankçılıq</span></div><span class="menu-arrow">›</span></div>
          <div class="menu-row"><div class="menu-left">🎧 <span>Əlaqə</span></div><span class="menu-arrow">›</span></div>
          <div class="menu-row"><div class="menu-left">🇦🇿 <span>Dil<br><small style="color:#8c91a0">Azərbaycan</small></span></div><span class="menu-arrow">›</span></div>
          <div class="menu-row"><div class="menu-left">💠 <span>PashaPay-də karyera</span></div><span class="menu-arrow">›</span></div>
        </div>

        <div class="logout-box" onclick="logout()">m10-dan çıxmaq</div>
        <div class="ver-txt">Versiya m10 1.475.3</div>
      </div>

      <!-- Bottom Navigation -->
      <div class="bnav">
        <button class="bnav-item active" onclick="switchTab('home', this)"><span class="ico">⌂</span><span>Əsas</span></button>
        <button class="bnav-item" onclick="switchTab('payments', this)"><span class="ico">▣</span><span>Ödənişlər</span></button>
        <button class="bnav-item" onclick="openQr()"><span class="ico">⊞</span><span>Bir Pay QR</span></button>
        <button class="bnav-item" onclick="switchTab('history', this)"><span class="ico">◷</span><span>Tarixçə</span></button>
        <button class="bnav-item" onclick="switchTab('profile', this)"><span class="ico">♙</span><span>Profil</span></button>
      </div>
    </div>

    <!-- Personal Info View -->
    <div id="infoModal" class="info-modal hidden">
      <div class="info-top">
        <h2>Məlumatlarım</h2>
        <button class="info-close" onclick="closeInfo()">✕</button>
      </div>
      <div class="info-box">
        <div class="info-row">
          <div class="info-lbl">Ad, Soyad, Ata adı</div>
          <div class="info-val">${escapeHtml(state.profile.fullName)}</div>
        </div>
        <div class="info-row">
          <div class="info-lbl">Mobil nömrə</div>
          <div class="info-val">${escapeHtml(state.profile.phone)}</div>
        </div>
      </div>
    </div>

    <!-- Transfer Sheet -->
    <div id="transferSheet" class="overlay hidden" onclick="if(event.target===this)closeSheet()">
      <div class="sheet">
        <div class="sheet-bar"></div>
        <div class="sheet-row"><div class="sh-ico">↗</div><span>m10-a köçürmə</span></div>
        <div class="sheet-row"><div class="sh-ico">▭</div><span>Bank kartına köçürmə</span></div>
        <div class="sheet-row"><div class="sh-ico">↓</div><span>Pul sorğusu göndər</span><span class="sh-new">NEW</span></div>
        <div class="sheet-row"><div class="sh-ico">🌐</div><span>Beynəlxalq pul köçürmələri</span></div>
        <button class="cancel-btn" onclick="closeSheet()">İmtina</button>
      </div>
    </div>

    <!-- Fullscreen QR -->
    <div id="qrModal" class="qr-modal hidden">
      <button class="qr-close" onclick="closeQr()">✕</button>
      <div class="qr-card">
        <h2>Mənim QR</h2>
        <div class="qr-grid"><div class="qr-mid">m10</div></div>
        <div class="qr-desc">Kodu oxutmaq üçün göstərin və pul köçürməsini əldə edin</div>
      </div>
      <button class="qr-action">Paylaşmaq</button>
      <button class="qr-action">Yadda saxla</button>
    </div>
  </div>

  <script>
    const PIN = "${LOGIN_PIN}";
    let balHidden = false;
    const origBal = "${whole}<small>.${frac} ₼</small>";

    function goPinStep() {
      const p = document.getElementById("phoneInput").value.trim();
      const err = document.getElementById("authErr");
      if (!p) { err.textContent = "Mobil nömrəni daxil edin"; return; }
      err.textContent = "";
      document.getElementById("stepPhone").classList.add("hidden");
      document.getElementById("stepPin").classList.remove("hidden");
      document.getElementById("pinInput").focus();
    }
    function loginWithPin() {
      const v = document.getElementById("pinInput").value.trim();
      const err = document.getElementById("authErr");
      if (v === PIN) {
        err.textContent = "";
        document.getElementById("authView").classList.add("hidden");
        document.getElementById("mainApp").classList.remove("hidden");
      } else {
        err.textContent = "PIN kod yanlışdır";
      }
    }
    function logout() {
      document.getElementById("pinInput").value = "";
      document.getElementById("stepPin").classList.add("hidden");
      document.getElementById("stepPhone").classList.remove("hidden");
      document.getElementById("mainApp").classList.add("hidden");
      document.getElementById("authView").classList.remove("hidden");
    }
    function toggleBal() {
      balHidden = !balHidden;
      document.getElementById("balText").innerHTML = balHidden ? "•••• ₼" : origBal;
    }
    function openInfo() { document.getElementById("infoModal").classList.remove("hidden"); }
    function closeInfo() { document.getElementById("infoModal").classList.add("hidden"); }
    function openSheet() { document.getElementById("transferSheet").classList.remove("hidden"); }
    function closeSheet() { document.getElementById("transferSheet").classList.add("hidden"); }
    function openQr() { document.getElementById("qrModal").classList.remove("hidden"); }
    function closeQr() { document.getElementById("qrModal").classList.add("hidden"); }
    function openPlus() {}
    function switchTab(name, el) {
      ["home", "payments", "history", "profile"].forEach((t) => {
        document.getElementById("tab-" + t).classList.add("hidden");
      });
      document.getElementById("tab-" + name).classList.remove("hidden");
      document.querySelectorAll(".bnav-item").forEach((b) => b.classList.remove("active"));
      if (el) el.classList.add("active");
      window.scrollTo(0, 0);
    }
    document.getElementById("pinInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") loginWithPin();
    });
  </script>
</body>
</html>`;
}

function getAdminHtml(msg = "") {
  return `<!DOCTYPE html>
<html lang="az">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>İdarəetmə</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { background: #10131a; color: #f4f6fa; padding: 20px; display: flex; justify-content: center; }
    .box { width: 100%; max-width: 460px; background: #191e29; border: 1px solid #2b3242; border-radius: 20px; padding: 22px; }
    h1 { font-size: 20px; margin-bottom: 6px; }
    .sub { font-size: 13px; color: #94a3b8; margin-bottom: 18px; }
    .msg { background: rgba(16,185,129,0.16); border: 1px solid rgba(16,185,129,0.4); color: #6ee7b7; padding: 10px 12px; border-radius: 12px; margin-bottom: 14px; font-size: 13px; }
    label { display: block; font-size: 13px; color: #cbd5e1; margin: 12px 0 6px; }
    input { width: 100%; padding: 11px 12px; border-radius: 12px; border: 1px solid #333c50; background: #0f131b; color: #fff; font-size: 14px; }
    button { width: 100%; margin-top: 14px; padding: 12px; border: none; border-radius: 12px; background: #6b4eff; color: #fff; font-size: 14px; font-weight: 700; cursor: pointer; }
    hr { border: none; border-top: 1px solid #2b3242; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="box">
    <h1>İdarəetmə Paneli</h1>
    <div class="sub">Cari balans: <strong>${Number(state.balance).toFixed(2)} ₼</strong></div>
    ${msg ? `<div class="msg">${escapeHtml(msg)}</div>` : ""}

    <form method="POST" action="/admin/balance">
      <label>Ad, Soyad, Ata adı</label>
      <input type="text" name="fullName" value="${escapeHtml(state.profile.fullName)}" />
      <label>Mobil nömrə</label>
      <input type="text" name="phone" value="${escapeHtml(state.profile.phone)}" />
      <label>Yeni balans (₼)</label>
      <input type="number" step="0.01" name="balance" value="${Number(state.balance).toFixed(2)}" />
      <button type="submit">Yadda saxla</button>
    </form>

    <hr />

    <form method="POST" action="/admin/tx">
      <label>Əməliyyat adı</label>
      <input type="text" name="title" placeholder="Kapital Bank ATM" />
      <label>Alt yazı</label>
      <input type="text" name="sub" placeholder="Balans artımı" />
      <label>Məbləğ</label>
      <input type="number" step="0.01" name="amount" placeholder="10.00" />
      <button type="submit">Tarixçəyə əlavə et</button>
    </form>
  </div>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  const parsed = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const path = parsed.pathname;

  if (path === "/manifest.json") return send(res, 200, "application/manifest+json; charset=utf-8", getManifest());
  if (path === "/" && req.method === "GET") return send(res, 200, "text/html; charset=utf-8", getMainAppHtml());
  if (path === "/admin" && req.method === "GET") return send(res, 200, "text/html; charset=utf-8", getAdminHtml());

  if (path === "/admin/balance" && req.method === "POST") {
    return readBody(req, (raw) => {
      const p = new URLSearchParams(raw);
      const fullName = (p.get("fullName") || "").trim();
      const phone = (p.get("phone") || "").trim();
      const bal = Number(p.get("balance"));
      if (fullName) state.profile.fullName = fullName;
      if (phone) {
        state.profile.phone = phone;
        state.profile.rawPhone = phone.replace(/\D/g, "").slice(-10);
      }
      if (Number.isFinite(bal) && bal >= 0) {
        state.balance = Number(bal.toFixed(2));
      }
      return send(res, 200, "text/html; charset=utf-8", getAdminHtml("Yeniləndi"));
    });
  }

  if (path === "/admin/tx" && req.method === "POST") {
    return readBody(req, (raw) => {
      const p = new URLSearchParams(raw);
      const title = (p.get("title") || "").trim();
      const sub = (p.get("sub") || "").trim();
      const amount = Number(p.get("amount"));
      if (title && Number.isFinite(amount)) {
        state.transactions.unshift({
          id: Date.now(),
          dateGroup: "13 dekabr",
          type: title.toLowerCase().includes("kapital") ? "kb" : "visa",
          title,
          sub: sub || (amount >= 0 ? "Balans artımı" : "Ödəniş"),
          amount: Number(amount.toFixed(2))
        });
      }
      return send(res, 200, "text/html; charset=utf-8", getAdminHtml("Əməliyyat əlavə edildi"));
    });
  }

  return send(res, 404, "text/plain; charset=utf-8", "Tapılmadı");
});

server.listen(PORT, HOST, () => {
  const ips = getLocalIPs();
  console.log(`SERVER READY ON PORT ${PORT}`);
  ips.forEach((ip) => {
    console.log(`http://${ip}:${PORT}`);
  });
});