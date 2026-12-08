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

  // ---------- 👥 Foydalanuvchilar: kim kirdi, kim chiqdi, profil ----------
  const photoCache = new Map();
  async function loadPhoto(uid, big) {
    const k = uid + (big ? "b" : "");
    if (photoCache.has(k)) return photoCache.get(k);
    const p = call("photo", { uid, big: !!big }, true).then((b) => (b instanceof Blob && b.size ? URL.createObjectURL(b) : null));
    photoCache.set(k, p); return p;
  }
  const initials = (n) => esc(String(n || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase());
  const ava = (x, size = 44) => `<span class="ava" data-ava="${x.id}" style="width:${size}px;height:${size}px;font-size:${size * 0.38}px">${initials(x.name)}</span>`;
  async function fillAvatars(root, big) {
    const els = [...root.querySelectorAll("[data-ava]")];
    let i = 0;
    const worker = async () => { while (i < els.length) { const el = els[i++]; const u = await loadPhoto(+el.dataset.ava, big); if (u) el.innerHTML = `<img src="${u}" alt="">`; } };
    await Promise.all([worker(), worker(), worker()]);
  }
  const statusTag = (x) => x.status === "blocked" ? `<span class="tag r">🚪 chiqib ketgan</span>` : Date.now() - x.last < 86400000 ? `<span class="tag g">🟢 faol</span>` : "";
  const srcName = (s) => { s = String(s || ""); return s.startsWith("start:team") ? "jamoa taklifi" : s.startsWith("start:") ? "/start " + s.slice(6) : s === "start" ? "/start" : s === "app" ? "Mini App" : s === "bot" ? "botga yozdi" : s === "old" ? "eski o'yinchi" : s || "—"; };
  const kindTxt = { join: ["🟢", "kirdi"], left: ["🔴", "chiqib ketdi (botni blokladi)"], back: ["🔵", "qaytib keldi"], paid: ["💰", "to'ladi"] };

  async function users() {
    const sb = sub.users || "list";
    m.innerHTML = `<div class="seg">${[["list", "👥 Ro'yxat"], ["feed", "📰 Kim kirdi / chiqdi"], ["log", "📜 Admin jurnali"]].map(([k, n]) => `<button data-sub="${k}" class="${k === sb ? "on" : ""}">${n}</button>`).join("")}</div><div id="ub"><p class="mut">⏳ Yuklanmoqda…</p></div>`;
    const box = $("#ub");
    if (sb === "feed") {
      const kf = sub.feedKind || "";
      const r = await call("feed", { kind: kf || undefined });
      if (r.error) return lock(r);
      box.innerHTML = `<div class="grid">
          <div class="st gold"><small>Bugun kirdi</small><b>+${r.today.join}</b><em>7 kun: +${r.week.join}</em></div>
          <div class="st ${r.today.left ? "warn" : ""}"><small>Bugun chiqdi</small><b>−${r.today.left}</b><em>7 kun: −${r.week.left}</em></div></div>
        <div class="seg" style="margin-top:12px">${[["", "Hammasi"], ["join", "🟢 Kirganlar"], ["left", "🔴 Chiqqanlar"], ["back", "🔵 Qaytganlar"], ["paid", "💰 To'laganlar"]].map(([k, n]) => `<button data-fk="${k}" class="${k === kf ? "on" : ""}">${n}</button>`).join("")}</div>
        <div class="card">${r.rows.length ? r.rows.map((e) => `<div class="urow" data-user="${e.uid}">${ava({ id: e.uid, name: e.name }, 36)}<div style="flex:1;min-width:0"><b>${esc(e.name || "id " + e.uid)}</b>${e.username ? ` <span class="mut small">@${esc(e.username)}</span>` : ""}<br><span class="small">${(kindTxt[e.kind] || ["•", e.kind])[0]} ${(kindTxt[e.kind] || ["", e.kind])[1]}${e.detail && e.kind !== "left" ? ` <span class="mut">· ${esc(e.kind === "join" || e.kind === "back" ? srcName(e.detail) : e.detail)}</span>` : ""}</span></div><span class="mut small" style="text-align:right">${ago(e.at)}<br>${dt(e.at)}</span></div>`).join("") : `<p class="mut">Hali hodisa yo'q.</p>`}</div>`;
      return fillAvatars(box);
    }
    if (sb === "log") {
      const a = await call("audit");
      if (a.error) return lock(a);
      box.innerHTML = `<div class="card">${a.rows.length ? `<ul class="log">${a.rows.map((x) => `<li><b>${esc(x.action)}</b> <span class="mut">${dt(x.at)}</span><br><span class="small">${esc(x.detail)}${x.uid ? ` <span class="mut">(by ${x.uid})</span>` : ""}</span></li>`).join("")}</ul>` : `<p class="mut">Jurnal bo'sh.</p>`}</div>`;
      return;
    }
    const f = sub.filter || "all", q = sub.q || "";
    box.innerHTML = `<div class="row"><input id="q" placeholder="Ism, @username yoki id" value="${esc(q)}" style="flex:3;margin:0"><button class="g" id="go" style="flex:0 0 52px">🔍</button></div>
      <div class="seg" id="uf" style="margin-top:10px"></div><div id="ul"><p class="mut">⏳</p></div>`;
    let offset = 0;
    const load = async (more) => {
      const r = await call("users", { filter: f, q: sub.q || "", offset });
      if (r.error) return lock(r);
      $("#uf").innerHTML = [["all", "Hammasi", r.counts.all], ["new", "🟢 Yangi (24s)", r.counts.new], ["active", "⚡ Faol (24s)", r.counts.active], ["left", "🔴 Chiqqan", r.counts.left], ["paid", "💰 To'lagan", ""]].map(([k, n, c]) => `<button data-uf="${k}" class="${k === f ? "on" : ""}">${n}${c !== "" ? ` <b>${c}</b>` : ""}</button>`).join("");
      const html = r.rows.map((x) => `<div class="urow" data-user="${x.id}">${ava(x)}<div style="flex:1;min-width:0"><b>${esc(x.name)}</b>${x.premium ? " ⭐" : ""}${x.banned ? '<span class="tag r">blok</span>' : ""} ${statusTag(x)}<br><span class="mut small">${x.username ? "@" + esc(x.username) + " · " : ""}${x.pts ? x.pts + " ochko · " : ""}${x.paid ? "💰 " + x.paid + " · " : ""}kirdi ${dt(x.first)}</span></div><span class="mut small" style="text-align:right">${x.status === "blocked" ? "chiqdi<br>" + ago(x.left_at) : ago(x.last)}</span></div>`).join("");
      const ul = $("#ul");
      if (!more) ul.innerHTML = html || `<p class="mut">Topilmadi.</p>`; else { ul.querySelector(".more") && ul.querySelector(".more").remove(); ul.insertAdjacentHTML("beforeend", html); }
      if (r.more) ul.insertAdjacentHTML("beforeend", `<button class="more" style="width:100%;margin-top:8px">Yana ko'rsatish ↓</button>`);
      const mb = ul.querySelector(".more"); if (mb) mb.onclick = () => { offset += 50; load(true); };
      fillAvatars(ul);
    };
    const find = () => { sub.q = $("#q").value.trim(); offset = 0; load(); };
    $("#go").onclick = find; $("#q").onkeydown = (e) => e.key === "Enter" && find();
    load();
  }

  async function profile(uid) {
    const back = tab;
    m.innerHTML = `<p class="mut">⏳ Profil yuklanmoqda…</p>`; scrollTo(0, 0);
    const r = await call("user", { uid });
    if (r.error) { toast(r.error); return users(); }
    const u = r.user, p = r.player || {}, t = r.tg;
    const uname = (t && t.username) || u.username;
    const link = uname ? `https://t.me/${uname}` : `tg://user?id=${u.id}`;
    m.innerHTML = `<button id="pback" style="margin-bottom:12px">‹ Orqaga</button>
      <div class="card" style="text-align:center">
        <div style="display:flex;justify-content:center">${ava({ id: u.id, name: u.name }, 112)}</div>
        <h2 style="margin:10px 0 2px">${esc((t && t.name) || u.name)}${u.premium ? " ⭐" : ""}</h2>
        <div class="mut">${uname ? "@" + esc(uname) + " · " : ""}id <code>${u.id}</code></div>
        ${t && t.bio ? `<p class="small" style="margin:8px 0 0">${esc(t.bio)}</p>` : ""}
        <div style="margin-top:8px">${statusTag(u)}${r.banned ? '<span class="tag r">⛔ bloklangan</span>' : ""}${!t ? '<span class="tag">bot bilan yozishmagan</span>' : ""}</div>
        <button class="g" id="tgopen" style="width:100%;margin-top:12px">✈️ Telegram'da profilini ochish</button>
        ${!uname ? `<p class="mut small">Username yo'q — profil faqat id orqali ochiladi (bot bilan yozishgan bo'lsa ishlaydi).</p>` : ""}
      </div>
      <div class="grid">
        <div class="st"><small>Birinchi kirgan</small><b style="font-size:16px">${u.first ? dt(u.first) : "—"}</b><em>${u.first ? ago(u.first) : ""} · ${esc(srcName(u.src))}</em></div>
        <div class="st ${u.status === "blocked" ? "warn" : ""}"><small>${u.status === "blocked" ? "Chiqib ketgan" : "Oxirgi faollik"}</small><b style="font-size:16px">${dt(u.status === "blocked" ? u.left_at : u.last)}</b><em>${ago(u.status === "blocked" ? u.left_at : u.last)}</em></div>
        <div class="st gold"><small>Ochko</small><b>${p.pts || 0}</b><em>${r.rank ? "#" + r.rank + "-o'rin" : ""}${p.week_pts ? " · hafta " + p.week_pts : ""}</em></div>
        <div class="st"><small>Ochgan ishlar</small><b>${p.solved || 0}</b><em>${r.days} kun kirgan${p.team_name ? " · 👥 " + esc(p.team_name) : ""}</em></div>
      </div>
      <div class="row" style="margin:12px 0"><button data-ban="${u.id}" data-on="${r.banned ? 0 : 1}" class="${r.banned ? "" : "no"}">${r.banned ? "♻️ Blokdan chiqarish" : "⛔ Bloklash"}</button><button data-grant="${u.id}">🎟 Yo'llanma berish</button></div>
      <h2>💰 To'lovlar va sovrinli ishlar</h2>
      <div class="card">${r.entries.length ? `<table><tr><th>Hafta</th><th>To'lov</th><th>Natija</th></tr>${r.entries.map((e) => `<tr><td>${e.week}</td><td>${e.stars ? "⭐ " + e.stars : String(e.charge || "").startsWith("card") ? "💳 karta" : "✋ qo'lda"}<br><span class="mut small">${dt(e.paid_at)}</span></td><td>${e.done ? `<span class="tag g">ochdi · ${e.pts}</span>` : e.attempts >= 3 ? '<span class="tag r">to\'xtadi</span>' : `urinish ${e.attempts}/3`}</td></tr>`).join("")}</table>` : `<p class="mut">To'lov qilmagan.</p>`}
        ${r.receipts.length ? `<p class="small mut" style="margin-top:10px">Cheklar: ${r.receipts.map((c) => `№${c.id} ${c.status === "ok" ? "✅" : c.status === "no" ? "❌" : "⏳"}`).join(" · ")}</p>` : ""}</div>
      <h2>🕓 Tarix</h2>
      <div class="card">${r.events.length ? r.events.map((e) => `<div class="small" style="padding:6px 0;border-bottom:1px solid var(--line)">${(kindTxt[e.kind] || ["•"])[0]} ${(kindTxt[e.kind] || ["", e.kind])[1]}${e.detail && e.kind !== "left" ? " · " + esc(e.kind === "paid" ? e.detail : srcName(e.detail)) : ""} <span class="mut" style="float:right">${dt(e.at)}</span></div>`).join("") : `<p class="mut">Hali hodisa yo'q.</p>`}</div>`;
    $("#pback").onclick = () => views[back]();
    $("#tgopen").onclick = () => { if (uname && tg && tg.openTelegramLink) tg.openTelegramLink(link); else location.href = link; };
    fillAvatars(m, true);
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
    const b = e.target.closest("button,img,[data-user]"); if (!b) return;
    if (b.dataset.t) return go(b.dataset.t);
    const ur = e.target.closest("[data-user]"); if (ur) return profile(+ur.dataset.user);
    if (b.dataset.uf) { sub.filter = b.dataset.uf; return users(); }
    if (b.dataset.fk !== undefined) { sub.feedKind = b.dataset.fk; return users(); }
    if (b.dataset.go) return go(b.dataset.go);
    if (b.dataset.sub) { sub[tab] = b.dataset.sub; return views[tab](); }
    if (b.dataset.ok) return decide(+b.dataset.ok, true);
    if (b.dataset.no) return decide(+b.dataset.no, false);
    if (b.tagName === "IMG" && b.src && !b.closest(".ava")) { const z = document.createElement("div"); z.className = "zoom"; z.innerHTML = `<img src="${b.src}">`; z.onclick = () => z.remove(); document.body.appendChild(z); return; }
    if (b.dataset.ban) {
      const on = b.dataset.on === "1";
      confirmBox(on ? `id ${b.dataset.ban} bloklansinmi? U o'ynay olmaydi va reytingdan chiqadi.` : "Blokdan chiqarilsinmi?").then(async (y) => {
        if (!y) return; const reason = on ? (prompt("Sabab (ixtiyoriy):", "") || "") : "";
        const r = await call("ban", { uid: +b.dataset.ban, on, reason }); toast(r.error || (on ? "⛔ Bloklandi" : "♻️ Blokdan chiqarildi")); if (!r.error) { const g = $("#go"); if (g) g.click(); else if ($("#pback")) profile(+b.dataset.ban); }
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
