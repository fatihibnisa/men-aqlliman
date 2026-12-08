// =====================================================
//  IZ — detektiv o'yini (Mini App + sayt)
// =====================================================
import { CASES, COST, LAB_TYPES, RANKS, PLACES, POS } from "./cases.js?v=3";

const tg = window.Telegram && window.Telegram.WebApp;
try { tg && tg.ready(); tg && tg.expand(); tg && tg.setHeaderColor && tg.setHeaderColor("#0b0f17"); } catch (e) {}

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const MAP = window.IMGMAP || {};
const img = (k) => (MAP[k] ? `img/${MAP[k]}` : "");
const pic = (k, cls = "") => (img(k) ? `<img class="${cls}" src="${img(k)}" alt="" loading="lazy" decoding="async">` : `<div class="${cls} noimg"></div>`);
const haptic = (t = "light") => { try { tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred(t); } catch (e) {} };
const clone = (o) => JSON.parse(JSON.stringify(o));

// ---------------- Saqlash ----------------
const KEY = "iz_v1";
const S = Object.assign({ pts: 0, solved: {}, arrests: 0, wrong: 0, playMs: 0, prog: {}, variant: {}, adult: false, days: [], badges: [] }, JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
S.name = S.name || (tgUser ? tgUser.first_name : "Detektiv");
let tick = Date.now();
setInterval(() => { S.playMs += Date.now() - tick; tick = Date.now(); save(); }, 10000);
(() => { const d = new Date().toISOString().slice(0, 10); if (!S.days.includes(d)) { S.days.push(d); save(); } })();

const rankOf = (p) => { let i = 0; RANKS.forEach((r, k) => { if (p >= r.pts) i = k; }); return i; };
const streak = () => { let n = 0; const set = new Set(S.days); const d = new Date(); for (;;) { const k = d.toISOString().slice(0, 10); if (!set.has(k)) break; n++; d.setDate(d.getDate() - 1); } return n; };

// ---------------- Ish (variantlar bilan) ----------------
function deepMerge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] && typeof a[k] === "object") deepMerge(a[k], b[k]); else a[k] = b[k]; } return a; }
function getCase(id) {
  const base = CASES.find((c) => c.id === id);
  const c = clone(base);
  if (c.variants) {
    const v = S.variant[id] || (S.variant[id] = "ABCD"[Math.floor(Math.random() * 4)]);
    save();
    const p = clone(c.variants[v]);
    deepMerge(c.evidence, p.evidence || {});
    for (const sid in p.suspects || {}) Object.assign(c.suspects.find((s) => s.id === sid), p.suspects[sid]);
    Object.assign(c.solution, { who: p.who, how: p.how, why: p.why, keys: p.keys });
    c.variantId = v;
  }
  return c;
}
function prog(id) {
  return (S.prog[id] ||= { used: 0, found: [], labs: {}, talk: {}, db: [], visited: [], marks: {}, attempts: 0, start: Date.now(), hints: [] });
}

// ---------------- Router ----------------
let view = { name: "home" };
function go(name, extra = {}) { view = { name, ...extra }; haptic(); render(); window.scrollTo(0, 0); }

function toast(t) { const el = $("#toast"); el.innerHTML = t; el.classList.remove("hidden"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.add("hidden"), 2600); }
function modal(html) { const m = $("#modal"); m.innerHTML = `<div class="sheet">${html}</div>`; m.classList.remove("hidden"); }
function closeModal() { $("#modal").classList.add("hidden"); }
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal" || e.target.closest("[data-close]")) closeModal(); });

// ---------------- 18+ ----------------
function adultGate() {
  if (S.adult) return false;
  modal(`<h2>18+</h2><p>Bu o'yinda jinoyat joylari realistik ko'rsatiladi: jabrlanuvchi va qon. Barcha voqea va shaxslar o'ylab topilgan.</p><p>Sizga 18 yosh to'lganmi?</p>
  <div class="row"><button class="btn" id="adult-yes">Ha, 18 yoshdan kattaman</button><button class="btn ghost" id="adult-no">Yo'q</button></div>`);
  $("#adult-yes").onclick = () => { S.adult = true; save(); closeModal(); render(); };
  $("#adult-no").onclick = () => { $("#modal .sheet").innerHTML = "<h2>Kechirasiz</h2><p>Bu o'yin faqat 18 yoshdan kattalar uchun.</p>"; };
  return true;
}

// ---------------- Render ----------------
const app = $("#app");
function render() {
  if (adultGate()) { app.innerHTML = `<div class="splash">${pic("bg_main_menu", "full")}<h1 class="logo">IZ</h1></div>`; return; }
  const v = view.name;
  if (v === "home") return renderHome();
  if (v === "profile") return renderProfile();
  if (v === "rules") return renderRules();
  if (v === "case") return renderCase();
  if (v === "verdict") return renderVerdict();
}

function topbar(title, back = "home") {
  return `<header class="top"><button class="back" data-go="${back}">‹</button><b>${esc(title)}</b><span></span></header>`;
}
function tabs() {
  const t = [["home", "ic_case", "Ishlar"], ["profile", "ic_badge", "Profil"], ["rules", "ic_notebook", "Qoidalar"]];
  return `<nav class="tabs">${t.map(([k, i, n]) => `<button class="${view.name === k ? "on" : ""}" data-go="${k}">${pic(i, "ti")}<span>${n}</span></button>`).join("")}</nav>`;
}

// ---------------- Bosh sahifa ----------------
function caseState(c) {
  if (S.solved[c.id]) return "solved";
  const p = S.prog[c.id];
  if (p && p.failed) return "failed";
  if (c.kind === "weekly") return dailySolved() >= 3 ? "open" : "locked";
  const i = CASES.filter((x) => x.kind === "daily").indexOf(c);
  if (i === 0) return "open";
  const prev = CASES.filter((x) => x.kind === "daily")[i - 1];
  return S.solved[prev.id] || (S.prog[prev.id] && S.prog[prev.id].failed) ? "open" : "locked";
}
const dailySolved = () => CASES.filter((c) => c.kind === "daily" && S.solved[c.id]).length;

function renderHome() {
  const r = rankOf(S.pts), next = RANKS[r + 1];
  const pct = next ? Math.round(((S.pts - RANKS[r].pts) / (next.pts - RANKS[r].pts)) * 100) : 100;
  const daily = CASES.filter((c) => c.kind === "daily"), weekly = CASES.find((c) => c.kind === "weekly");
  const card = (c) => {
    const st = caseState(c), sv = S.solved[c.id];
    return `<button class="case ${st}" ${st === "locked" ? "disabled" : `data-case="${c.id}"`}>
      ${pic(c.cover, "cv")}<div class="ov"><small>${c.kind === "weekly" ? "🔥 HAFTALIK" : `📅 ${c.day}-KUN`} · ${"★".repeat(c.stars)} · ${esc(c.dept)}</small>
      <h3>${esc(c.title)}</h3>${st === "locked" ? `<em>🔒 ${c.kind === "weekly" ? `Yo'llanma uchun 3 ta kunlik ish oching (${dailySolved()}/3)` : "Oldingi ishni yoping"}</em>` : sv ? `<em class="ok">✔ Ochildi · ${sv.grade} · +${sv.pts}</em>` : st === "failed" ? `<em class="bad">✖ To'xtatilgan</em>` : `<em>Tergovni boshlash ›</em>`}</div></button>`;
  };
  app.innerHTML = `
  <div class="home">
    <div class="hero">${pic("key_main", "full")}<div class="ov"><h1 class="logo">IZ</h1><p>Har bir jinoyat iz qoldiradi.</p></div></div>
    <div class="me">${pic("rank_" + Math.min(r, 9), "rk")}<div><b>${esc(S.name)}</b><small>${RANKS[r].name}</small>
      <div class="bar"><i style="width:${pct}%"></i></div><small>${S.pts} ochko${next ? ` · ${next.name}gacha ${next.pts - S.pts}` : ""}</small></div></div>
    ${weekly ? `<h2>🔥 Haftalik katta ish</h2><p class="muted">Mukofotli bellashuv. Faqat yo'llanmasi borlar: shu hafta kamida 3 ta kunlik ish ochgan detektivlar.</p>${card(weekly)}` : ""}
    <h2>📅 Kunlik ishlar</h2><p class="muted">Unvon va reyting uchun.</p>
    <div class="cases">${daily.map(card).join("")}</div>
  </div>${tabs()}`;
}

// ---------------- Profil ----------------
function renderProfile() {
  const r = rankOf(S.pts), sol = Object.values(S.solved);
  const acc = S.arrests + S.wrong ? Math.round((S.arrests / (S.arrests + S.wrong)) * 100) : 0;
  const h = Math.floor(S.playMs / 3600000), m = Math.floor((S.playMs % 3600000) / 60000);
  const grades = sol.reduce((a, s) => ((a[s.grade] = (a[s.grade] || 0) + 1), a), {});
  app.innerHTML = `${topbar("Profil")}
  <div class="page">
    <div class="me big">${pic("rank_" + Math.min(r, 9), "rk")}<div><b>${esc(S.name)}</b><small>${RANKS[r].name}</small><small>⭐ ${S.pts} ochko</small></div></div>
    <div class="stats">
      <div><b>${h} soat ${m} daq</b><small>O'yindagi vaqt</small></div>
      <div><b>${sol.length}</b><small>Ochilgan jinoyatlar</small></div>
      <div><b>${S.arrests}</b><small>Hibsga olinganlar</small></div>
      <div><b>${acc}%</b><small>Aniqlik</small></div>
      <div><b>${S.wrong}</b><small>Xato hibslar</small></div>
      <div><b>🔥 ${streak()}</b><small>Ketma-ket kunlar</small></div>
    </div>
    <h2>Baholar</h2><p>${["S", "A", "B", "C", "D"].map((g) => `<span class="grade g${g}">${g} × ${grades[g] || 0}</span>`).join(" ")}</p>
    <h2>Unvonlar zinasi</h2>
    <div class="ranks">${RANKS.map((x, i) => `<div class="${i <= r ? "got" : ""}">${pic("rank_" + i, "rk")}<span>${x.name}</span><small>${x.pts}</small></div>`).join("")}</div>
    <h2>Ishlar arxivi</h2>
    ${CASES.filter((c) => S.solved[c.id]).map((c) => `<button class="arch" data-verdict="${c.id}">${pic(c.cover, "th")}<span><b>${esc(c.title)}</b><small>${S.solved[c.id].grade} · +${S.solved[c.id].pts} · sud qarorini ko'rish</small></span></button>`).join("") || `<p class="muted">Hali ochilgan ish yo'q.</p>`}
    <button class="btn ghost" id="rename">Ismni o'zgartirish</button>
  </div>${tabs()}`;
  $("#rename").onclick = () => { const n = prompt("Ismingiz:", S.name); if (n && n.trim()) { S.name = n.trim().slice(0, 24); save(); render(); } };
}

// ---------------- Qoidalar ----------------
function renderRules() {
  app.innerHTML = `${topbar("Qoidalar")}
  <div class="page rules">
    <h2>Qanday o'ynaladi</h2>
    <ol>
      <li><b>Brifing</b> — ish bilan tanishing.</li>
      <li><b>Joylar</b> — voqea joyiga boring va rasmdan dalillarni o'zingiz toping (rasmni bosing).</li>
      <li><b>Laboratoriya</b> — dalilni tahlilga yuboring, natija biroz vaqtdan keyin keladi.</li>
      <li><b>Kompyuter</b> — shaxslar, kameralar, telefon billingi, bank va tintuv.</li>
      <li><b>So'roq</b> — savol bering. Yolg'on gapirsa, <b>dalil ko'rsating</b>. 3 marta noto'g'ri dalil — advokat chaqiradi.</li>
      <li><b>Doska</b> — topilgan hamma narsa bir joyda.</li>
      <li><b>Hibs</b> — kim, qanday, nega + asosiy dalillar. Prokuror dalil yetarli bo'lsagina ruxsat beradi. 3 ta urinish.</li>
    </ol>
    <h2>Tergov vaqti</h2><p>Har harakat vaqt oladi: joyga borish ${COST.scene} soat, tahlil ${COST.lab}, baza ${COST.db}, so'roq ${COST.talk}. Vaqt tugasa ish to'xtatiladi.</p>
    <h2>Ochko</h2><p>To'g'ri jinoyatchi +400, usul +150, sabab +150, har asosiy dalil +50, modda +100, tezlik va tejamkorlik bonusi. Begunohni hibsga olish −300.</p>
    <h2>Haftalik ish</h2><p>Shu hafta kamida 3 ta kunlik ish ochgan detektivlar qatnashadi. Har o'yinchida jinoyatchi boshqa bo'lishi mumkin — javobni tarqatish foyda bermaydi.</p>
    <h2>Muhim</h2><p class="muted">Barcha ism, joy va voqealar o'ylab topilgan. Jinoyat kodeksi moddalari ta'limiy maqsadda ko'rsatiladi — rasmiy matn: <a href="https://lex.uz" target="_blank" rel="noopener">lex.uz</a>. O'yin 18+.</p>
  </div>${tabs()}`;
}

// ---------------- Ish ekrani ----------------
let C = null, P = null;
const TABS = [["brief", "Brifing"], ["scene", "Joylar"], ["lab", "Lab"], ["pc", "Kompyuter"], ["talk", "So'roq"], ["board", "Doska"], ["arrest", "Hibs"]];
const hoursLeft = () => Math.max(0, C.hours - P.used);
function spend(h) {
  if (hoursLeft() < h) { toast("⏳ Tergov vaqti yetmaydi!"); return false; }
  P.used = Math.round((P.used + h) * 10) / 10; save();
  const ck = $(".clock b"), bar = $(".clock .bar i");
  if (ck) ck.textContent = hoursLeft();
  if (bar) bar.style.width = (hoursLeft() / C.hours) * 100 + "%";
  if (hoursLeft() <= 0) { P.failed = true; save(); toast("⏳ Vaqt tugadi. Ish to'xtatildi."); setTimeout(() => go("home"), 1500); return false; }
  return true;
}
const found = (e) => P.found.includes(e);
function addEv(e) { if (!found(e)) { P.found.push(e); save(); toast(`🔎 Yangi dalil: <b>${esc(C.evidence[e].name)}</b>`); haptic("medium"); } }
const labDone = (e) => P.labs[e] && Date.now() >= P.labs[e];
const weekDay = () => Math.floor((Date.now() - P.start) / 86400000) + 1;
const evOpen = (e) => !C.evidence[e].day || weekDay() >= C.evidence[e].day;

function renderCase() {
  C = getCase(view.id); P = prog(C.id);
  const tab = view.tab || "brief";
  const pct = Math.round((hoursLeft() / C.hours) * 100);
  app.innerHTML = `${topbar(C.title)}
  <div class="clock"><span>⏳ Tergov vaqti: <b>${hoursLeft()}</b> / ${C.hours} soat</span><div class="bar"><i style="width:${pct}%"></i></div></div>
  <nav class="ctabs">${TABS.map(([k, n]) => `<button class="${k === tab ? "on" : ""}" data-tab="${k}">${n}</button>`).join("")}</nav>
  <div class="page" id="cbody"></div>`;
  ({ brief, scene: scenes, lab, pc, talk, board, arrest })[tab]();
}

// --- Brifing
function brief() {
  $("#cbody").innerHTML = `<div class="paper">${pic(C.cover, "wide")}<div class="stamp">${C.kind === "weekly" ? "SHOSHILINCH" : "ISH"} №${C.id.toUpperCase()}</div>
    <h2>${esc(C.title)}</h2><p>${esc(C.brief)}</p>
    <p class="muted">${"★".repeat(C.stars)} · ${esc(C.dept)} · ${C.suspects.length} ta gumondor</p></div>
    <div class="chief">${pic(C.kind === "weekly" ? "P17-24" : "char_mentor", "face")}<p>${C.kind === "weekly" ? "«Bu ish oson emas. Hafta davomida yangi dalillar chiqadi — har kuni qaytib keling. Shoshiling: aybdor qochishi mumkin.»" : "«Avval voqea joyiga boring. Har bir narsaga diqqat bilan qarang — eng kichik iz ham gapiradi.»"}</p></div>
    <button class="btn" data-tab="scene">Voqea joyiga borish ›</button>`;
}

// --- Joylar va dalil qidirish
function hash(s) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967295; }
function spot(sceneId, e) { const p = (POS[C.id + ":" + sceneId] || {})[e]; if (p) return { x: p[0], y: p[1] }; return { x: 12 + hash(sceneId + e + "x") * 76, y: 18 + hash(sceneId + e + "y") * 64 }; }
function scenes() {
  const sid = view.scene;
  if (!sid) {
    $("#cbody").innerHTML = `<h2>Joylar</h2><div class="places">${C.scenes.map((s) => `<button class="place" data-scene="${s.id}">${pic(s.img, "th")}<span><b>${esc(s.name)}</b><small>${P.visited.includes(s.id) ? `${s.ev.filter(found).length}/${s.ev.length} dalil topildi` : `Borish: ${COST.scene} soat`}</small></span></button>`).join("")}</div>`;
    return;
  }
  const s = C.scenes.find((x) => x.id === sid);
  if (!P.visited.includes(sid)) { if (!spend(COST.scene)) return; P.visited.push(sid); save(); }
  const left = s.ev.filter((e) => !found(e)).length;
  $("#cbody").innerHTML = `<button class="link" data-scene="">‹ Joylar</button><h2>${esc(s.name)}</h2>
    <p class="muted">Rasmni barmoq bilan bosib, dalil qidiring. Qolgan: <b>${left}</b></p>
    <div class="scene" id="scene">${pic(s.img, "sc")}${s.ev.map((e) => { const p = spot(sid, e); return `<i class="mark ${found(e) ? "f" : ""} ${P.hints.includes(sid + e) ? "h" : ""}" style="left:${p.x}%;top:${p.y}%" data-e="${e}"></i>`; }).join("")}<div class="lens" id="lens"></div></div>
    <div class="row"><button class="btn ghost" id="hint">💡 Maslahat (0.5 soat)</button></div>
    <div class="evs">${s.ev.filter(found).map(evCard).join("")}</div>`;
  const sc = $("#scene");
  sc.addEventListener("pointerdown", (ev) => {
    const r = sc.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * 100, y = ((ev.clientY - r.top) / r.height) * 100;
    const lens = $("#lens"); lens.style.left = x + "%"; lens.style.top = y + "%"; lens.classList.remove("go"); void lens.offsetWidth; lens.classList.add("go");
    let best = null, bd = 1e9;
    s.ev.forEach((e) => { if (found(e)) return; const p = spot(sid, e); const d = Math.hypot((p.x - x) * r.width / 100, (p.y - y) * r.height / 100); if (d < bd) { bd = d; best = e; } });
    if (best && bd < Math.max(34, r.width * 0.09)) { addEv(best); scenes(); }
  });
  $("#hint").onclick = () => { const e = s.ev.find((x) => !found(x) && !P.hints.includes(sid + x)); if (!e) return toast("Bu yerda boshqa dalil yo'q."); if (!spend(0.5)) return; P.hints.push(sid + e); save(); scenes(); };
}
function evCard(e) {
  const d = C.evidence[e];
  const lr = d.lab && labDone(e) ? `<div class="labres">🧪 ${esc(d.lab.r)}</div>` : "";
  return `<div class="ev">${pic(d.img, "evi")}<div><b>${esc(d.name)}</b><p>${esc(d.text)}</p>${lr}</div></div>`;
}

// --- Laboratoriya
function lab() {
  const list = P.found.filter((e) => C.evidence[e].lab);
  const slots = Object.keys(P.labs).filter((e) => !labDone(e)).length;
  $("#cbody").innerHTML = `<h2>🧪 Laboratoriya</h2><p class="muted">Bir vaqtda 2 ta tahlil. Natija real vaqtda keladi.</p>
    ${list.length ? list.map((e) => { const d = C.evidence[e], t = LAB_TYPES[d.lab.t];
      const st = !P.labs[e] ? `<button class="btn sm" data-lab="${e}" ${slots >= 2 ? "disabled" : ""}>Yuborish (${COST.lab} soat)</button>` : labDone(e) ? `<div class="labres">✔ ${esc(d.lab.r)}</div>` : `<div class="wait" data-until="${P.labs[e]}">⏳ …</div>`;
      return `<div class="ev">${pic(t.icon, "evi")}<div><b>${esc(d.name)}</b><small>${t.name}</small>${st}</div></div>`; }).join("") : `<p class="muted">Tahlil qilinadigan dalil hali yo'q. Avval voqea joyini tekshiring.</p>`}`;
  const upd = () => { let again = false; document.querySelectorAll(".wait").forEach((w) => { const s = Math.ceil((+w.dataset.until - Date.now()) / 1000); if (s <= 0) { lab(); } else { w.textContent = `⏳ Natija ${s} soniyadan keyin`; again = true; } }); if (again && view.tab === "lab") setTimeout(upd, 1000); };
  upd();
}

// --- Kompyuter
function pc() {
  const t = view.db || "person";
  const T = [["person", "ic_db_person", "Shaxslar"], ["cctv", "ic_db_cctv", "Kameralar"], ["billing", "ic_db_billing", "Billing"], ["bank", "ic_db_bank", "Bank"], ["search", "ic_warrant", "Tintuv"]];
  let body = "";
  if (t === "person") body = C.suspects.map((s) => { const k = "person:" + s.id, open = P.db.includes(k); return `<div class="ev">${pic(s.img, "face sm")}<div><b>${esc(s.name)}</b><small>${esc(s.role)}</small>${open ? `<p>${esc((C.db.person || {})[s.id] || "Ma'lumot yo'q.")}</p>` : `<button class="btn sm" data-q="${k}">So'rov (${COST.db} soat)</button>`}</div></div>`; }).join("");
  else body = (C.db[t] || []).map((r, i) => {
    const k = t + ":" + i, e = r.ev, open = P.db.includes(k), need = (r.need || []).filter((x) => !found(x)), d = C.evidence[e];
    const lock = !evOpen(e) ? `<small class="bad">📅 ${d.day}-kuni ochiladi</small>` : need.length ? `<small class="bad">🔒 Asos yetarli emas — avval: ${need.map((x) => C.evidence[x].name).join(", ")}</small>` : "";
    return `<div class="ev">${pic(open ? d.img : T.find((x) => x[0] === t)[1], "evi")}<div><b>${esc(r.q)}</b>${open ? `<p>${esc(d.text)}</p>` : lock || `<button class="btn sm" data-q="${k}" data-ev="${e}">So'rov (${COST.db} soat)</button>`}</div></div>`;
  }).join("") || `<p class="muted">Bu bazada bu ish bo'yicha ma'lumot yo'q.</p>`;
  $("#cbody").innerHTML = `<div class="terminal"><div class="tbar">MTB · ichki tizim</div><nav class="dbt">${T.map(([k, i, n]) => `<button class="${k === t ? "on" : ""}" data-db="${k}">${pic(i, "ti")}${n}</button>`).join("")}</nav>${body}</div>`;
}

// --- So'roq
function talk() {
  const sid = view.sus;
  if (!sid) {
    $("#cbody").innerHTML = `<h2>🗣 So'roq</h2><div class="sus">${C.suspects.map((s) => { const t = P.talk[s.id]; return `<button data-sus="${s.id}">${pic(s.img, "face")}<b>${esc(s.name)}</b><small>${esc(s.role)}</small>${t && t.lawyer ? `<em class="bad">⚖ advokat</em>` : ""}${t && t.confess ? `<em class="ok">✔ tan oldi</em>` : ""}</button>`; }).join("")}</div>`;
    return;
  }
  const s = C.suspects.find((x) => x.id === sid);
  const t = (P.talk[sid] ||= { asked: [], wrong: 0, lines: [], mood: "calm" });
  const face = (s.imgs && s.imgs[t.mood]) || (t.mood !== "calm" && MAP[s.img + "_" + t.mood] ? s.img + "_" + t.mood : s.img);
  $("#cbody").innerHTML = `<button class="link" data-sus="">‹ Gumondorlar</button>
    <div class="interro">${pic("room_interrogation", "bgimg")}${pic(face, "face xl")}<div class="who"><b>${esc(s.name)}</b><small>${esc(s.role)} · Sabab: ${esc(s.motive)} · Alibi: «${esc(s.alibi)}»</small></div></div>
    <div class="log">${t.lines.map((l) => `<p class="${l[0]}">${esc(l[1])}</p>`).join("")}</div>
    ${t.lawyer ? `<p class="bad">⚖ ${esc(s.name)} advokat talab qildi. So'roq tugadi.</p>` : `<div class="qs">${s.q.map((q, i) => {
      const asked = t.asked.includes(i), done = t.asked.includes("c" + i);
      return `<div><button class="btn sm ${asked ? "ghost" : ""}" data-ask="${i}">${esc(q.q)}${asked ? "" : ` (${COST.talk} soat)`}</button>${asked && q.contra && !done ? `<button class="btn sm red" data-show="${i}">📂 Dalil ko'rsatish</button>` : ""}</div>`; }).join("")}</div>`}`;
  const L = $(".log"); L.scrollTop = L.scrollHeight;
}
function ask(i) {
  const s = C.suspects.find((x) => x.id === view.sus), t = P.talk[s.id], q = s.q[i];
  if (!t.asked.includes(i)) { if (!spend(COST.talk)) return; t.asked.push(i); t.lines.push(["me", q.q], ["him", q.a]); save(); }
  talk();
}
function showEv(i) {
  const s = C.suspects.find((x) => x.id === view.sus), q = s.q[i];
  const list = P.found.filter((e) => !C.evidence[e].lab || labDone(e) || true);
  modal(`<h3>Qaysi dalilni ko'rsatasiz?</h3><p class="muted">Kerakli dalillarning hammasini belgilang.</p><div class="pick">${list.map((e) => `<label>${pic(C.evidence[e].img, "evi")}<input type="checkbox" value="${e}"><span>${esc(C.evidence[e].name)}</span></label>`).join("") || "<p>Dalil yo'q.</p>"}</div>
    <div class="row"><button class="btn" id="do-show">Ko'rsatish</button><button class="btn ghost" data-close>Bekor</button></div>`);
  $("#do-show").onclick = () => {
    const sel = [...document.querySelectorAll(".pick input:checked")].map((x) => x.value);
    closeModal(); if (!sel.length) return;
    const t = P.talk[s.id], need = q.contra.ev;
    const ready = (e) => !C.evidence[e].lab || labDone(e) || !C.evidence[e].lab.r || C.evidence[e].lab.r === "—";
    const ok = need.every((e) => sel.includes(e) && ready(e)) && sel.every((e) => need.includes(e));
    t.lines.push(["me", "📂 " + sel.map((e) => C.evidence[e].name).join(", ")]);
    if (ok) { t.asked.push("c" + i); t.lines.push(["him", q.contra.a]); t.mood = q.contra.confess ? "confess" : "nervous"; if (q.contra.confess) t.confess = true; haptic("heavy"); }
    else { t.wrong++; t.mood = "angry"; t.lines.push(["him", t.wrong >= 3 ? "Bo'ldi! Advokatimsiz boshqa gapirmayman." : "Bu nima? Bu hech narsani isbotlamaydi!"]); if (t.wrong >= 3) t.lawyer = true; }
    save(); talk();
  };
}

// --- Doska
function board() {
  $("#cbody").innerHTML = `<div class="cork">${pic("bg_board", "bgimg")}
    <h2>📌 Tergov doskasi</h2>
    <div class="pins">${C.suspects.map((s) => { const m = P.marks[s.id] || ""; return `<div class="pin sus ${m}" data-mark="${s.id}">${pic(s.img, "face")}<b>${esc(s.name)}</b><small>${m === "red" ? "🔴 Shubhali" : m === "green" ? "🟢 Toza" : "Belgilash uchun bosing"}</small></div>`; }).join("")}</div>
    <h3>Dalillar (${P.found.length})</h3>
    <div class="pins">${P.found.map((e) => `<div class="pin">${pic(C.evidence[e].img, "evi")}<b>${esc(C.evidence[e].name)}</b><small>${esc(C.evidence[e].text)}${C.evidence[e].lab && labDone(e) ? " · 🧪 " + esc(C.evidence[e].lab.r) : ""}</small></div>`).join("") || "<p class='muted'>Hali dalil yo'q.</p>"}</div></div>`;
}

// --- Hibs va hisobot
function arrest() {
  const sol = C.solution;
  $("#cbody").innerHTML = `<div class="paper">
    <h2>🚔 Hibsga olish va hisobot</h2><p class="muted">Urinishlar: ${3 - P.attempts}/3. Prokuror kamida 3 ta asosiy dalil talab qiladi.</p>
    <h3>1. KIM?</h3><div class="pick">${C.suspects.map((s) => `<label>${pic(s.img, "face sm")}<input type="checkbox" name="who" value="${s.id}"><span>${esc(s.name)}</span></label>`).join("")}</div>
    <h3>2. QANDAY?</h3>${sol.hows.map((h, i) => `<label class="opt"><input type="radio" name="how" value="${i}"> ${esc(h)}</label>`).join("")}
    <h3>3. NEGA?</h3>${sol.whys.map((h, i) => `<label class="opt"><input type="radio" name="why" value="${i}"> ${esc(h)}</label>`).join("")}
    <h3>4. ASOSIY DALILLAR (3–5)</h3><div class="pick">${P.found.map((e) => `<label>${pic(C.evidence[e].img, "evi")}<input type="checkbox" name="ev" value="${e}"><span>${esc(C.evidence[e].name)}</span></label>`).join("") || "<p class='muted'>Dalil yo'q.</p>"}</div>
    <h3>5. MODDA (ixtiyoriy, +100)</h3><select id="art"><option value="">— tanlang —</option>${["97", "164", "166", "167", "168", "169", "210", "278"].map((a) => `<option>${a}</option>`).join("")}</select>
    <button class="btn red" id="do-arrest">Prokurordan ruxsat so'rash (${COST.arrest} soat)</button></div>`;
  $("#do-arrest").onclick = () => {
    const who = [...document.querySelectorAll("[name=who]:checked")].map((x) => x.value);
    const how = document.querySelector("[name=how]:checked"), why = document.querySelector("[name=why]:checked");
    const ev = [...document.querySelectorAll("[name=ev]:checked")].map((x) => x.value);
    if (!who.length || !how || !why) return toast("Kim, qanday va nega — hammasini belgilang.");
    if (ev.length < 3 || ev.length > 5) return toast("3 tadan 5 tagacha dalil tanlang.");
    if (!spend(COST.arrest)) return;
    const good = ev.filter((e) => sol.keys.includes(e));
    if (good.length < 2) { modal(`${pic("char_prosecutor", "face xl")}<h3>Prokuror: «Asos yetarli emas.»</h3><p>Bu dalillar bilan sud sizni qo'llab-quvvatlamaydi. Yana tekshiring.</p><button class="btn" data-close>Tushunarli</button>`); return; }
    const right = who.length === sol.who.length && who.every((w) => sol.who.includes(w));
    if (!right) {
      P.attempts++; S.wrong++; S.pts = Math.max(0, S.pts - 300);
      if (P.attempts >= 3) P.failed = true; save();
      modal(`${pic("arr_handcuff", "wide")}<h3>❌ Xato hibs!</h3><p>Hibsga olingan odam(lar)ning alibisi tasdiqlandi. Begunoh odamni hibsga oldingiz: −300 ochko.</p><p>${P.attempts >= 3 ? "Urinishlar tugadi. Ish to'xtatildi." : `Qolgan urinishlar: ${3 - P.attempts}`}</p><button class="btn" data-close>Yopish</button>`);
      if (P.failed) setTimeout(() => go("home"), 300);
      return;
    }
    // Ochko
    const mult = [1, 1, 1.5, 2, 3, 4][C.stars];
    let pts = 400 + (+how.value === sol.how ? 150 : 0) + (+why.value === sol.why ? 150 : 0) + Math.min(250, good.length * 50) + ($("#art").value === sol.article ? 100 : 0);
    pts += Math.round(200 * (hoursLeft() / C.hours)) + Math.round(150 * Math.max(0, 1 - P.attempts / 3));
    pts -= P.attempts * 100;
    pts = Math.round(Math.max(100, pts) * mult);
    const max = (400 + 150 + 150 + 250 + 100 + 200 + 150) * mult;
    const r = pts / max, grade = r > 0.85 ? "S" : r > 0.7 ? "A" : r > 0.55 ? "B" : r > 0.4 ? "C" : "D";
    S.solved[C.id] = { pts, grade, at: Date.now(), how: +how.value === sol.how, why: +why.value === sol.why, art: $("#art").value === sol.article, who };
    const before = rankOf(S.pts);
    S.pts += pts; S.arrests += who.length; save();
    go("verdict", { id: C.id, rankUp: rankOf(S.pts) > before });
  };
}

// ---------------- Hibs sahnasi + sud qarori ----------------
function renderVerdict() {
  const c = getCase(view.id), sv = S.solved[c.id], v = c.verdict, pl = PLACES[v.place];
  const names = (sv.who || c.solution.who).map((w) => c.suspects.find((s) => s.id === w).name).join(", ");
  app.innerHTML = `${topbar("Sud qarori", "home")}
  <div class="page verdict">
    <div class="scene-arr">${pic("arr_door", "wide")}<p>Tezkor guruh eshikni taqillatdi… <b>${esc(names)}</b> hibsga olindi.</p></div>
    <div class="score"><div class="grade g${sv.grade}">${sv.grade}</div><div><b>+${sv.pts} ochko</b><small>Usul ${sv.how ? "✔" : "✖"} · Sabab ${sv.why ? "✔" : "✖"} · Modda ${sv.art ? "✔" : "✖"}</small></div></div>
    ${view.rankUp ? `<div class="rankup">${pic("ban_rankup", "wide")}<h3>🎖 Yangi unvon: ${RANKS[rankOf(S.pts)].name}!</h3></div>` : ""}
    <div class="paper court">${pic("court_verdict", "wide")}
      <div class="stamp red">SUD QARORI</div>
      <p><b>Ayblanuvchi:</b> ${esc(names)} (o'ylab topilgan shaxs)</p>
      <p><b>Modda:</b> O'zbekiston Respublikasi Jinoyat kodeksi, ${c.solution.article}-modda — ${esc(c.solution.articleName)}</p>
      <p><b>Qaror:</b> ${esc(v.text)}</p>
      <p><b>Jazo muddati:</b> ish holatlariga qarab, JK ${c.solution.article}-moddasining tegishli qismida belgilangan doirada. <a href="https://lex.uz" target="_blank" rel="noopener">Rasmiy matn: lex.uz</a></p>
    </div>
    <h2>Jazo qayerda o'taladi</h2>
    <div class="ev">${pic(pl.img, "evi big")}<div><b>${pl.name}</b><p>${pl.text}</p></div></div>
    <div class="row3">${pic("prison_cell", "th")}${pic("prison_visit", "th")}${pic("cons_empty_chair", "th")}</div>
    <div class="think"><h3>🤔 O'ylab ko'ring</h3><p>${esc(v.lesson)}</p><p class="muted">Sudlanganlik keyin ishga kirish, chet elga chiqish va oilaning obro'siga ham ta'sir qiladi.</p></div>
    <p class="muted small">Ma'lumot ta'limiy maqsadda. Barcha shaxslar o'ylab topilgan.</p>
    <button class="btn" data-go="home">Keyingi ish ›</button>
  </div>`;
}

// ---------------- Hodisalar ----------------
document.addEventListener("click", (e) => {
  const b = e.target.closest("button, [data-mark], a");
  if (!b) return;
  const d = b.dataset;
  if (d.go) return go(d.go);
  if (d.case) return go("case", { id: d.case, tab: "brief" });
  if (d.verdict) return go("verdict", { id: d.verdict });
  if (d.tab) { view.tab = d.tab; view.scene = null; view.sus = null; haptic(); return renderCase(); }
  if (d.scene !== undefined && view.name === "case") { view.scene = d.scene || null; return scenes(); }
  if (d.lab) { if (!spend(COST.lab)) return; P.labs[d.lab] = Date.now() + LAB_TYPES[C.evidence[d.lab].lab.t].secs * 1000; save(); toast("🧪 Tahlilga yuborildi"); return lab(); }
  if (d.db) { view.db = d.db; return pc(); }
  if (d.q) { if (!spend(COST.db)) return; P.db.push(d.q); if (d.ev) addEv(d.ev); save(); return pc(); }
  if (d.sus !== undefined && view.name === "case") { view.sus = d.sus || null; return talk(); }
  if (d.ask) return ask(+d.ask);
  if (d.show) return showEv(+d.show);
  if (d.mark) { const m = P.marks[d.mark]; P.marks[d.mark] = m === "red" ? "green" : m === "green" ? "" : "red"; save(); return board(); }
});

render();
