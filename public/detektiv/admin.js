// IZ — admin panel. Hamma ma'lumot serverda admin Telegram akkaunti tekshirilgandan keyin beriladi.
(() => {
  const tg = window.Telegram && Telegram.WebApp;
  if (tg) { tg.ready(); tg.expand(); try { tg.setHeaderColor("#0d0f14"); tg.setBackgroundColor("#0d0f14"); } catch (e) {} }
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const API = (LOCAL && localStorage.getItem("iz_api")) || "https://iz-detektiv-bot.sirli-davra.workers.dev";
  const initData = () => (tg && tg.initData) || (LOCAL && localStorage.getItem("iz_test_init")) || "";
  const $ = (s) => document.querySelector(s);
  const m = $("#m");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sum = (n) => (+n || 0).toLocaleString("ru-RU").replace(/,/g, " ");
  const dt = (t) => (t ? new Date(+t).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—");
  const ago = (t) => { const s = (Date.now() - t) / 1000; return s < 60 ? "hozir" : s < 3600 ? Math.floor(s / 60) + " daq oldin" : s < 86400 ? Math.floor(s / 3600) + " soat oldin" : Math.floor(s / 86400) + " kun oldin"; };
  let tab = "stats", sub = {};
  const blobs = [];

  function toast(t) { const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
  const haptic = (t) => { try { tg && tg.HapticFeedback.notificationOccurred(t); } catch (e) {} };
  async function call(action, extra = {}, raw = false) {
    try {
      const r = await fetch(API + "/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...extra, action, initData: initData() }) });
      if (raw) return r.headers.get("Content-Type").includes("json") ? r.json() : r.blob();
      return await r.json();
    } catch (e) { return { error: "Internet bilan muammo." }; }
  }
  const confirmBox = (text) => new Promise((res) => (tg && tg.showConfirm ? tg.showConfirm(text, res) : res(confirm(text))));
  const lock = (r) => {
    m.innerHTML = r.error === "forbidden" ? `<div class="lock"><b>⛔</b><h2>Ruxsat yo'q</h2><p class="mut">Bu panel faqat admin uchun. Urinish jurnalga yozildi.</p></div>`
      : r.error === "auth" ? `<div class="lock"><b>🔐</b><h2>Telegram orqali oching</h2><p class="mut">Panel faqat botdagi /admin tugmasi orqali ochiladi. Sessiya 12 soat amal qiladi — muddati o'tgan bo'lsa, botda /admin ni qayta bosing.</p></div>`
      : `<p class="mut">⚠️ ${esc(r.error)}</p>`;
  };

  // ---------- 📊 Statistika ----------
  async function stats() {
    const r = await call("stats");
    if (r.error) return lock(r);
    $("#wk").textContent = "hafta " + r.week;
    setBadge(r.receipts.pending);
    const left = Math.max(0, r.ends - Date.now()), d = Math.floor(left / 86400000), h = Math.floor((left % 86400000) / 3600000);
    const mx = Math.max(1, ...r.weeks.map((w) => w.n));
    const V = r.visitors, I = r.income, vmx = Math.max(1, ...V.series.map((x) => x.tg + x.site));
    const gr = V.growth == null ? "" : `<span style="color:${V.growth >= 0 ? "var(--ok)" : "var(--bad)"}">${V.growth >= 0 ? "▲" : "▼"} ${Math.abs(V.growth)}%</span>`;
    const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
    const people = `
      <h2>👥 Foydalanuvchilar <span class="mut small">(${V.since} dan beri)</span></h2>
      <div class="grid">
        <div class="st gold"><small>Jami odam</small><b>${V.total}</b><em>bugun ${V.today} · kecha ${V.yesterday}</em></div>
        <div class="st"><small>O'sish (7 kun, yangi)</small><b>+${V.new7} ${gr}</b><em>oldingi 7 kun: +${V.newPrev7}</em></div>
        <div class="st"><small>✈️ Telegram'da</small><b>${V.tg}</b><em>bugun ${V.todayTg} · ${pct(V.tgBack, V.tg)}% qaytib keladi</em></div>
        <div class="st"><small>🌐 Saytda</small><b>${V.site}</b><em>bugun ${V.todaySite} · ${pct(V.siteBack, V.site)}% qaytib keladi</em></div>
      </div>
      <div class="card"><div class="row small mut" style="justify-content:space-between"><span>Oxirgi 14 kun — kunlik odamlar</span><span><b style="color:var(--blue)">■</b> Telegram <b style="color:var(--gold)">■</b> Sayt</span></div>
        <div style="display:flex;align-items:flex-end;gap:3px;height:110px;margin-top:10px">${V.series.map((x) => `<div title="${x.day}: TG ${x.tg}, sayt ${x.site}, yangi ${x.newTg + x.newSite}" style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%"><span style="font-size:9px;text-align:center;color:var(--mut)">${x.tg + x.site || ""}</span><i style="background:var(--gold);height:${(x.site / vmx) * 90}px;border-radius:3px 3px 0 0"></i><i style="background:var(--blue);height:${(x.tg / vmx) * 90}px"></i></div>`).join("")}</div>
        <div class="row small mut" style="justify-content:space-between;margin-top:4px"><span>${V.series[0].day.slice(5)}</span><span>bugun</span></div></div>
      <h2>💰 Daromad (barcha vaqt)</h2>
      <div class="grid">
        <div class="st gold"><small>Jami tushum</small><b>${sum(I.total)}</b><em>so'm</em></div>
        <div class="st ${I.net < 0 ? "warn" : "gold"}"><small>Sof foyda</small><b>${sum(I.net)}</b><em>sovrinlar: −${sum(I.prizes)}</em></div>
        <div class="st"><small>💳 Karta</small><b>${sum(I.card)}</b><em>so'm</em></div>
        <div class="st"><small>⭐ Stars</small><b>${I.stars} ⭐</b><em>≈ ${sum(I.starsSum)} so'm${I.manual ? ` · ✋ qo'lda ${sum(I.manual)}` : ""}</em></div>
      </div>
      <h2>🎮 Qanday o'ynashyapti</h2>
      <div class="grid">
        <div class="st"><small>O'rtacha ochilgan ish</small><b>${r.avgSolved}</b><em>har bir o'yinchiga</em></div>
        <div class="st"><small>Pullik qatnashish</small><b>${pct(r.thisWeek.entries, r.weekPlayers)}%</b><em>shu hafta faollardan</em></div>
      </div>`;
    m.innerHTML = `
      ${r.receipts.pending ? `<div class="card" style="border-color:#5c2a27"><b>🧾 ${r.receipts.pending} ta chek tasdiqlashni kutmoqda</b><p class="mut small">Kartangizga pul tushganini tekshirib, tasdiqlang.</p><button class="g" data-go="receipts" style="width:100%">Cheklarni ko'rish ›</button></div>` : ""}
      ${people}
      <h2>🏆 Shu hafta — «${esc(r.caseTitle)}»</h2>
      <div class="grid">
        <div class="st gold"><small>Yo'llanmalar</small><b>${r.thisWeek.entries}</b><em>💳 ${r.thisWeek.card} karta · ⭐ ${r.thisWeek.starsN} Stars</em></div>
        <div class="st gold"><small>Tushum (taxminan)</small><b>${sum(r.thisWeek.sum)}</b><em>so'm · ⭐ ${r.thisWeek.stars} Stars</em></div>
        <div class="st"><small>Ishni ochganlar</small><b>${r.thisWeek.done}</b><em>${r.thisWeek.entries ? Math.round((r.thisWeek.done / r.thisWeek.entries) * 100) : 0}% yo'llanma egalaridan</em></div>
        <div class="st"><small>Hafta tugashiga</small><b>${d}k ${h}s</b><em>Sovrin: ${sum(r.prize)} so'm</em></div>
      </div>
      <h2>👥 O'yinchilar</h2>
      <div class="grid">
        <div class="st"><small>Jami o'yinchilar</small><b>${r.players}</b><em>${r.teams} ta jamoa</em></div>
        <div class="st"><small>Faol (24 soat)</small><b>${r.active24}</b><em>7 kun: ${r.active7}</em></div>
        <div class="st"><small>Ochilgan ishlar</small><b>${r.solved}</b><em>jami ochko: ${sum(r.ptsTotal)}</em></div>
        <div class="st ${r.bans ? "warn" : ""}"><small>Bloklanganlar</small><b>${r.bans}</b><em>cheklar: ✅ ${r.receipts.ok} · ❌ ${r.receipts.no}</em></div>
      </div>
      <h2>💰 Barcha vaqt</h2>
      <div class="grid">
        <div class="st"><small>Yo'llanmalar</small><b>${r.allTime.entries}</b><em>💳 ${r.allTime.card} · ⭐ ${r.allTime.stars} Stars</em></div>
        <div class="st"><small>Tushum (taxminan)</small><b>${sum(r.allTime.sum)}</b><em>so'm</em></div>
      </div>
      <h2>📈 Haftalar bo'yicha</h2>
      <div class="card">${r.weeks.length ? r.weeks.map((w) => `<div style="margin-bottom:10px"><div class="row" style="justify-content:space-between"><span>${w.week}</span><span class="mut" style="text-align:right">${w.n} yo'llanma · ${w.d || 0} ochgan</span></div><div class="bar"><i style="width:${(w.n / mx) * 100}%"></i></div></div>`).join("") : `<p class="mut">Hali yo'llanma yo'q.</p>`}</div>
      <h2>🥇 G'oliblar</h2>
      <div class="card">${r.winners.length ? `<table><tr><th>Hafta</th><th>G'olib</th><th>Ochko</th><th>Qatn.</th></tr>${r.winners.map((w) => `<tr><td>${w.week}</td><td>${w.uid ? esc(w.name) + `<br><span class="mut small">id ${w.uid}</span>` : `<span class="mut">yo'q</span>`}</td><td class="n">${w.pts}</td><td class="n">${w.players}</td></tr>`).join("")}</table>` : `<p class="mut">G'oliblar har dushanba 00:05 da aniqlanadi.</p>`}</div>`;
  }

  // ---------- 🧾 Cheklar ----------
  async function receipts() {
    const st = sub.receipts || "pending";
    m.innerHTML = `<div class="seg">${[["pending", "⏳ Kutilmoqda"], ["ok", "✅ Tasdiqlangan"], ["no", "❌ Rad etilgan"]].map(([k, n]) => `<button data-sub="${k}" class="${k === st ? "on" : ""}">${n}</button>`).join("")}</div><div id="rl"><p class="mut">⏳ Yuklanmoqda…</p></div>`;
    const r = await call("receipts", { status: st });
    if (r.error) return lock(r);
    if (st === "pending") setBadge(r.rows.length);
    const box = $("#rl");
    if (!r.rows.length) { box.innerHTML = `<p class="mut">${st === "pending" ? "🎉 Kutilayotgan chek yo'q." : "Bo'sh."}</p>`; return; }
    box.innerHTML = r.rows.map((x) => `<div class="card rc" id="rc${x.id}">
      <div class="meta"><div><b>${esc(x.name)}</b>${x.username ? ` <a href="https://t.me/${esc(x.username)}" style="color:var(--blue)">@${esc(x.username)}</a>` : ""}<br>id <code>${x.uid}</code> · №${x.id}</div><div style="text-align:right">${dt(x.created)}<br>${ago(x.created)}</div></div>
      ${x.has ? `<p class="small"><span class="tag g">bu hafta yo'llanmasi bor</span></p>` : ""}${x.tries > 1 ? `<p class="small"><span class="tag y">jami ${x.tries} ta chek yuborgan</span></p>` : ""}
      <img data-file="${x.id}" alt="chek №${x.id}">
      <p class="small mut">Kutilgan summa: <b style="color:var(--gold)">10 000 so'm</b>. Kartangizdagi tushumni tekshiring — chek soxta bo'lishi mumkin.</p>
      ${st === "pending" ? `<div class="row"><button class="no" data-no="${x.id}">❌ Rad etish</button><button class="ok" data-ok="${x.id}">✅ Tasdiqlash</button></div>` : `<p class="small">${st === "ok" ? "✅ Tasdiqlangan" : "❌ Rad etilgan"} — ${dt(x.decided)}${x.note ? " · " + esc(x.note) : ""}</p>`}
    </div>`).join("");
    for (const img of box.querySelectorAll("img[data-file]")) {
      const b = await call("file", { id: +img.dataset.file }, true);
      if (b instanceof Blob) { const u = URL.createObjectURL(b); blobs.push(u); if (b.type === "application/pdf") img.outerHTML = `<a class="btn" href="${u}" target="_blank">📄 PDF chekni ochish</a>`; else img.src = u; }
      else img.alt = "Rasmni yuklab bo'lmadi";
    }
  }
  async function decide(id, ok) {
    let note = "";
    if (!ok) { note = (prompt("Rad etish sababi (o'yinchiga yuboriladi, ixtiyoriy):", "Pul tushmagan") || "").trim(); }
    else if (!(await confirmBox(`Chek №${id}: kartangizga 10 000 so'm tushganini tekshirdingizmi? Tasdiqlansa, sovrinli ish ochiladi.`))) return;
    const r = await call("decide", { id, ok, note });
    if (r.error) { haptic("error"); return toast(r.error); }
    haptic("success"); toast(ok ? "✅ Tasdiqlandi — o'yinchiga ish ochildi" + (r.note ? ". " + r.note : "") : "❌ Rad etildi, o'yinchiga xabar yuborildi");
    const el = $("#rc" + id); if (el) el.remove();
    const left = document.querySelectorAll(".rc").length; setBadge(left);
    if (!left) $("#rl").innerHTML = `<p class="mut">🎉 Kutilayotgan chek yo'q.</p>`;
  }

  // ---------- 🏆 Reyting ----------
  async function top() {
    const sc = sub.top || "all";
    m.innerHTML = `<div class="seg">${[["all", "Umumiy"], ["week", "Haftalik"], ["prize", "🏆 Sovrinli ish"]].map(([k, n]) => `<button data-sub="${k}" class="${k === sc ? "on" : ""}">${n}</button>`).join("")}</div><div id="tl"><p class="mut">⏳ Yuklanmoqda…</p></div>`;
    const r = await call("top", { scope: sc });
    if (r.error) return lock(r);
    const box = $("#tl");
    if (!r.rows.length) { box.innerHTML = `<p class="mut">Bo'sh.</p>`; return; }
    box.innerHTML = sc === "prize"
      ? `<div class="card"><table><tr><th>#</th><th>O'yinchi</th><th>Holat</th><th>Ochko</th></tr>${r.rows.map((x, i) => `<tr><td>${x.done ? i + 1 : "—"}</td><td>${esc(x.name)}${x.banned ? '<span class="tag r">blok</span>' : ""}<br><span class="mut small">id ${x.id} · ${x.stars ? "⭐ " + x.stars : String(x.charge || "").startsWith("card") ? "💳 karta" : "✋ qo'lda"} · var ${x.variant}</span></td><td>${x.done ? `<span class="tag g">ochdi</span><br><span class="mut small">${dt(x.solved_at)}</span>` : x.attempts >= 3 ? '<span class="tag r">to\'xtadi</span>' : `<span class="tag">urinish ${x.attempts}/3</span>`}</td><td class="n">${x.done ? x.pts : ""}</td></tr>`).join("")}</table></div>`
      : `<div class="card"><table><tr><th>#</th><th>O'yinchi</th><th>Ish</th><th>Ochko</th></tr>${r.rows.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.name)}${x.banned ? '<span class="tag r">blok</span>' : ""}<br><span class="mut small">id ${x.id}${x.team ? " · 👥 " + esc(x.team) : ""} · ${ago(x.updated)}</span></td><td class="n">${x.solved}</td><td class="n">${x.pts}</td></tr>`).join("")}</table></div>`;
  }

  // ---------- 👤 O'yinchilar (qidirish, blok, qo'lda yo'llanma) ----------
  async function users() {
    m.innerHTML = `<label>Ism yoki Telegram id bo'yicha qidirish</label><div class="row"><input id="q" placeholder="masalan: Aziz yoki 123456789" style="flex:3"><button class="g" id="go">🔍</button></div><div id="ul"></div>
      <h2>📜 Admin jurnali</h2><div id="au" class="card"><p class="mut">⏳</p></div>`;
    const find = async () => {
      const r = await call("find", { q: $("#q").value });
      if (r.error) return lock(r);
      $("#ul").innerHTML = r.rows.length ? r.rows.map((x) => `<div class="card"><div class="row" style="justify-content:space-between"><div><b>${esc(x.name)}</b>${x.banned ? '<span class="tag r">bloklangan</span>' : ""}<br><span class="mut small">id ${x.id} · ${x.pts} ochko · ${x.solved} ish · ${ago(x.updated)}</span></div></div>
        <div class="row" style="margin-top:10px"><button data-ban="${x.id}" data-on="${x.banned ? 0 : 1}" class="${x.banned ? "" : "no"}">${x.banned ? "♻️ Blokdan chiqarish" : "⛔ Bloklash"}</button><button data-grant="${x.id}">🎟 Yo'llanma berish</button></div></div>`).join("") : `<p class="mut">Topilmadi.</p>`;
    };
    $("#go").onclick = find; $("#q").onkeydown = (e) => e.key === "Enter" && find();
    const a = await call("audit");
    if (!a.error) $("#au").innerHTML = a.rows.length ? `<ul class="log">${a.rows.map((x) => `<li><b>${esc(x.action)}</b> <span class="mut">${dt(x.at)}</span><br><span class="small">${esc(x.detail)}${x.uid ? ` <span class="mut">(by ${x.uid})</span>` : ""}</span></li>`).join("")}</ul>` : `<p class="mut">Jurnal bo'sh.</p>`;
  }

  // ---------- ⚙️ Sozlamalar ----------
  async function settings() {
    const r = await call("settings");
    if (r.error) return lock(r);
    m.innerHTML = `<div class="card"><h2 style="margin-top:0">💳 To'lov kartasi</h2>
      <p class="mut small">O'yinchilar botda /tolov bosganda shu karta ko'rsatiladi. Ular 10 000 so'm o'tkazib, chekni botga yuboradi — chek sizga keladi.</p>
      <label>Karta raqami (16 xona)</label><input id="card" inputmode="numeric" autocomplete="off" placeholder="8600 0000 0000 0000" value="${esc(r.card)}">
      <label>Karta egasi (ixtiyoriy)</label><input id="cname" autocomplete="off" placeholder="Ism F." value="${esc(r.card_name)}">
      <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="soff" style="width:auto;margin:0" ${r.stars_off ? "checked" : ""}> Telegram Stars to'lovini o'chirish</label>
      <button class="g" id="save" style="width:100%;margin-top:12px">💾 Saqlash</button></div>
      <div class="card"><h2 style="margin-top:0">🛡 Xavfsizlik</h2><ul class="small mut" style="padding-left:18px;margin:0">
      <li>Panel faqat sizning Telegram akkauntingiz bilan ochiladi; boshqalar urinishi jurnalga yoziladi.</li>
      <li>Sessiya 12 soat amal qiladi, keyin botda /admin ni qayta bosing.</li>
      <li>Cheklar faqat shu panel orqali ko'rinadi (bot tokeni hech qayerda ochilmaydi).</li>
      <li>Har bir tasdiqlash, rad etish, blok va sozlama o'zgarishi jurnalda saqlanadi.</li>
      <li>Sovrinli ish javoblarini server tekshiradi — o'yinchi javobni ko'chirib ololmaydi.</li></ul></div>`;
    $("#save").onclick = async () => {
      const s = await call("settings", { set: true, card: $("#card").value, card_name: $("#cname").value, stars_off: $("#soff").checked });
      if (s.error) { haptic("error"); return toast(s.error); }
      haptic("success"); toast("✅ Saqlandi");
    };
  }

  function setBadge(n) { const b = $("#pc"); b.hidden = !n; b.textContent = n; }
  const views = { stats, receipts, top, users, settings };
  function go(t) {
    tab = t; blobs.splice(0).forEach((u) => URL.revokeObjectURL(u));
    document.querySelectorAll("#nav button").forEach((b) => b.classList.toggle("on", b.dataset.t === t));
    m.innerHTML = `<p class="mut">⏳ Yuklanmoqda…</p>`; scrollTo(0, 0); views[t]();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button,img"); if (!b) return;
    if (b.dataset.t) return go(b.dataset.t);
    if (b.dataset.go) return go(b.dataset.go);
    if (b.dataset.sub) { sub[tab] = b.dataset.sub; return views[tab](); }
    if (b.dataset.ok) return decide(+b.dataset.ok, true);
    if (b.dataset.no) return decide(+b.dataset.no, false);
    if (b.tagName === "IMG" && b.src) { const z = document.createElement("div"); z.className = "zoom"; z.innerHTML = `<img src="${b.src}">`; z.onclick = () => z.remove(); document.body.appendChild(z); return; }
    if (b.dataset.ban) {
      const on = b.dataset.on === "1";
      confirmBox(on ? `id ${b.dataset.ban} bloklansinmi? U o'ynay olmaydi va reytingdan chiqadi.` : "Blokdan chiqarilsinmi?").then(async (y) => {
        if (!y) return; const reason = on ? (prompt("Sabab (ixtiyoriy):", "") || "") : "";
        const r = await call("ban", { uid: +b.dataset.ban, on, reason }); toast(r.error || (on ? "⛔ Bloklandi" : "♻️ Blokdan chiqarildi")); if (!r.error) $("#go").click();
      });
    }
    if (b.dataset.grant) confirmBox(`id ${b.dataset.grant} ga bu hafta yo'llanmasi qo'lda berilsinmi? (Masalan, naqd to'lagan bo'lsa)`).then(async (y) => {
      if (!y) return; const r = await call("grant", { uid: +b.dataset.grant }); toast(r.error || "🎟 Yo'llanma berildi, o'yinchiga xabar ketdi");
    });
  });
  $("#refresh").onclick = () => go(tab);
  go(location.hash === "#receipts" ? "receipts" : "stats");
  setInterval(() => { if (tab === "stats" && !document.hidden) stats(); }, 60000);
})();
