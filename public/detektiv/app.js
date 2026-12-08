// =====================================================
//  IZ — detektiv o'yini (Mini App + sayt)
// =====================================================
import { CASES, LAB_TYPES, RANKS, PLACES, POS } from "./cases.js?v=4";

const tg = window.Telegram && window.Telegram.WebApp;
try { tg && tg.ready(); tg && tg.expand(); tg && tg.setHeaderColor && tg.setHeaderColor("#0b0f17"); } catch (e) {}

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const MAP = window.IMGMAP || {};
const img = (k) => (MAP[k] ? `img/${MAP[k]}` : "");
// Katta (tepadagi) rasmlar darhol, qolganlari ekranga yaqinlashganda yuklanadi
const pic = (k, cls = "") => (img(k) ? `<img class="${cls}" src="${img(k)}" alt="" ${cls === "full" ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">` : `<div class="${cls} noimg"></div>`);
const evImg = (e) => (MAP[`EV-${C.id}-${e}`] ? `EV-${C.id}-${e}` : C.evidence[e].img);
const haptic = (t = "light") => { try { tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred(t); } catch (e) {} };
const clone = (o) => JSON.parse(JSON.stringify(o));

// ---------------- Saqlash ----------------
const KEY = "iz_v1";
// 💰 Pul va real vaqt: tahlil va so'rovlar haqiqiy daqiqalarda tayyor bo'ladi, pul bilan tezlashtiriladi.
const DAILY_BONUS = 50, HINT_PRICE = 20;
const LAB_MIN = { print: 3, dna: 10, chem: 5, hand: 6, phone: 8, bal: 6, tox: 8, lum: 3 };
const DB_MIN = { cctv: 2, billing: 2, bank: 3, search: 5 };
const fastPrice = (until) => Math.max(10, Math.ceil((until - Date.now()) / 60000) * 10);
const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const S = Object.assign({ pts: 0, money: 300, solved: {}, arrests: 0, wrong: 0, playMs: 0, prog: {}, variant: {}, adult: false, days: [], badges: [] }, JSON.parse(localStorage.getItem(KEY) || "{}"));
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
S.name = S.name || (tgUser ? tgUser.first_name : "Detektiv");
let tick = Date.now();
setInterval(() => { S.playMs += Date.now() - tick; tick = Date.now(); save(); }, 10000);
(() => { const d = new Date().toISOString().slice(0, 10); if (!S.days.includes(d)) { if (S.days.length) { S.money += DAILY_BONUS; setTimeout(() => toast(`🎁 Kunlik bonus: +${DAILY_BONUS} 💰`), 1200); } S.days.push(d); save(); } })();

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
  const p = (S.prog[id] ||= { found: [], labs: {}, talk: {}, db: [], visited: [], marks: {}, attempts: 0, start: Date.now(), hints: [] });
  p.dbq ||= {};
  return p;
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
  if (v === "top") return renderTop();
  if (v === "team") return renderTeam();
  if (v === "archive") return renderArchive();
  if (v === "prize") return renderPrize();
  if (v === "case") return renderCase();
  if (v === "verdict") return renderVerdict();
}

function topbar(title, back = "home") {
  return `<header class="top">${back ? `<button class="back" data-go="${back}">‹</button>` : "<span></span>"}<b>${esc(title)}</b><span></span></header>`;
}
function tabs() {
  const t = [["home", "ic_case", "Ishlar"], ["top", pk("medal_1", "ic_badge"), "Reyting"], ["team", pk("team_default", "ic_db_person"), "Jamoa"], ["profile", "ic_badge", "Profil"], ["rules", "ic_notebook", "Qoidalar"]];
  return `<nav class="tabs">${t.map(([k, i, n]) => `<button class="${view.name === k ? "on" : ""}" data-go="${k}">${pic(i, "ti")}<span>${n}</span></button>`).join("")}</nav>`;
}

// ---------------- Bosh sahifa ----------------
// Ishlar to'plami: har haftaning ishlari `week` bilan belgilanadi. Eng yangisi — joriy, qolganlari — arxiv.
const setOf = (c) => c.week || "2026-12-07";
const CUR = CASES.map(setOf).sort().at(-1);
const curCases = () => CASES.filter((c) => setOf(c) === CUR);
const archCases = () => CASES.filter((c) => setOf(c) !== CUR);
const prizeCase = () => curCases().find((c) => c.kind === "weekly");
function caseState(c) {
  const arch = setOf(c) !== CUR;
  if (c.kind === "weekly" && !arch) {
    if (!PZ || !PZ.me) return "pay";
    return PZ.me.done ? "solved" : PZ.me.failed ? "failed" : "open";
  }
  if (S.solved[c.id]) return "solved";
  const p = S.prog[c.id];
  if (p && p.failed) return "failed";
  if (arch) return "open";
  const daily = curCases().filter((x) => x.kind === "daily"), i = daily.indexOf(c);
  if (i <= 0) return "open";
  const prev = daily[i - 1];
  return S.solved[prev.id] || (S.prog[prev.id] && S.prog[prev.id].failed) ? "open" : "locked";
}
const sumFmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
function caseCard(c) {
  const st = caseState(c), sv = S.solved[c.id], arch = setOf(c) !== CUR;
  const tag = arch ? `🗄 ARXIV · ${c.week || ""}` : c.kind === "weekly" ? "🏆 SOVRINLI" : `📅 ${c.day}-KUN`;
  const em = st === "locked" ? `<em>🔒 Oldingi ishni yoping</em>` : st === "pay" ? `<em class="gold-t">🎟 Yo'llanma — ${sumFmt(PZ ? PZ.entry : 10000)} so'm</em>`
    : st === "solved" ? `<em class="ok">✔ Ochildi${c.kind === "weekly" && PZ && PZ.me ? ` · ${PZ.me.pts} ochko` : sv ? ` · ${sv.grade} · +${sv.pts}` : ""}</em>` : st === "failed" ? `<em class="bad">✖ To'xtatilgan</em>` : `<em>Tergovni boshlash ›</em>`;
  return `<button class="case ${st}" ${st === "locked" ? "disabled" : c.kind === "weekly" && !arch ? `data-go="prize"` : `data-case="${c.id}"`}>
    ${pic(c.cover, "cv")}<div class="ov"><small>${tag} · ${"★".repeat(c.stars)} · ${esc(c.dept)}</small><h3>${esc(c.title)}</h3>${em}</div></button>`;
}
function prizeBox() {
  const p = PZ;
  const left = p ? Math.max(0, p.ends - Date.now()) : 0, d = Math.floor(left / 86400000), h = Math.floor((left % 86400000) / 3600000);
  return `<button class="prize" data-go="prize">${pic(pk("prize_banner", "lb_podium"), "full")}<div class="ov">
    <small>🏆 HAFTALIK SOVRIN</small><b class="sum">${sumFmt(p ? p.prize : 100000)} so'm</b>
    <span>${p ? `⏳ ${d} kun ${h} soat qoldi · 👥 ${p.players} qatnashchi` : "Yuklanmoqda…"}</span>
    <em>${p && p.me ? (p.me.done ? `✔ Siz ochdingiz · ${p.me.pts} ochko` : "🔥 Tergovni davom ettirish ›") : `🎟 Yo'llanma — ${sumFmt(p ? p.entry : 10000)} so'm ›`}</em></div></button>`;
}

function renderHome() {
  const r = rankOf(S.pts), next = RANKS[r + 1];
  const pct = next ? Math.round(((S.pts - RANKS[r].pts) / (next.pts - RANKS[r].pts)) * 100) : 100;
  const daily = curCases().filter((c) => c.kind === "daily"), arch = archCases();
  app.innerHTML = `
  <div class="home">
    <div class="hero">${pic("key_main", "full")}<div class="ov"><h1 class="logo">IZ</h1><p>Har bir jinoyat iz qoldiradi.</p></div></div>
    <div class="mecard">${pic("rank_" + Math.min(r, 9), "rk")}<div><b>${esc(S.name)}</b><small>${RANKS[r].name}</small>
      <div class="bar"><i style="width:${pct}%"></i></div><small>${S.pts} ochko${next ? ` · ${next.name}gacha ${next.pts - S.pts}` : ""}</small></div><div class="money">${MAP.coin ? pic("coin", "coin") : "💰"} ${S.money}</div></div>
    <h2>🏆 Haftalik sovrinli ish</h2><p class="muted">Yo'llanma oling, ishni oching — eng yuqori ochko olgan detektiv pul mukofotini yutadi.</p>
    <div id="przbox">${prizeBox()}</div>
    <h2>📅 Kunlik ishlar</h2><p class="muted">Unvon va reyting uchun. Har biri oldingisini yopgach ochiladi.</p>
    <div class="cases">${daily.map(caseCard).join("")}</div>
    <h2>🗄 Arxiv</h2><p class="muted">O'tgan haftalarning ishlari — istalgan vaqt o'ynang.</p>
    <button class="arch-link" data-go="archive">${pic(pk("archive_banner", "bg_board"), "full")}<span><b>Arxiv ishlari</b><small>${arch.length ? `${arch.length} ta ish` : "Hafta tugagach, ishlar shu yerga o'tadi"} ›</small></span></button>
  </div>${tabs()}`;
  loadPrize().then(() => { const b = $("#przbox"); if (b && view.name === "home") { b.innerHTML = prizeBox(); } });
}

// ---------------- 🗄 Arxiv ----------------
function renderArchive() {
  const list = archCases();
  app.innerHTML = `${topbar("Arxiv")}
  <div class="page">
    <div class="hero sm">${pic(pk("archive_banner", "bg_board"), "full")}<div class="ov"><h2>🗄 Ishlar arxivi</h2><p>Har hafta tugagan ishlar shu yerga qo'shiladi.</p></div></div>
    ${list.length ? `<div class="cases">${list.slice().reverse().map(caseCard).join("")}</div>`
      : `<div class="empty"><p>Hozircha arxiv bo'sh. Joriy hafta tugagach, shu haftaning ishlari bu yerga o'tadi va ularni istalgan vaqt qayta o'ynash mumkin bo'ladi.</p></div>`}
    <h2>Ochilgan ishlaringiz</h2>
    ${CASES.filter((c) => S.solved[c.id]).map((c) => `<button class="arch" data-verdict="${c.id}">${pic(c.cover, "th")}<span><b>${esc(c.title)}</b><small>${S.solved[c.id].grade} · +${S.solved[c.id].pts} · sud qarorini ko'rish</small></span></button>`).join("") || `<p class="muted">Hali ochilgan ish yo'q.</p>`}
  </div>${tabs()}`;
}

// ---------------- Profil ----------------
function renderProfile() {
  const r = rankOf(S.pts), sol = Object.values(S.solved);
  const acc = S.arrests + S.wrong ? Math.round((S.arrests / (S.arrests + S.wrong)) * 100) : 0;
  const h = Math.floor(S.playMs / 3600000), m = Math.floor((S.playMs % 3600000) / 60000);
  const grades = sol.reduce((a, s) => ((a[s.grade] = (a[s.grade] || 0) + 1), a), {});
  app.innerHTML = `${topbar("Profil", null)}
  <div class="page">
    <div class="mecard big">${pic("rank_" + Math.min(r, 9), "rk")}<div><b>${esc(S.name)}</b><small>${RANKS[r].name}</small><small>⭐ ${S.pts} ochko · 💰 ${S.money} tanga</small></div></div>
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
    <a class="help" href="https://t.me/isayevv_uzb" target="_blank" rel="noopener"><span>🛟</span><div><b>Muammo yoki shikoyat</b><small>@isayevv_uzb ga yozing</small></div><em>›</em></a>
  </div>${tabs()}`;
  $("#rename").onclick = () => { const n = prompt("Ismingiz:", S.name); if (n && n.trim()) { S.name = n.trim().slice(0, 24); save(); render(); } };
}

// ---------------- Qoidalar ----------------
function renderRules() {
  const step = (n, img, t, d) => `<div class="rstep">${pic(img, "rimg")}<div><span class="rn2">${n}</span><b>${t}</b><p>${d}</p></div></div>`;
  const box = (img, t, d, cls = "") => `<div class="rbox ${cls}">${pic(img, "rbg")}<div class="ov"><h3>${t}</h3><p>${d}</p></div></div>`;
  app.innerHTML = `${topbar("Qoidalar", null)}
  <div class="page rules2">
    <div class="hero sm">${pic(pk("rules_hero", "bg_main_menu"), "full")}<div class="ov"><small>DETEKTIV QO'LLANMASI</small><h2>Qanday o'ynaladi</h2><p>7 qadam — voqea joyidan sud hukmigacha.</p></div></div>
    <div class="rsteps">
      ${step(1, "scene_grocery", "Brifing", "Ish bilan tanishing: nima bo'ldi, qachon va kimlar gumon ostida.")}
      ${step(2, "ev_footprint", "Voqea joyi", "Rasmni barmoq bilan bosib, dalillarni o'zingiz toping. Qiynalsangiz — 💡 maslahat.")}
      ${step(3, "lab_fingerprint", "Laboratoriya", "Dalilni tahlilga yuboring. Natija <b>haqiqiy vaqtda</b> keladi: 3–10 daqiqa.")}
      ${step(4, "ic_db_cctv", "Kompyuter", "Shaxslar, kameralar, telefon billingi, bank va tintuv. Javob bir necha daqiqada.")}
      ${step(5, "room_interrogation", "So'roq", "Savol bering. Yolg'on gapirsa — <b>dalil ko'rsating</b>. 3 marta xato — advokat chaqiradi.")}
      ${step(6, "bg_board", "Doska", "Topilgan hamma narsa bir joyda. Gumondorlarni 🔴 / 🟢 belgilang.")}
      ${step(7, "court_verdict", "Sud", "Kim, qanday, nega va 3–5 dalilni tayyorlab topshiring. Moddani sudya o'zi belgilaydi. <b>3 ta imkoniyat.</b>")}
    </div>
    ${box(pk("prize_banner", "lb_podium"), "🏆 Haftalik sovrin — 100 000 so'm", "10 000 so'mlik yo'llanma (50 ⭐) bilan haftaning sovrinli ishi ochiladi. Dushanba 00:00 da eng yuqori ochko olgan detektiv g'olib — teng bo'lsa, kim oldinroq ochgan. Javobni server tekshiradi, har o'yinchida jinoyatchi boshqa bo'lishi mumkin.", "gold")}
    <div class="rgrid">
      <div class="rcard">${pic("coin", "ric")}<b>Tanga va vaqt</b><p>Kutmaslik uchun <b>⚡ Tezlashtirish</b>: har qolgan daqiqa 10 💰. Maslahat — ${HINT_PRICE} 💰. Har kuni kirsangiz +${DAILY_BONUS} 💰.</p></div>
      <div class="rcard">${pic("medal_1", "ric")}<b>Ochko</b><p>Aybdor +400, usul +150, sabab +150, har asosiy dalil +50. Rad etilsa −100, begunohni ayblasangiz −300.</p></div>
      <div class="rcard">${pic("trophy", "ric")}<b>Reyting</b><p>Umumiy, haftalik, sovrin va jamoa reytingi. Haftalik — har dushanba yangilanadi.</p></div>
      <div class="rcard">${pic("team_qr", "ric")}<b>Jamoa</b><p>5 kishigacha. Kod, havola yoki QR bilan qo'shiling — ochkolar jamoaga qo'shiladi.</p></div>
    </div>
    ${box(pk("archive_banner", "bg_board"), "🗄 Arxiv", "Har hafta tugagan ishlar arxivga o'tadi. Ularni istalgan vaqt, bepul o'ynash mumkin.")}
    <a class="help" href="https://t.me/isayevv_uzb" target="_blank" rel="noopener"><span>🛟</span><div><b>Muammo yoki shikoyat bormi?</b><small>Telegram: @isayevv_uzb — yozing, tez javob beramiz</small></div><em>›</em></a>
    <div class="note">⚠️ Barcha ism, joy va voqealar o'ylab topilgan. Jinoyat kodeksi moddalari ta'limiy maqsadda — rasmiy matn: <a href="https://lex.uz" target="_blank" rel="noopener">lex.uz</a>. O'yin 18+.</div>
  </div>${tabs()}`;
}

// ---------------- 🏆 Reyting va 👥 Jamoa (server: iz-detektiv-bot worker) ----------------
const BOT = "Iz_detektiv_bot";
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const API = (LOCAL && localStorage.getItem("iz_api")) || "https://iz-detektiv-bot.sirli-davra.workers.dev";
const initData = () => (tg && tg.initData) || (LOCAL && localStorage.getItem("iz_test_init")) || "";
const inTg = () => !!initData();
const pk = (a, b) => (MAP[a] ? a : b);
async function call(path, body = {}) {
  try {
    const r = await fetch(API + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, initData: initData() }) });
    return await r.json();
  } catch (e) { return { error: "net" }; }
}
async function sync() {
  if (!inTg()) return;
  const solved = Object.entries(S.solved).map(([id, s]) => ({ id, pts: s.pts, at: s.at }));
  await call("/api/sync", { solved, pts: S.pts, arrests: S.arrests });
}
// Anonim tashrif hisobi (Telegram / sayt) — kuniga bir marta
(() => {
  const d = new Date(Date.now() + 18e6).toISOString().slice(0, 10);
  if (localStorage.getItem("iz_vday") === d) return;
  let v = localStorage.getItem("iz_vid");
  if (!v) { v = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]).join(""); localStorage.setItem("iz_vid", v); }
  call("/api/visit", { vid: v }).then((r) => r && r.ok && localStorage.setItem("iz_vday", d));
})();
const qs = new URLSearchParams(location.search);
const startParam = (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || "";
let inviteCode = (qs.get("team") || (startParam.startsWith("team_") ? startParam.slice(5) : "")).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
if (["top", "prize", "archive"].includes(qs.get("view"))) view = { name: qs.get("view") };
if (startParam === "prize") view = { name: "prize" };
if (inviteCode) view = { name: "team" };
const medal = (i) => (i < 3 ? (MAP.medal_3 && MAP["medal_" + (i + 1)] ? pic("medal_" + (i + 1), "md") : `<span class="mde">${["🥇", "🥈", "🥉"][i]}</span>`) : `<span class="rn">${i + 1}</span>`);
const notTg = () => `<div class="note">📱 Reytingga tushish va jamoa tuzish uchun o'yinni Telegram'da oching: <a href="https://t.me/${BOT}" target="_blank" rel="noopener">@${BOT}</a></div>`;

// ---------------- 🏆 Haftalik sovrinli ish ----------------
let PZ = null;
async function loadPrize() {
  const r = await call("/api/prize", { action: "status" });
  if (r.error) return PZ;
  PZ = r;
  const c = prizeCase();
  if (c && r.me) {
    // Server tanlagan variant — hamma uchun adolatli, javobni tarqatish foyda bermaydi
    if (S.variant[c.id] !== r.me.variant || S.prizeWeek !== r.week) {
      S.variant[c.id] = r.me.variant; delete S.prog[c.id]; S.prizeWeek = r.week; save();
    }
    const p = prog(c.id); p.attempts = r.me.attempts; if (r.me.failed) p.failed = true; save();
  }
  return PZ;
}
async function buyEntry() {
  if (!inTg()) return toast("Yo'llanma faqat Telegram ichida olinadi.");
  const r = await call("/api/prize", { action: "invoice" });
  if (r.error) return toast(esc(r.error));
  if (r.paid) { await loadPrize(); return renderPrize(); }
  const after = async (st) => {
    if (st !== "paid") return st === "failed" ? toast("To'lov amalga oshmadi.") : null;
    toast("✅ To'lov qabul qilindi! Ish ochilmoqda…"); haptic("heavy");
    for (let i = 0; i < 10; i++) { await loadPrize(); if (PZ && PZ.me) break; await new Promise((res) => setTimeout(res, 1500)); }
    if (view.name === "prize") renderPrize();
  };
  if (tg && tg.openInvoice) tg.openInvoice(r.link, after); else window.open(r.link, "_blank");
}
async function renderPrize() {
  const draw = () => {
    const p = PZ, c = prizeCase(), me = p && p.me;
    const left = p ? Math.max(0, p.ends - Date.now()) : 0, d = Math.floor(left / 86400000), h = Math.floor((left % 86400000) / 3600000), m = Math.floor((left % 3600000) / 60000);
    const cta = !inTg() ? notTg()
      : !p ? `<p class="muted">⏳ Yuklanmoqda…</p>`
      : !me && p.pending ? `<div class="mine">⏳ Chekingiz tekshirilmoqda. Admin pul tushganini tasdiqlashi bilan ish ochiladi va bot xabar beradi.</div><button class="btn" id="rel">🔄 Yangilash</button>`
      : !me ? `<p class="muted small center">🎟 Yo'llanma — <b>${sumFmt(p.entry)} so'm</b>. To'lov usulini tanlang:</p>
        ${!p.pay || p.pay.card ? `<button class="btn big gold" id="card">💳 Karta orqali — chek yuborasiz</button>` : ""}
        ${!p.pay || p.pay.stars ? `<button class="btn ${p.pay && !p.pay.card ? "big gold" : ""}" id="buy">⭐ Telegram Stars — ${p.stars} ⭐</button>` : ""}
        <p class="muted small">Karta: botda karta raqami chiqadi → ${sumFmt(p.entry)} so'm o'tkazasiz → chek skrinshotini botga yuborasiz → admin tasdiqlagach ish ochiladi.</p>`
      : me.done ? `<div class="mine">✔ Ishni ochdingiz: <b>${me.pts}</b> ochko${p.mine && p.mine.rank ? ` · hozir <b>#${p.mine.rank}</b>-o'rin` : ""}</div>`
      : me.failed ? `<p class="bad">✖ Bu hafta imkoniyatlar tugadi. Keyingi haftada omad!</p>`
      : `<button class="btn big" data-case="${c.id}">🔥 Tergovni boshlash ›</button><p class="muted small">Imkoniyat: ${3 - me.attempts}/3</p>`;
    app.innerHTML = `${topbar("Sovrinli ish", null)}
    <div class="page prizepage">
      <div class="hero prz">${pic(pk("prize_banner", "lb_podium"), "full")}<div class="ov"><small>🏆 HAFTALIK SOVRIN</small><b class="sum">${sumFmt(p ? p.prize : 100000)} so'm</b><span>⏳ ${d} kun ${h} soat ${m} daqiqa qoldi</span></div></div>
      ${c ? `<div class="case-mini">${pic(c.cover, "th")}<div><small>Bu haftaning ishi</small><b>${esc(c.title)}</b><small>${"★".repeat(c.stars)} · ${esc(c.dept)} · ${p ? p.players : "…"} qatnashchi</small></div></div>` : ""}
      ${cta}
      <div class="steps">
        <div>${pic("ic_case", "ti")}<b>1. Yo'llanma</b><small>${sumFmt(p ? p.entry : 10000)} so'm — ish siz uchun ochiladi</small></div>
        <div>${pic("ic_notebook", "ti")}<b>2. Tergov</b><small>Dalillar hafta davomida kunma-kun ochiladi</small></div>
        <div>${pic("ic_badge", "ti")}<b>3. Sud</b><small>3 ta imkoniyat. Javobni server tekshiradi</small></div>
        <div>${pic(pk("medal_1", "ic_badge"), "ti")}<b>4. G'olib</b><small>Dushanba 00:00 da eng yuqori ochko — ${sumFmt(p ? p.prize : 100000)} so'm</small></div>
      </div>
      <h2>📊 Shu hafta natijalari</h2>
      ${p && p.rows.length ? `<ol class="lb">${p.rows.map((x, i) => `<li class="${x.me ? "you" : ""} ${i < 3 ? "p" + (i + 1) : ""}">${medal(i)}<div><b>${esc(x.name)}</b><small>${i === 0 ? "💰 Hozircha g'olib" : ""}</small></div><em>${x.pts}</em></li>`).join("")}</ol>` : `<p class="muted">Hali hech kim ishni ochmadi. Birinchi bo'ling!</p>`}
      ${p && p.last ? `<div class="note">🏆 O'tgan hafta g'olibi: <b>${esc(p.last.name)}</b> — ${p.last.pts} ochko</div>` : ""}
      <p class="muted small">Ochko: aybdor 400 + usul 150 + sabab 150 + dalillar 250 gacha + kam urinish 150 gacha (maks. 1100). Teng bo'lsa — kim oldinroq ochgan. Har o'yinchida jinoyatchi boshqa bo'lishi mumkin. G'olibga bot xabar yuboradi, mukofot @isayevv_uzb orqali beriladi.</p>
      <a class="help" href="https://t.me/isayevv_uzb" target="_blank" rel="noopener"><span>🛟</span><div><b>To'lov yoki sovrin bo'yicha muammo?</b><small>@isayevv_uzb ga yozing</small></div><em>›</em></a>
    </div>${tabs()}`;
    const b = $("#buy"); if (b) b.onclick = buyEntry;
    const cd = $("#card"); if (cd) cd.onclick = () => {
      const u = `https://t.me/${BOT}?start=pay`;
      if (tg && tg.openTelegramLink) { tg.openTelegramLink(u); if (tg.close) setTimeout(() => tg.close(), 300); } else window.open(u, "_blank");
    };
    const rl = $("#rel"); if (rl) rl.onclick = async () => { await loadPrize(); draw(); };
  };
  draw();
  if (inTg()) { await loadPrize(); if (view.name === "prize") draw(); }
}

async function renderTop() {
  const scope = view.scope || "all";
  const T = [["all", "Umumiy"], ["week", "Haftalik"], ["prize", "🏆 Sovrin"], ["teams", "Jamoalar"]];
  app.innerHTML = `${topbar("Reyting", null)}
  <div class="page lbpage">
    <div class="hero sm">${pic(pk("lb_banner", "key_main"), "full")}<div class="ov"><h2>🏆 Eng yaxshi detektivlar</h2><p>${scope === "prize" ? "Haftalik sovrinli ish natijalari. G'olib pul mukofotini oladi." : scope === "week" ? "Shu hafta to'plangan ochkolar. Har dushanba yangilanadi." : scope === "teams" ? "Jamoa a'zolari ochkolarining yig'indisi." : "Barcha vaqt davomida to'plangan ochkolar."}</p></div></div>
    <nav class="seg">${T.map(([k, n]) => `<button class="${k === scope ? "on" : ""}" data-scope="${k}">${n}</button>`).join("")}</nav>
    ${inTg() ? "" : notTg()}
    <div id="lb"><p class="muted">⏳ Yuklanmoqda…</p></div>
  </div>${tabs()}`;
  if (inTg()) await sync();
  if (scope === "prize") {
    await loadPrize();
    if (view.name !== "top" || view.scope !== "prize") return;
    const p = PZ, box = $("#lb");
    if (!p) { box.innerHTML = `<p class="bad">Yuklab bo'lmadi. Internetni tekshiring.</p>`; return; }
    box.innerHTML = `<button class="prize sm" data-go="prize"><div class="ov"><b class="sum">${sumFmt(p.prize)} so'm</b><span>🎟 Yo'llanma ${sumFmt(p.entry)} so'm · 👥 ${p.players} qatnashchi ›</span></div></button>` +
      (p.rows.length ? `<ol class="lb">${p.rows.map((x, i) => `<li class="${x.me ? "you" : ""} ${i < 3 ? "p" + (i + 1) : ""}">${medal(i)}<div><b>${esc(x.name)}</b></div><em>${x.pts}</em></li>`).join("")}</ol>` : `<p class="muted">Bu hafta hali hech kim sovrinli ishni ochmadi.</p>`);
    return;
  }
  const r = await call("/api/top", { scope });
  if (view.name !== "top" || (view.scope || "all") !== scope) return;
  const box = $("#lb");
  if (r.error) { box.innerHTML = `<p class="bad">Reytingni yuklab bo'lmadi. Internetni tekshiring.</p>`; return; }
  const team = scope === "teams";
  box.innerHTML = (r.mine && r.mine.pts > 0 ? `<div class="mine">Sizning ${team ? "jamoangiz" : "o'rningiz"}: <b>#${r.mine.rank}</b> · ${r.mine.pts} ochko</div>` : inTg() && !team ? `<div class="mine">Hali reytingda yo'qsiz — birinchi ishni oching!</div>` : "") +
    (r.rows.length ? `<ol class="lb">${r.rows.map((x, i) => `<li class="${x.me ? "you" : ""} ${i < 3 ? "p" + (i + 1) : ""}">${medal(i)}<div><b>${esc(x.name)}</b><small>${team ? `👥 ${x.n} a'zo` : `✔ ${x.solved} ish${x.team ? ` · 👥 ${esc(x.team)}` : ""}`}</small></div><em>${x.pts}</em></li>`).join("")}</ol>`
      : `<div class="empty">${pic(pk("lb_empty", "bg_board"), "wide")}<p>Hali hech kim yo'q. Birinchi bo'ling!</p></div>`);
}

async function renderTeam() {
  app.innerHTML = `${topbar("Jamoa", null)}<div class="page team" id="tm"><p class="muted">⏳ Yuklanmoqda…</p></div>${tabs()}`;
  const box = $("#tm");
  if (!inTg()) { box.innerHTML = `<div class="hero sm">${pic(pk("team_banner", "P17-24"), "full")}</div><h2>👥 Jamoa bilan o'ynash</h2><p>5 kishigacha jamoa tuzing, do'stlaringizni kod, havola yoki QR orqali chaqiring. Har kim ishlarni o'zi ochadi — ochkolar jamoa reytingiga qo'shiladi.</p>${notTg()}`; return; }
  await sync();
  const r = await call("/api/team", { action: "get", code: inviteCode });
  if (view.name !== "team") return;
  if (r.error) { box.innerHTML = `<p class="bad">Ma'lumotni yuklab bo'lmadi. Internetni tekshiring.</p>`; return; }
  teamView(r.team, r.peek);
}
function teamView(t, peek) {
  const box = $("#tm"); if (!box) return;
  if (t) {
    inviteCode = "";
    const link = `https://t.me/${BOT}?start=team_${t.code}`;
    let qrImg = "";
    try { const q = qrcode(0, "M"); q.addData(link); q.make(); qrImg = q.createDataURL(6, 2); } catch (e) {}
    box.innerHTML = `<div class="hero sm">${pic(pk("team_banner", "P17-24"), "full")}<div class="ov"><small>JAMOA</small><h2>${esc(t.name)}</h2><p>🏆 Jamoalar orasida #${t.rank} · ${t.total} ochko</p></div></div>
      <h3>A'zolar (${t.members.length}/${t.max})</h3>
      <ol class="lb">${t.members.map((m, i) => `<li class="${m.me ? "you" : ""}">${medal(i)}<div><b>${esc(m.name)}${m.owner ? " 👑" : ""}</b><small>Shu hafta: ${m.week}</small></div><em>${m.pts}</em></li>`).join("")}</ol>
      ${t.members.length < t.max ? `<div class="invite"><h3>➕ Do'stni chaqirish</h3>
        <div class="code">Kod: <b>${t.code}</b></div>
        ${qrImg ? `<img class="qr" src="${qrImg}" alt="QR kod">` : ""}
        <p class="muted">Do'stingiz QR kodni telefon kamerasi bilan skanerlasin yoki havolani bossin.</p>
        <div class="row"><button class="btn" id="share">📤 Telegram'da yuborish</button><button class="btn ghost" id="copy">📋 Havolani nusxalash</button></div></div>` : `<p class="muted">Jamoa to'lgan.</p>`}
      <button class="btn ghost red-t" id="leave">🚪 Jamoadan chiqish</button>`;
    const s = $("#share"); if (s) s.onclick = () => { const u = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(`🕵️ «${t.name}» detektivlar jamoasiga qo'shil! IZ — detektiv o'yini.`)}`; tg && tg.openTelegramLink ? tg.openTelegramLink(u) : window.open(u, "_blank"); };
    const c = $("#copy"); if (c) c.onclick = async () => { try { await navigator.clipboard.writeText(link); toast("📋 Havola nusxalandi"); } catch (e) { prompt("Havola:", link); } };
    $("#leave").onclick = () => {
      modal(`<h3>Jamoadan chiqasizmi?</h3><p>Ochkolaringiz o'zingizda qoladi, lekin jamoa reytingidan chiqadi.</p><div class="row"><button class="btn red" id="leave-yes">Ha, chiqaman</button><button class="btn ghost" data-close>Yo'q</button></div>`);
      $("#leave-yes").onclick = async () => { closeModal(); const r = await call("/api/team", { action: "leave" }); if (r.error) return toast(r.error); toast("Jamoadan chiqdingiz"); teamView(null); };
    };
    return;
  }
  box.innerHTML = `<div class="hero sm">${pic(pk("team_banner", "P17-24"), "full")}<div class="ov"><h2>👥 Jamoa bilan o'ynash</h2><p>5 kishigacha. Har kim ishni o'zi ochadi — ochkolar jamoaga qo'shiladi.</p></div></div>
    ${peek ? `<div class="paper">${MAP.team_join ? pic("team_join", "wide") : ""}<h3>«${esc(peek.name)}» jamoasiga taklif</h3><p>Sizni shu jamoaga chaqirishdi.</p><button class="btn" id="join-peek">✅ Qo'shilish</button></div>` : ""}
    <div class="paper"><h3>🆕 Yangi jamoa tuzish</h3><input id="tname" maxlength="24" placeholder="Jamoa nomi, masalan: Kechki burgutlar"><button class="btn" id="create">Jamoa tuzish</button></div>
    <div class="paper"><h3>🔑 Kod bilan qo'shilish</h3><input id="tcode" maxlength="6" placeholder="6 belgili kod" style="text-transform:uppercase"><button class="btn ghost" id="join">Qo'shilish</button>
    <p class="muted">QR kod bo'lsa — telefon kamerasi bilan skanerlang, bot o'zi qo'shib qo'yadi.</p></div>`;
  const join = async (code) => { const r = await call("/api/team", { action: "join", code }); if (r.error) return toast(r.error); haptic("medium"); toast(`👥 «${esc(r.team.name)}» jamoasiga qo'shildingiz!`); teamView(r.team); };
  const jp = $("#join-peek"); if (jp) jp.onclick = () => join(peek.code);
  $("#join").onclick = () => { const c = $("#tcode").value.trim(); if (c.length < 6) return toast("Kod 6 belgidan iborat."); join(c); };
  $("#create").onclick = async () => { const n = $("#tname").value.trim(); if (n.length < 2) return toast("Jamoa nomini yozing."); const r = await call("/api/team", { action: "create", name: n }); if (r.error) return toast(r.error); haptic("medium"); toast("👥 Jamoa tuzildi!"); teamView(r.team); };
}

// ---------------- Ish ekrani ----------------
let C = null, P = null;
const TABS = [["brief", "Brifing"], ["scene", "Joylar"], ["lab", "Lab"], ["pc", "Kompyuter"], ["talk", "So'roq"], ["board", "Doska"], ["arrest", "⚖️ Sud"]];
function pay(n) {
  if (S.money < n) { toast(`💰 Pul yetmaydi (kerak: ${n}, bor: ${S.money}). Ish ochib pul ishlang.`); return false; }
  S.money -= n; save();
  const m = $("#money"); if (m) m.textContent = S.money;
  return true;
}
// Tayyor bo'lgan so'rov natijalarini qabul qilish
function collect() {
  let n = 0;
  for (const k in P.dbq) if (Date.now() >= P.dbq[k].until) { const { ev: e, miss } = P.dbq[k]; delete P.dbq[k]; if (!P.db.includes(k)) P.db.push(k); (Array.isArray(e) ? e : e ? [e] : []).forEach(addEv);
    if (miss) { P.miss = (P.miss || 0) + miss; toast(`❌ Noto'g'ri odam: <b>−${miss} ochko</b>`); haptic("heavy"); } n++; }
  if (n) save();
  return n;
}
const pending = () => Object.keys(P.labs).filter((e) => !labDone(e)).length + Object.keys(P.dbq).length;
const found = (e) => P.found.includes(e);
function addEv(e) { if (!found(e)) { P.found.push(e); save(); toast(`🔎 Yangi dalil: <b>${esc(C.evidence[e].name)}</b>`); haptic("medium"); } }
const labDone = (e) => P.labs[e] && Date.now() >= P.labs[e];
const weekStart = () => { const d = new Date(Date.now() + 5 * 3600000); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.getTime() - 5 * 3600000; };
const weekDay = () => Math.floor((Date.now() - (C.kind === "weekly" && setOf(C) === CUR ? weekStart() : P.start)) / 86400000) + 1;
const evOpen = (e) => !C.evidence[e].day || weekDay() >= C.evidence[e].day;

function renderCase() {
  C = getCase(view.id); P = prog(C.id); collect();
  const tab = view.tab || "brief";
  const pn = pending();
  app.innerHTML = `${topbar(C.title)}
  <div class="clock"><span>${MAP.coin ? pic("coin", "coin") : "💰"} <b id="money">${S.money}</b> tanga</span>${pn ? `<span class="pn">⏳ Kutilmoqda: ${pn}</span>` : ""}<span>⚖️ Imkoniyat: ${3 - P.attempts}/3</span></div>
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
    $("#cbody").innerHTML = `<h2>Joylar</h2><div class="places">${C.scenes.map((s) => `<button class="place" data-scene="${s.id}">${pic(s.img, "th")}<span><b>${esc(s.name)}</b><small>${P.visited.includes(s.id) ? `${s.ev.filter(found).length}/${s.ev.length} dalil topildi` : `Tekshirilmagan`}</small></span></button>`).join("")}</div>`;
    return;
  }
  const s = C.scenes.find((x) => x.id === sid);
  if (!P.visited.includes(sid)) { P.visited.push(sid); save(); }
  const left = s.ev.filter((e) => !found(e)).length;
  $("#cbody").innerHTML = `<button class="link" data-scene="">‹ Joylar</button><h2>${esc(s.name)}</h2>
    <p class="muted">Rasmni barmoq bilan bosib, dalil qidiring. Qolgan: <b>${left}</b></p>
    <div class="scene" id="scene">${pic(s.img, "sc")}${s.ev.map((e) => { const p = spot(sid, e); return `<i class="mark ${found(e) ? "f" : ""} ${P.hints.includes(sid + e) ? "h" : ""}" style="left:${p.x}%;top:${p.y}%" data-e="${e}"></i>`; }).join("")}<div class="lens" id="lens"></div></div>
    <div class="row"><button class="btn ghost" id="hint">💡 Maslahat (${HINT_PRICE} 💰)</button></div>
    <div class="evs">${s.ev.filter(found).map(evCard).join("")}</div>`;
  const sc = $("#scene");
  sc.addEventListener("pointerdown", (ev) => {
    const r = sc.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * 100, y = ((ev.clientY - r.top) / r.height) * 100;
    const lens = $("#lens"); lens.style.left = x + "%"; lens.style.top = y + "%"; lens.classList.remove("go"); void lens.offsetWidth; lens.classList.add("go");
    let best = null, bd = 1e9;
    s.ev.forEach((e) => { if (found(e)) return; const p = spot(sid, e); const d = Math.hypot((p.x - x) * r.width / 100, (p.y - y) * r.height / 100); if (d < bd) { bd = d; best = e; } });
    if (best && bd < Math.max(34, r.width * 0.09)) { addEv(best); scenes(); }
  });
  $("#hint").onclick = () => { const e = s.ev.find((x) => !found(x) && !P.hints.includes(sid + x)); if (!e) return toast("Bu yerda boshqa dalil yo'q."); if (!pay(HINT_PRICE)) return; P.hints.push(sid + e); save(); scenes(); };
}
function evCard(e) {
  const d = C.evidence[e];
  const lr = d.lab && labDone(e) ? `<div class="labres">🧪 ${esc(d.lab.r)}</div>` : "";
  return `<div class="ev">${pic(evImg(e), "evi")}<div><b>${esc(d.name)}</b><p>${esc(d.text)}</p>${lr}</div></div>`;
}

// --- Laboratoriya
function lab() {
  const list = P.found.filter((e) => C.evidence[e].lab);
  const slots = Object.keys(P.labs).filter((e) => !labDone(e)).length;
  $("#cbody").innerHTML = `<h2>🧪 Laboratoriya</h2><p class="muted">Bir vaqtda 2 ta tahlil. Natija haqiqiy vaqtda keladi — kutish yoki ⚡ pulga tezlashtirish mumkin.</p>
    ${list.length ? list.map((e) => { const d = C.evidence[e], t = LAB_TYPES[d.lab.t];
      const st = !P.labs[e] ? `<button class="btn sm" data-lab="${e}" ${slots >= 2 ? "disabled" : ""}>Yuborish · ⏱ ${LAB_MIN[d.lab.t] || 5} daq</button>` : labDone(e) ? `<div class="labres">✔ ${esc(d.lab.r)}</div>` : waitBox("lab:" + e, P.labs[e]);
      const im = labDone(e) && MAP["LAB-" + d.lab.t] ? "LAB-" + d.lab.t : evImg(e);
      return `<div class="ev">${pic(im, "evi")}<div><b>${esc(d.name)}</b><small>${pic(t.icon, "tico")} ${t.name}</small>${st}</div></div>`; }).join("") : `<p class="muted">Tahlil qilinadigan dalil hali yo'q. Avval voqea joyini tekshiring.</p>`}`;
}

function waitBox(key, until) {
  return `<div class="wait"><span data-until="${until}">⏳ ${fmt(until - Date.now())}</span><button class="btn sm gold" data-fast="${key}">${MAP.fast ? pic("fast", "coin") : "⚡"} Hozir olish · ${fastPrice(until)} 💰</button></div>`;
}

// --- Kompyuter
function pc() {
  const t = view.db || "person";
  const T = [["person", "ic_db_person", "Shaxslar"], ["cctv", "ic_db_cctv", "Kameralar"], ["billing", "ic_db_billing", "Billing"], ["bank", "ic_db_bank", "Bank"], ["search", "ic_warrant", "Tintuv"]];
  let body = "";
  if (t === "person") body = C.suspects.map((s) => { const k = "person:" + s.id, open = P.db.includes(k); return `<div class="ev">${pic(s.img, "face sm")}<div><b>${esc(s.name)}</b><small>${esc(s.role)}</small>${open ? `<p>${esc((C.db.person || {})[s.id] || "Ma'lumot yo'q.")}</p>` : `<button class="btn sm" data-q="${k}">Ma'lumot olish</button>`}</div></div>`; }).join("");
  else if (SUS_DB[t]) body = susRows(t).map((r) => {
    const k = r.k, open = P.db.includes(k) || (r.ev.length && r.ev.every(found)), q = P.dbq[k];
    const lock = r.day ? `<small class="bad">📅 ${r.day}-kuni ochiladi</small>` : "";
    const res = open ? (r.ev.length ? r.ev.map((e) => `<p>${esc(C.evidence[e].text)}</p>`).join("") : `<p class="bad">${esc(SUS_DB[t].no)} −${SUS_DB[t].fine} ochko.</p>`) : "";
    return `<div class="ev">${pic(r.s.img, "face sm")}<div><b>${esc(r.s.name)} — ${SUS_DB[t].q}</b><small>${esc(r.s.role)}</small>${open ? res : q ? waitBox("db:" + k, q.until) : lock || `<button class="btn sm" data-q="${k}">${SUS_DB[t].btn} · ⏱ ${DB_MIN[t] || 2} daq</button>`}</div></div>`;
  }).join("") + (C.db[t] || []).map((r, i) => susOf(r) ? "" : dbRow(t, T, r, i)).join("");
  else body = (C.db[t] || []).map((r, i) => dbRow(t, T, r, i)).join("") || `<p class="muted">Bu bazada bu ish bo'yicha ma'lumot yo'q.</p>`;
  $("#cbody").innerHTML = `<div class="terminal"><div class="tbar">MTB · ichki tizim</div><nav class="dbt">${T.map(([k, i, n]) => `<button class="${k === t ? "on" : ""}" data-db="${k}">${pic(i, "ti")}${n}</button>`).join("")}</nav>${SUS_DB[t] ? `<p class="muted small">⚠️ ${SUS_DB[t].warn}</p>` : ""}${body}</div>`;
}
function dbRow(t, T, r, i) {
    const k = t + ":" + i, e = r.ev, open = P.db.includes(k), q = P.dbq[k], need = (r.need || []).filter((x) => !found(x)), d = C.evidence[e];
    const lock = !evOpen(e) ? `<small class="bad">📅 ${d.day}-kuni ochiladi</small>` : need.length ? `<small class="bad">🔒 Asos yetarli emas — avval: ${need.map((x) => C.evidence[x].name).join(", ")}</small>` : "";
    return `<div class="ev">${pic(open ? evImg(e) : T.find((x) => x[0] === t)[1], "evi")}<div><b>${esc(r.q)}</b>${open ? `<p>${esc(d.text)}</p>` : q ? waitBox("db:" + k, q.until) : lock || `<button class="btn sm" data-q="${k}" data-ev="${e}">So'rov yuborish · ⏱ ${DB_MIN[t] || 2} daq</button>`}</div></div>`;
}
// Gumondor bo'yicha so'rovlar: ro'yxatda HAMMA gumondor turadi — kim aybdorligini o'yinchi o'zi topadi.
// Noto'g'ri odamni tanlasa — ochko ketadi.
const SUS_DB = {
  billing: { q: "telefon billingi", btn: "Billing so'rash", fine: 30, no: "Qo'ng'iroqlar va joylashuvda shubhali narsa yo'q.", warn: "Kimning billingini so'rashni o'zingiz hal qiling. Noto'g'ri odam — ochko ketadi." },
  bank: { q: "bank hisobi", btn: "Hisobni tekshirish", fine: 30, no: "Hisobda shubhali o'tkazma yo'q.", warn: "Kimning hisobini tekshirishni o'zingiz hal qiling. Noto'g'ri odam — ochko ketadi." },
  search: { q: "tintuv", btn: "Tintuv o'tkazish", fine: 60, no: "Tintuvda hech narsa topilmadi. Begunoh odam bezovta qilindi.", warn: "Istalgan gumondorni tintuv qilish mumkin. Adashsangiz — ochko ketadi." },
};
const susOf = (r) => C.suspects.find((s) => { const n = s.name.split(" ")[0]; return r.q.startsWith(n) || r.q.includes(" " + n); });
function susRows(t) {
  const rows = C.db[t] || [];
  // Shu bo'limdagi gumondor yozuvlari hali ochilmagan kun bo'lsa — hammasi bir xil yopiq turadi (hech narsa sezdirmasin)
  const days = rows.filter(susOf).map((r) => !evOpen(r.ev) && C.evidence[r.ev].day).filter(Boolean);
  const day = days.length ? Math.max(...days) : 0;
  return C.suspects.map((s) => ({ s, k: t + ":s:" + s.id, day, ev: rows.filter((r) => susOf(r) === s).map((r) => r.ev) }));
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
      return `<div><button class="btn sm ${asked ? "ghost" : ""}" data-ask="${i}">${esc(q.q)}</button>${asked && !done ? `<button class="btn sm red" data-show="${i}">📂 Dalil ko'rsatish</button>` : ""}</div>`; }).join("")}</div>`}`;
  const L = $(".log"); L.scrollTop = L.scrollHeight;
}
function ask(i) {
  const s = C.suspects.find((x) => x.id === view.sus), t = P.talk[s.id], q = s.q[i];
  if (!t.asked.includes(i)) { t.asked.push(i); t.lines.push(["me", q.q], ["him", q.a]); save(); }
  talk();
}
function showEv(i) {
  const s = C.suspects.find((x) => x.id === view.sus), q = s.q[i];
  const list = P.found.filter((e) => !C.evidence[e].lab || labDone(e) || true);
  modal(`<h3>Qaysi dalilni ko'rsatasiz?</h3><p class="muted">Kerakli dalillarning hammasini belgilang.</p><div class="pick">${list.map((e) => `<label>${pic(evImg(e), "evi")}<input type="checkbox" value="${e}"><span>${esc(C.evidence[e].name)}</span></label>`).join("") || "<p>Dalil yo'q.</p>"}</div>
    <div class="row"><button class="btn" id="do-show">Ko'rsatish</button><button class="btn ghost" data-close>Bekor</button></div>`);
  $("#do-show").onclick = () => {
    const sel = [...document.querySelectorAll(".pick input:checked")].map((x) => x.value);
    closeModal(); if (!sel.length) return;
    const t = P.talk[s.id];
    const ready = (e) => !C.evidence[e].lab || labDone(e) || !C.evidence[e].lab.r || C.evidence[e].lab.r === "—";
    const need = q.contra ? q.contra.ev : null;
    const ok = need && need.every((e) => sel.includes(e) && ready(e)) && sel.every((e) => need.includes(e));
    t.lines.push(["me", "📂 " + sel.map((e) => C.evidence[e].name).join(", ")]);
    if (ok) { t.asked.push("c" + i); t.lines.push(["him", q.contra.a]); t.mood = q.contra.confess ? "confess" : "nervous"; if (q.contra.confess) t.confess = true; haptic("heavy"); }
    else {
      // Javobga qarab o'yinchi o'zi xulosa chiqaradi: aybsiz odam xotirjam tushuntiradi, aybdor esa o'ziga tegishli dalilda asabiylashadi.
      const nm = s.name.split(" ")[0], guilty = s.guilty || (C.solution.who || []).includes(s.id);
      const about = (e) => { const d = C.evidence[e]; return [d.name, d.text, d.lab && labDone(e) ? d.lab.r : ""].join(" ").includes(nm); };
      const mine = sel.filter(about), key = sel.filter((e) => (C.solution.keys || []).includes(e) && ready(e));
      const pick = (a) => a[(t.lines.length + sel.length) % a.length];
      let a;
      if (guilty && (mine.length || key.length)) {
        t.mood = "nervous"; haptic("medium");
        a = pick(["(ko'zini olib qochdi) ...Bu hech narsani isbotlamaydi.", "Bu qayerdan chiqdi? Men... Tasodif bu, shunchaki tasodif.", "(peshonasidagi terni artdi) Men buni tushuntirib bera olaman... keyinroq.", "(uzoq jim qoldi) Siz meni ayblamoqchimisiz? Isbot qani?"]);
      } else if (mine.length) {
        t.mood = "calm";
        a = pick([`Ha, bu men bilan bog'liq — yashirmayman. Lekin jinoyatga aloqam yo'q: «${s.alibi}».`, `To'g'ri, bu meniki. Buning oddiy izohi bor. Yana aytaman: «${s.alibi}» — tekshiring.`]);
      } else {
        t.wrong++; t.mood = guilty ? "calm" : "angry";
        a = t.wrong >= 3 ? "Bo'ldi! Advokatimsiz boshqa gapirmayman." : guilty ? pick(["Menga bu nimaga kerak? Hech narsa bilmayman.", "Bu menga aloqasi yo'q. Vaqtimni olmang."]) : pick([`Bu dalilni birinchi ko'rishim. Menga aloqasi yo'q — «${s.alibi}».`, `Buning menga nima aloqasi bor? Tekshiravering: «${s.alibi}».`]);
        if (t.wrong >= 3) t.lawyer = true;
      }
      t.lines.push(["him", a]);
    }
    save(); talk();
  };
}

// --- Doska
function board() {
  $("#cbody").innerHTML = `<div class="cork">${pic("bg_board", "bgimg")}
    <h2>📌 Tergov doskasi</h2>
    <div class="pins">${C.suspects.map((s) => { const m = P.marks[s.id] || ""; return `<div class="pin sus ${m}" data-mark="${s.id}">${pic(s.img, "face")}<b>${esc(s.name)}</b><small>${m === "red" ? "🔴 Shubhali" : m === "green" ? "🟢 Toza" : "Belgilash uchun bosing"}</small></div>`; }).join("")}</div>
    <h3>Dalillar (${P.found.length})</h3>
    <div class="pins">${P.found.map((e) => `<div class="pin">${pic(evImg(e), "evi")}<b>${esc(C.evidence[e].name)}</b><small>${esc(C.evidence[e].text)}${C.evidence[e].lab && labDone(e) ? " · 🧪 " + esc(C.evidence[e].lab.r) : ""}</small></div>`).join("") || "<p class='muted'>Hali dalil yo'q.</p>"}</div></div>`;
}

// --- Sud: o'yinchi ishni tayyorlab topshiradi, sudya tekshiradi va moddani o'zi belgilaydi
const judgeFace = () => (MAP.judge_reject ? "judge_reject" : "char_judge");
function arrest() {
  const sol = C.solution;
  $("#cbody").innerHTML = `<div class="paper">
    <h2>⚖️ Ishni sudga topshirish</h2><p class="muted">Ayblovni tayyorlang va sudyaga topshiring. Qaysi moddani qo'llashni sud o'zi hal qiladi. Imkoniyatlar: <b>${3 - P.attempts}/3</b>.</p>
    <h3>1. KIM AYBDOR?</h3><div class="pick">${C.suspects.map((s) => `<label>${pic(s.img, "face sm")}<input type="checkbox" name="who" value="${s.id}"><span>${esc(s.name)}</span></label>`).join("")}</div>
    <h3>2. QANDAY QILGAN?</h3>${sol.hows.map((h, i) => `<label class="opt"><input type="radio" name="how" value="${i}"> ${esc(h)}</label>`).join("")}
    <h3>3. NEGA QILGAN?</h3>${sol.whys.map((h, i) => `<label class="opt"><input type="radio" name="why" value="${i}"> ${esc(h)}</label>`).join("")}
    <h3>4. SUDGA DALILLAR (3–5)</h3><div class="pick">${P.found.map((e) => `<label>${pic(evImg(e), "evi")}<input type="checkbox" name="ev" value="${e}"><span>${esc(C.evidence[e].name)}</span></label>`).join("") || "<p class='muted'>Dalil yo'q.</p>"}</div>
    <button class="btn red" id="do-arrest">⚖️ Sudyaga topshirish</button></div>`;
  $("#do-arrest").onclick = async () => {
    const who = [...document.querySelectorAll("[name=who]:checked")].map((x) => x.value);
    const how = document.querySelector("[name=how]:checked"), why = document.querySelector("[name=why]:checked");
    const ev = [...document.querySelectorAll("[name=ev]:checked")].map((x) => x.value);
    if (!who.length || !how || !why) return toast("Kim, qanday va nega — hammasini belgilang.");
    if (ev.length < 3 || ev.length > 5) return toast("Sudga 3 tadan 5 tagacha dalil tanlang.");
    const good = ev.filter((e) => sol.keys.includes(e));
    const right = who.length === sol.who.length && who.every((w) => sol.who.includes(w));
    const reject = (title, why, fine) => {
      P.attempts++; S.pts = Math.max(0, S.pts - fine); if (P.attempts >= 3) P.failed = true; save();
      modal(`${pic(judgeFace(), "face xl")}<div class="stamp red">ISH QAYTARILDI</div><h3>Sudya: «${title}»</h3><p>${why}</p><p class="bad">−${fine} ochko</p>
        <p>${P.attempts >= 3 ? "<b>Imkoniyatlar tugadi.</b> Ish yopildi, aybdor jazosiz qoldi." : `Qolgan imkoniyatlar: <b>${3 - P.attempts}</b>. Tergovni davom ettiring.`}</p><button class="btn" data-close>Tushunarli</button>`);
      haptic("heavy");
      if (P.failed) setTimeout(() => go("home"), 300); else renderCase();
    };
    // 🏆 Sovrinli ish: hukmni server chiqaradi (aldashning iloji yo'q)
    if (C.kind === "weekly" && setOf(C) === CUR) {
      const btn = $("#do-arrest"); btn.disabled = true; btn.textContent = "⏳ Sudya ko'rib chiqmoqda…";
      const r = await call("/api/prize", { action: "submit", who, how: +how.value, why: +why.value, ev, miss: P.miss || 0 });
      if (r.error) { btn.disabled = false; btn.textContent = "⚖️ Sudyaga topshirish"; return toast(esc(r.error === "net" ? "Internet bilan muammo." : r.error)); }
      if (!r.ok) {
        P.attempts = r.attempts - 1; // reject() bittaga oshiradi
        if (r.reason === "who") { S.wrong++; return reject("Ayb isbotlanmadi.", "Ko'rsatilgan shaxsning alibisi tasdiqlandi. Siz begunoh odamni aybladingiz. Haqiqiy aybdor hali ozodlikda.", 300); }
        return reject("Dalillar yetarli emas.", "Taqdim etilgan dalillar ayblovni isbotlamaydi. Ayblanuvchini jinoyat bilan bog'laydigan dalillarni keltiring.", 100);
      }
      const r2 = r.pts / 1100, grade = r2 > 0.85 ? "S" : r2 > 0.7 ? "A" : r2 > 0.55 ? "B" : r2 > 0.4 ? "C" : "D", money = Math.round(r.pts / 8);
      S.solved[C.id] = { pts: r.pts, grade, money, at: Date.now(), how: +how.value === sol.how, why: +why.value === sol.why, who, prize: true };
      const before = rankOf(S.pts);
      S.pts += r.pts; S.money += money; S.arrests += who.length; save(); sync();
      if (PZ) PZ.me = { ...(PZ.me || {}), done: true, pts: r.pts };
      setTimeout(() => toast(`🏆 Sovrin reytingida: #${r.rank}-o'rin`), 600);
      return go("verdict", { id: C.id, rankUp: rankOf(S.pts) > before });
    }
    if (!right) { S.wrong++; return reject("Ayb isbotlanmadi.", "Ko'rsatilgan shaxsning alibisi tasdiqlandi. Siz begunoh odamni aybladingiz. Haqiqiy aybdor hali ozodlikda.", 300); }
    if (good.length < 2) return reject("Dalillar yetarli emas.", "Taqdim etilgan dalillar ayblovni isbotlamaydi. Ayblanuvchini jinoyat bilan bog'laydigan dalillarni keltiring.", 100);
    // Ochko
    const mult = [1, 1, 1.5, 2, 3, 4][C.stars];
    let pts = 400 + (+how.value === sol.how ? 150 : 0) + (+why.value === sol.why ? 150 : 0) + Math.min(250, good.length * 50);
    pts += Math.max(0, 200 - P.hints.length * 40) + Math.round(150 * Math.max(0, 1 - P.attempts / 3));
    pts = Math.max(50, Math.round(Math.max(100, pts) * mult) - (P.miss || 0));
    const max = (400 + 150 + 150 + 250 + 200 + 150) * mult;
    const r = pts / max, grade = r > 0.85 ? "S" : r > 0.7 ? "A" : r > 0.55 ? "B" : r > 0.4 ? "C" : "D";
    const money = Math.round(pts / 8);
    S.solved[C.id] = { pts, grade, money, at: Date.now(), how: +how.value === sol.how, why: +why.value === sol.why, who, miss: P.miss || 0 };
    const before = rankOf(S.pts);
    S.pts += pts; S.money += money; S.arrests += who.length; save(); sync();
    go("verdict", { id: C.id, rankUp: rankOf(S.pts) > before });
  };
}

// ---------------- Hibs sahnasi + sud qarori ----------------
function renderVerdict() {
  const c = getCase(view.id), sv = S.solved[c.id], v = c.verdict, pl = PLACES[v.place];
  const names = (sv.who || c.solution.who).map((w) => c.suspects.find((s) => s.id === w).name).join(", ");
  app.innerHTML = `${topbar("Sud qarori", "home")}
  <div class="page verdict">
    <div class="scene-arr">${pic("arr_door", "wide")}<p>Sud ayblovni qabul qildi. Tezkor guruh eshikni taqillatdi… <b>${esc(names)}</b> hibsga olindi.</p></div>
    <div class="score"><div class="grade g${sv.grade}">${sv.grade}</div><div><b>+${sv.pts} ochko</b><small>Usul ${sv.how ? "✔" : "✖"} · Sabab ${sv.why ? "✔" : "✖"}${sv.miss ? ` · Xato so'rovlar −${sv.miss}` : ""}${sv.money ? ` · +${sv.money} 💰` : ""}</small></div></div>
    ${view.rankUp ? `<div class="rankup">${pic("ban_rankup", "wide")}<h3>🎖 Yangi unvon: ${RANKS[rankOf(S.pts)].name}!</h3></div>` : ""}
    <div class="paper court">${pic(MAP.judge_accept ? "judge_accept" : "court_verdict", "wide")}
      <div class="stamp red">SUD QARORI</div>
      <p><b>Ayblanuvchi:</b> ${esc(names)} (o'ylab topilgan shaxs)</p>
      <p><b>Sud qo'llagan modda:</b> O'zbekiston Respublikasi Jinoyat kodeksi, ${c.solution.article}-modda — ${esc(c.solution.articleName)}</p>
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
  if (d.scope) { view.scope = d.scope; haptic(); return renderTop(); }
  if (d.case) return go("case", { id: d.case, tab: "brief" });
  if (d.verdict) return go("verdict", { id: d.verdict });
  if (d.tab) { view.tab = d.tab; view.scene = null; view.sus = null; haptic(); return renderCase(); }
  if (d.scene !== undefined && view.name === "case") { view.scene = d.scene || null; return scenes(); }
  if (d.lab) { const m = LAB_MIN[C.evidence[d.lab].lab.t] || 5; P.labs[d.lab] = Date.now() + m * 60000; save(); toast(`🧪 Tahlilga yuborildi. Natija ${m} daqiqada.`); return renderCase(); }
  if (d.fast) {
    const [kind, ...rest] = d.fast.split(":"), k = rest.join(":");
    const until = kind === "lab" ? P.labs[k] : P.dbq[k] && P.dbq[k].until;
    if (!until || Date.now() >= until) return renderCase();
    if (!pay(fastPrice(until))) return;
    if (kind === "lab") P.labs[k] = Date.now() - 1; else P.dbq[k].until = Date.now() - 1;
    save(); collect(); haptic("medium"); toast("⚡ Natija tayyor!"); return renderCase();
  }
  if (d.db) { view.db = d.db; return pc(); }
  if (d.q) {
    const t = d.q.split(":")[0], m = DB_MIN[t];
    if (d.q.split(":")[1] === "s") {
      const r = susRows(t).find((x) => x.k === d.q); if (!r || r.day || P.db.includes(d.q) || P.dbq[d.q]) return pc();
      P.dbq[d.q] = { until: Date.now() + m * 60000, ev: r.ev, miss: r.ev.length ? 0 : SUS_DB[t].fine }; save(); toast(`📨 So'rov yuborildi. Javob ${m} daqiqada.`); return renderCase();
    }
    if (!m) { P.db.push(d.q); if (d.ev) addEv(d.ev); save(); return pc(); }
    P.dbq[d.q] = { until: Date.now() + m * 60000, ev: d.ev || null }; save(); toast(`📨 So'rov yuborildi. Javob ${m} daqiqada.`); return renderCase();
  }
  if (d.sus !== undefined && view.name === "case") { view.sus = d.sus || null; return talk(); }
  if (d.ask) return ask(+d.ask);
  if (d.show) return showEv(+d.show);
  if (d.mark) { const m = P.marks[d.mark]; P.marks[d.mark] = m === "red" ? "green" : m === "green" ? "" : "red"; save(); return board(); }
});

// Real vaqt: kutish hisoblagichlari va tayyor natijalar
setInterval(() => {
  if (view.name !== "case" || !P) return;
  document.querySelectorAll("[data-until]").forEach((w) => { w.textContent = "⏳ " + fmt(+w.dataset.until - Date.now()); });
  document.querySelectorAll("[data-fast]").forEach((b) => { const [kind, ...r] = b.dataset.fast.split(":"), k = r.join(":"); const u = kind === "lab" ? P.labs[k] : P.dbq[k] && P.dbq[k].until; if (u) { const t = b.lastChild; if (t && t.nodeType === 3) t.textContent = ` Hozir olish · ${fastPrice(u)} 💰`; } });
  const labReady = Object.keys(P.labs).some((e) => labDone(e) && !(P.seen || []).includes(e));
  if (collect() || labReady) {
    P.seen = Object.keys(P.labs).filter(labDone); save();
    if (labReady) toast("🧪 Laboratoriya natijasi tayyor!");
    if ($("#modal").classList.contains("hidden")) renderCase();
  }
}, 1000);

render();
