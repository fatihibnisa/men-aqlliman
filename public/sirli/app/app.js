// =====================================================
//  SIRLI DAVRA — Telegram Mini App
//  🏠 O'yin (onlayn / do'stlar / botlar) · 🎭 Rollar · 🛒 Do'kon · 👤 Profil · 📖 Qoidalar
//  O'yin botdagi aynan o'sha dvigatelda ishlaydi.
// =====================================================
import { THEMES, THEME_IDS, MECH, HOW } from "./themes.js";
import * as E from "./engine.js";
import * as S from "./shop.js";
import * as RM from "./room.js";

const tg = window.Telegram && window.Telegram.WebApp;
try { tg && tg.ready(); tg && tg.expand(); tg && tg.setHeaderColor && tg.setHeaderColor("#1a1033"); } catch (e) {}

const IMG = "../";
const $ = (s) => document.querySelector(s);

// ---------------- Emoji -> rasmli ikon (butun Mini App bo'ylab) ----------------
const EMO = {"⌨":"keys","🔁":"again","🔄":"reload","🔗":"link","📨":"invite","📱":"phone","⏰":"clock","💡":"tip","📋":"list","📜":"scroll","📖":"book","📝":"note",
  "⭐":"star","⏩":"skip","➤":"send","✕":"close","✅":"check","✓":"check","⏳":"wait","🔔":"bell","📚":"books","🎒":"bag","📞":"call","😬":"awk","🏠":"house",
  "📒":"journal","💻":"laptop","🕴":"suit","☕":"coffee","🍽":"plate","❌":"x","🌻":"seeds","🐕":"dog","🧳":"suitcase","👴":"elder","🚶":"walk","👇":"down",
  "😤":"angry","🙂":"calm","🙏":"please","👍":"like","🤨":"sus","👀":"eyes","😄":"lol","😅":"sweat","😊":"smile","😏":"smirk","😕":"sad","😢":"cry",
  "🎬":"clap","✋":"hand","⛔":"stop","💥":"boom","📴":"offline","🤣":"rofl","🚨":"siren","🔍":"search","🔎":"search","😴":"sleep","😮‍💨":"phew","😱":"scream","🤔":"think",
  "⚖":"tie","💔":"broken","💞":"love","🛡":"shield","🧿":"nazar","🤷":"shrug","😇":"angel","😈":"devil","🐺":"wolf","🤡":"clown","🤝":"allies","👥":"team",
  "💀":"skull","👻":"ghost","🤫":"shh","🦹":"villain","🕵":"detective","🎭":"masks","🌙":"night","☀":"day","🌅":"morning","🗣":"talk","🗳":"vote","🏁":"end",
  "🌄":"banner","✨":"sparkle","🥇":"gold","🥈":"silver","🥉":"bronze","🎉":"party","🎊":"party","🚀":"rocket","🚪":"door","👋":"wave","🤖":"bot","🔒":"lock","📢":"loud",
  "🪙":"coin","💰":"moneybag","🎁":"gift","🧪":"potion","🧲":"magnet","🎯":"target","👑":"vip","🛒":"shop","🏪":"shop","👤":"profile","🏆":"trophy","🌟":"starburst","💬":"chat","🌍":"globe",
  "🔥":"fire","⬆":"up","🏅":"medal","🎖":"rank","🧰":"items","🖼":"frame",
  "🏘":"/ikon_mahalla.png","🏫":"/ikon_maktab.png","🎓":"/ikon_univer.png","💼":"/ikon_ofis.png",
  "🖥":"monitor","🛗":"lift","📊":"chart","📦":"box","🥀":"wilt","🚫":"ban"};
const EMO_RE = new RegExp("(?<!‍)(" + Object.keys(EMO).sort((a, b) => b.length - a.length).join("|") + ")\uFE0F?", "gu");
const EMO_SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "OPTION", "SELECT", "TITLE"]);
function iconize(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (EMO_SKIP.has(n.parentNode && n.parentNode.nodeName) ? 2 : (EMO_RE.lastIndex = 0, EMO_RE.test(n.data) ? 1 : 2)) });
  const list = []; while (w.nextNode()) list.push(w.currentNode);
  for (const n of list) {
    const frag = document.createDocumentFragment(); let last = 0; EMO_RE.lastIndex = 0; let m;
    while ((m = EMO_RE.exec(n.data))) {
      if (m.index > last) frag.append(n.data.slice(last, m.index));
      const im = document.createElement("img"); im.className = "ei"; im.decoding = "async"; im.alt = m[0]; const v = EMO[m[1]]; im.src = v[0] === "/" ? IMG + v.slice(1) : `${IMG}ico/${v}.png`; frag.append(im);
      last = m.index + m[0].length;
    }
    if (last < n.data.length) frag.append(n.data.slice(last));
    n.replaceWith(frag);
  }
}
new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) iconize(n); else if (n.nodeType === 3 && n.parentNode) iconize(n.parentNode); })
  .observe(document.documentElement, { childList: true, subtree: true, characterData: false });
document.addEventListener("DOMContentLoaded", () => iconize(document.body));
if (document.body) iconize(document.body);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// Adminga murojaat
const ADMIN_URL = "https://t.me/isayevv_uzb";
const ADMIN_BOX = `<button class="admin-btn" data-admin><img class="ei" src="${IMG}ico/profile.png" alt=""><span><b>Adminga murojaat</b><small>Savol, taklif yoki muammo — @isayevv_uzb</small></span></button>`;
document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-admin]")) return;
  if (tg && tg.openTelegramLink) tg.openTelegramLink(ADMIN_URL); else window.open(ADMIN_URL, "_blank");
});
const haptic = (t = "light") => { try { tg && tg.HapticFeedback && tg.HapticFeedback.impactOccurred(t); } catch (e) {} };
const store = {
  get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
};

let themeId = THEMES[store.get("sd_theme")] ? store.get("sd_theme") : "mahalla";
const T = () => THEMES[themeId];
const SIDES = ["good", "evil", "neutral"];
const ORDER = Object.keys(MECH);

// Har bir rol uchun maslahat
const TIP = {
  oddiy: "Ko'p gapir, lekin dalil bilan. Kim kimga ovoz berganini eslab qol — yovuzlar bir-birini himoya qiladi.",
  tergovchi: "O'zingni darhol oshkor qilma — yovuzlar seni birinchi bo'lib chiqaradi. Topganingni to'g'ri paytda ayt.",
  himoyachi: "Eng foydali va ko'p gapiradigan odamni himoya qil — yovuzlar aynan o'shani nishonga oladi.",
  rahbar: "Ovozing 2 ta — ehtiyot bo'lib ishlat. Bekor qilishni eng xavfli vaziyatga saqla.",
  sirchi: "Bilganingni \"yangilik\" qilib ber, lekin qayerdan bilganingni aytma.",
  kuzatuvchi: "Yovuzlar kimga hujum qilishini taxmin qil va o'shani kuzat — kim kelganini ko'rasan.",
  chalgituvchi: "Eng shubhali odamni band qil — u tunda hech narsa qila olmaydi.",
  qasoskor: "Seni chiqarishsa, eng shubhali odamni o'zing bilan olib ket.",
  boglovchi: "Ishonchli ikki kishini juftla... yoki drama boshla 😏",
  boshliq: "Tekshiruvda toza chiqasan — o'zingni eng ishonchli odamdek tut.",
  azo: "Jim turma! \"Detektiv\" bo'lib ko'rin, boshqalarni ayblab tur.",
  niqoblovchi: "Eng ko'p shubha tushgan sherigingni yashir.",
  aygoqchi: "Tergovchini topsang — sheriklaring uni birinchi chiqaradi.",
  masxaraboz: "Ozgina shubhali bo'l, lekin haddan oshirma. Seni haydashsa — yutasan!",
  yolgiz: "Ikki tomonni bir-biriga qarshi qo'y, o'zing esa soyada qol.",
  omon: "Hech kimga dushman bo'lma, ko'zga tashlanmay yur.",
};
const WHEN = (m) => (MECH[m].night ? "🌙 Tunda harakat qiladi" : m === "rahbar" ? "☀️ Kunduzi kuchli" : m === "qasoskor" ? "💥 Chiqarilganda" : "☀️ Kunduzi ovoz beradi");

const picHTML = (m, big = false) => {
  const r = T().roles[m];
  return r.img ? `<img src="${IMG}${r.img}" alt="${esc(r.name)}" loading="lazy">` : `<span class="emo">${r.emoji}</span>`;
};

// ---------------- Mavzu tanlash ----------------
function renderThemes() {
  $("#themes").innerHTML = THEME_IDS.map((id) => `<button class="chip ${id === themeId ? "on" : ""}" data-t="${id}"><img src="${IMG}${THEMES[id].icon}" alt="">${THEMES[id].title.replace(/^\S+\s/, "")}</button>`).join("");
}
$("#themes").addEventListener("click", (e) => {
  const b = e.target.closest("[data-t]");
  if (!b || b.dataset.t === themeId) return;
  themeId = b.dataset.t;
  store.set("sd_theme", themeId);
  haptic();
  renderAll();
});

// ---------------- 🎭 Rollar ----------------
function renderRoles() {
  const t = T();
  let html = "";
  for (const s of SIDES) {
    const ms = ORDER.filter((m) => MECH[m].side === s);
    html += `<div class="side-h ${s}">${s === "neutral" ? "Yolg'izlar" : esc(t.team[s])}<small>${ms.length} ta rol</small></div><div class="grid">`;
    for (const m of ms) {
      const r = t.roles[m];
      html += `<button class="card ${s}" data-m="${m}">
        <div class="pic">${picHTML(m)}</div>
        ${r.img ? "" : `<span class="soon">rasm tez kunda</span>`}
        <div class="meta"><div class="nm">${esc(r.name)}</div><div class="tag">${WHEN(m)}</div></div>
      </button>`;
    }
    html += "</div>";
  }
  $("#view-roles").innerHTML = html;
}
$("#view-roles").addEventListener("click", (e) => {
  const c = e.target.closest("[data-m]");
  if (c) openRole(c.dataset.m);
});

function openRole(m) {
  const t = T(), r = t.roles[m], s = MECH[m].side;
  haptic("medium");
  $("#modal-card").className = `modal-card ${s}`;
  $("#modal-card").innerHTML = `
    <div class="hero">${picHTML(m, true)}<button class="close" data-close>✕</button></div>
    <div class="body">
      <span class="badge">${s === "neutral" ? "🎭 Yolg'iz" : s === "good" ? "😇 " + esc(t.team.good) : "😈 " + esc(t.team.evil)}</span>
      <h2>${esc(r.name)}</h2>
      <p class="phrase">"${esc(r.phrase)}"</p>
      <div class="box"><b>📋 Nima qiladi</b>${esc(HOW[m])}</div>
      <div class="box"><b>⏰ Qachon</b>${WHEN(m)}</div>
      <div class="box"><b>💡 Maslahat</b>${esc(TIP[m])}</div>
    </div>`;
  $("#modal").classList.add("show");
}
$("#modal").addEventListener("click", (e) => {
  if (e.target.id === "modal" || e.target.closest("[data-close]")) $("#modal").classList.remove("show");
});

// ---------------- 📖 Qanday o'ynaladi ----------------
function renderRules() {
  const t = T(), R = t.roles;
  const ri = (r) => `<img class="ri" src="${IMG}${r.img}" alt="" loading="lazy" decoding="async">`;
  const ni = (r) => `<img src="${IMG}${r.img}" alt="" loading="lazy" decoding="async">`;
  const steps = [
    ["📝", "Ro'yxat", `Guruhda <b>/oyin</b> deb yozing va mavzuni tanlang. Hamma <b>✋ Qo'shilish</b> tugmasini bosib, botda Start bosadi. Kamida 4 kishi kerak.`, t.cover],
    ["🎭", "Yashirin rol", `Har kimga shaxsiy chatda roli keladi — rasmi va vazifasi bilan. Uni hech kimga ko'rsatmang! 🤫 Masalan: ${ri(R.tergovchi)} <b>${esc(R.tergovchi.name)}</b> yoki ${ri(R.boshliq)} <b>${esc(R.boshliq.name)}</b>.`, R.tergovchi.img],
    ["🌙", t.night, `Guruh jim bo'ladi. Rollar shaxsiy chatda tugmalar orqali harakat qiladi: ${esc(t.team.evil)} birovni chiqaradi, ${ri(R.tergovchi)} tekshiradi, ${ri(R.himoyachi)} himoya qiladi...`, t.nightImg],
    ["🌅", "Tong", "Bot guruhga tunda nima bo'lganini kulgili hikoya qilib beradi: kim chiqdi, uning roli nima edi.", t.morningImg],
    ["🗣️", t.day, "Hamma gaplashadi: ayblaydi, himoyalanadi, qasam ichadi 😄 Kim yolg'on gapiryapti?", null],
    ["🗳️", "Ovoz berish", "Tugmalar orqali ovoz beriladi. Eng ko'p ovoz olgan odam chiqariladi. Kim kimga ovoz bergani hammaga ko'rinadi.", null],
    ["🔁", "Yana tun", "Shunday qilib tun va kun almashib turadi, toki bir tomon yutmaguncha.", null],
  ];
  let html = `<div class="hero-banner"><img src="${IMG}${t.cover}" alt=""><div class="ov"><h1>${t.title}</h1><p>Kim yovuz? Topa olasanmi? 🕵️</p></div></div>`;
  html += steps.map(([ic, h, p, img], i) => `<div class="step"><div class="num">${i + 1}</div><div><h3>${esc(h)}</h3><p>${p}</p>${img ? `<img src="${IMG}${img}" alt="" loading="lazy">` : ""}</div></div>`).join("");
  html += `<div class="h2">🏆 Kim yutadi?</div>
    <div class="step"><div class="num" style="background:linear-gradient(135deg,#2ed3a1,#16a37a);box-shadow:0 4px 0 #0d6e52">${ni(R.rahbar)}</div><div><h3>${esc(t.team.good)}</h3><p>Barcha yovuzlarni topib chiqarsa.</p></div></div>
    <div class="step"><div class="num">${ni(R.boshliq)}</div><div><h3>${esc(t.team.evil)}</h3><p>Soni qolganlarga tenglashsa.</p></div></div>
    <div class="step"><div class="num" style="background:linear-gradient(135deg,#ffb340,#ff7a1a);box-shadow:0 4px 0 #b4530a">${ni(R.masxaraboz)}</div><div><h3>Yolg'izlar</h3><p>${ri(R.masxaraboz)} ${esc(R.masxaraboz.name)} — ovoz bilan chiqarilsa; ${ri(R.yolgiz)} ${esc(R.yolgiz.name)} — oxirgi qolsa; ${ri(R.omon)} ${esc(R.omon.name)} — oxirigacha tirik qolsa.</p></div></div>`;
  html += `<div class="h2">👥 Necha kishi — qaysi rollar</div><div class="box"><table class="counts">` +
    [4, 6, 8, 10, 13, 17].map((n) => {
      const roles = E.rolesFor(n);
      const cnt = {};
      roles.forEach((m) => (cnt[m] = (cnt[m] || 0) + 1));
      return `<tr><td>${n} kishi</td><td>${Object.entries(cnt).map(([m, c]) => `${ri(R[m])}${c > 1 ? "×" + c : ""}`).join(" ")}</td></tr>`;
    }).join("") + `</table></div>`;
  html += `<div class="h2">⌨️ Buyruqlar</div><div class="box">
    <b>/oyin</b> yangi o'yin · <b>/boshlash</b> darhol boshlash · <b>/uzaytir</b> +30 soniya · <b>/chiqish</b> ro'yxatdan chiqish · <b>/sinov</b> 3 ta sinov o'yinchi · <b>/rollar</b> · <b>/stop</b> (admin) · <b>/admin</b> adminga murojaat</div>` + ADMIN_BOX;
  $("#view-rules").innerHTML = html;
}

// =====================================================
//  SERVER, PROFIL VA UMUMIY YORDAMCHILAR
// =====================================================
const API = "https://sirli-davra.sirli-davra.workers.dev";
const qs = new URLSearchParams(location.search);
const INIT = (tg && tg.initData) || "";
// Faqat ishlab chiquvchi sinovi uchun (?dev=KALIT&uid=..)
const DEV = qs.get("dev") ? { key: qs.get("dev"), uid: qs.get("uid") || "777", name: qs.get("name") || "Dev" } : null;
const AUTH = !!(INIT || DEV);
const TGU = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
const MY_NAME = TGU ? [TGU.first_name, TGU.last_name].filter(Boolean).join(" ") : DEV ? DEV.name : "Sen";

let ME = null;          // to'liq profil (serverdan)
let CAT = null;         // katalog

function toast(text, ms = 2200) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), ms);
}
async function api(act, body = {}) {
  try {
    const r = await fetch(`${API}/api/${act}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ init: INIT, dev: DEV, ...body }) });
    return await r.json();
  } catch (e) { return { ok: false, err: "Internet bilan muammo 😕" }; }
}
// Rasm yuklanmasa — emoji ko'rinadi (rasmlar hali tayyorlanmoqda)
const pic = (src, emoji, cls = "") => `<span class="pic2 ${cls}"><img src="${IMG}${src}" alt="" loading="lazy" onerror="this.parentNode.classList.add('noimg')"><b>${emoji}</b></span>`;
const fmtN = (n) => String(n ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const RANK = (id) => S.RANKS.find((r) => r.id === id) || S.RANKS[0];
const FR = (id) => S.itemById(id) || S.itemById("f1");

// Avatar + ramka
function avatar(p, size = 56) {
  const name = (p && p.name) || "?";
  const fr = FR(p && p.frame || (p && p.equip && p.equip.frame) || "f1");
  const n = fr.id.slice(1);
  const face = p && p.photo ? `<img class="face" src="${esc(p.photo)}" alt="">` : `<span class="face ini">${esc(name.replace(/^🤖\s*/, "").slice(0, 1).toUpperCase())}</span>`;
  return `<span class="ava fr${n}" style="--s:${size}px">${face}<img class="frame" src="${IMG}${fr.img}" alt="" onerror="this.remove()"></span>`;
}
function setCoins() { $("#coin-n").textContent = ME ? fmtN(ME.coins) : "—"; }

async function loadMe() {
  if (!AUTH) return null;
  const r = await api("me");
  if (r && r.id) { ME = r; setCoins(); }
  return ME;
}

// =====================================================
//  🏠 BOSH SAHIFA
// =====================================================
function renderHome() {
  const t = T();
  const L = ME ? ME.level : null;
  const me = ME ? `
    <div class="me-card" data-go="profile">
      ${avatar({ ...ME, frame: ME.equip.frame }, 58)}
      <div class="me-info">
        <div class="me-name">${ME.vip ? "👑 " : ""}${esc(ME.name)}</div>
        <div class="me-rank">${pic(RANK(ME.equip.rank).img, RANK(ME.equip.rank).emoji, "mini")} ${esc(RANK(ME.equip.rank).name)} · ${L.lvl}-daraja</div>
        <div class="xpbar"><i style="width:${Math.round((L.cur / L.need) * 100)}%"></i><span>${L.cur}/${L.need} XP</span></div>
      </div>
    </div>
    <button class="daily" id="daily">${pic("shop/ui_5.png", "🎁")}<div><b>Kunlik sovg'a</b><small>${ME.daily.streak ? `${ME.daily.streak}-kun ketma-ket 🔥` : "Har kuni bepul tanga!"}</small></div><span>Olish</span></button>`
    : `<div class="box center">📱 Profil, tanga va onlayn o'yin uchun ilovani <b>Telegram ichida</b> oching.<br><small>Botlar bilan mashq qilish shu yerda ham ishlaydi 👇</small></div>`;
  $("#view-home").innerHTML = `${me}
    <div class="modes">
      <button class="mode m1" data-mode="online">${pic("shop/ui_16.png", "🌍")}<div><b>Onlayn o'yin</b><small>Begonalar bilan · tezkor</small></div></button>
      <button class="mode m2" data-mode="friends">${pic("ikon_" + themeId + ".png", "👥")}<div><b>Do'stlar bilan</b><small>Xona oching, do'stlarni chaqiring</small></div></button>
      <button class="mode m3" data-mode="bots">${pic("ikon_oyin.png", "🤖")}<div><b>Botlar bilan mashq</b><small>Internetsiz ham · chat bilan</small></div></button>
    </div>
    <div class="join-row"><input id="join-code" maxlength="8" placeholder="Xona kodi (masalan R7KX2)"><button id="join-btn">Kirish</button></div>
    <div class="h2">🏆 Eng zo'rlar</div><div id="top" class="box top-list">Yuklanmoqda...</div>${ADMIN_BOX}`;
  loadTop();
}
async function loadTop() {
  try {
    const top = await (await fetch(`${API}/api/top`, { method: "POST" })).json();
    $("#top").innerHTML = top.length ? top.slice(0, 10).map((p, i) => `<div class="trow">${["🥇", "🥈", "🥉"][i] || `<i>${i + 1}</i>`} ${avatar(p, 34)}<b>${p.vip ? "👑 " : ""}${esc(p.name)}</b><small>${p.lvl}-dar · ${p.wins} g'alaba</small></div>`).join("") : "Hali hech kim yo'q — birinchi bo'ling! 🚀";
  } catch { $("#top").textContent = "—"; }
}
$("#view-home").addEventListener("click", async (e) => {
  const m = e.target.closest("[data-mode]");
  if (m) {
    haptic("medium");
    if (m.dataset.mode === "bots") return openLocal();
    if (!AUTH) return toast("📱 Buning uchun ilovani Telegram ichida oching");
    if (m.dataset.mode === "online") { const r = await api("quick"); return r.code ? openOnline(r.code) : toast(r.err || "Xato"); }
    if (m.dataset.mode === "friends") { const r = await api("room"); return r.code ? openOnline(r.code) : toast(r.err || "Xato"); }
  }
  if (e.target.id === "join-btn") {
    const c = $("#join-code").value.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,12}$/.test(c)) return toast("Kodni to'g'ri kiriting");
    if (!AUTH) return toast("📱 Telegram ichida oching");
    return openOnline(c);
  }
  if (e.target.closest("#daily")) {
    const r = await api("daily");
    if (r.ok) { ME = r.me; setCoins(); haptic("heavy"); celebrate(`🎁 +${r.coins} tanga!`, `${r.streak}-kun ketma-ket. Ertaga yana keling!`); renderHome(); }
    else toast(r.wait ? `⏳ Keyingi sovg'a ${Math.ceil(r.wait / 3600e3)} soatdan keyin` : r.err);
  }
});
document.addEventListener("click", (e) => {
  const g = e.target.closest("[data-go]");
  if (g) go(g.dataset.go);
});
function go(view) {
  document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x.dataset.view === view));
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + view));
  if (view === "profile") renderProfile();
  if (view === "shop") renderShop();
  if (view === "home") renderHome();
  window.scrollTo({ top: 0 });
}

function celebrate(title, sub = "", extra = "") {
  $("#modal-card").className = "modal-card good";
  $("#modal-card").innerHTML = `<div class="body center cele"><div class="burst">${pic("shop/ui_14.png", "🌟")}</div><h2>${title}</h2><p class="phrase">${sub}</p>${extra}<button class="big-btn" data-close>Zo'r! 🎉</button></div>`;
  $("#modal").classList.add("show");
}

// =====================================================
//  🛒 DO'KON
// =====================================================
let shopTab = "coins";
const SHOP_TABS = [["coins", "⭐ Tanga"], ["frame", "🖼️ Ramka"], ["banner", "🌄 Banner"], ["skin", "✨ Skin"], ["boost", "🧪 Kuch"], ["vip", "👑 VIP"]];
function renderShop() {
  const owned = (id) => ME && ME.owned.includes(id);
  const equipped = (it) => ME && (ME.equip.frame === it.id || ME.equip.banner === it.id || (it.type === "skin" && ME.equip.skins[`${it.theme}_${it.mech}`] === it.img));
  const items0 = S.ITEMS.filter((x) => (shopTab === "coins" ? x.type === "coins" : x.type === shopTab && (x.type !== "skin" || x.theme === themeId)));
  const items = shopTab === "skin" ? [...items0].sort((a, b) => Object.keys(MECH).indexOf(a.mech) - Object.keys(MECH).indexOf(b.mech) || (a.tier > b.tier ? 1 : -1)) : items0;
  const btn = (it) => {
    if (it.type === "coins" || it.type === "vip") return `<button class="buy star" data-star="${it.id}">⭐ ${it.stars}</button>`;
    if (it.type === "boost") return `<button class="buy" data-buy="${it.id}">${COINI} ${fmtN(it.price)}</button>${ME && ME.boosts[it.id] ? `<small class="have">Sizda: ${ME.boosts[it.id]}</small>` : ""}`;
    if (it.soon) return `<button class="buy ghost" disabled>⏳ Tez kunda</button>`;
    if (owned(it.id)) return equipped(it) ? `<button class="buy on" data-equip="${it.id}">✓ Kiyilgan</button>` : `<button class="buy ghost" data-equip="${it.id}">Kiyish</button>`;
    return it.price ? `<button class="buy" data-buy="${it.id}">${COINI} ${fmtN(it.price)}</button>` : `<button class="buy star" data-star="${it.id}">⭐ ${it.stars}</button>`;
  };
  const cell = (it) => {
    const img = it.type === "skin" ? `${pic(it.img, "✨", "tall")}<span class="th">${esc(THEMES[it.theme].roles[it.mech].name)}</span>`
      : it.type === "frame" ? `<span class="fprev">${avatar({ name: ME ? ME.name : "S", photo: ME && ME.photo, frame: it.id }, 74)}</span>`
      : pic(it.img, it.emoji, it.type === "banner" ? "wide" : "");
    return `<div class="item ${it.type}">${it.tag ? `<span class="tag2">${it.tag}</span>` : ""}${img}<b>${esc(it.name)}</b>${it.desc ? `<small>${esc(it.desc)}</small>` : ""}${btn(it)}</div>`;
  };
  $("#view-shop").innerHTML = `
    <div class="shop-hero"><div>${pic("shop/ui_11.png", "🏪")}</div><div><b>Do'kon</b><small>Tangani o'yinda yutib oling yoki ⭐ Stars bilan sotib oling</small></div><span class="coins big">${COINI} ${ME ? fmtN(ME.coins) : "—"}</span></div>
    <div class="stabs">${SHOP_TABS.map(([k, n]) => `<button class="${k === shopTab ? "on" : ""}" data-stab="${k}">${n}</button>`).join("")}</div>
    ${!ME ? `<div class="box center">📱 Xarid qilish uchun Telegram ichida oching</div>` : ""}
    <div class="items ${shopTab}">${items.map(cell).join("")}</div>
    ${shopTab === "skin" ? `<p class="note">🎭 ${THEMES[themeId].title} skinlari. Boshqa mavzu — tepadan tanlang.</p><p class="note">✨ Skin kiyilsa — o'sha rol sizga tushganda maxsus rasm chiqadi (Telegram guruhida ham!).</p>` : ""}
    ${shopTab === "coins" ? `<p class="note">⭐ Telegram Stars — Telegram ichidagi rasmiy to'lov. Karta orqali Telegram'da sotib olinadi.</p>` : ""}`;
}
const COINI = `<b class="ci"></b>`;
$("#view-shop").addEventListener("click", async (e) => {
  const st = e.target.closest("[data-stab]");
  if (st) { shopTab = st.dataset.stab; haptic(); return renderShop(); }
  if (!ME) return;
  const b = e.target.closest("[data-buy]"), q = e.target.closest("[data-equip]"), s = e.target.closest("[data-star]");
  if (b) {
    const it = S.itemById(b.dataset.buy);
    if (ME.coins < it.price) { toast("🪙 Tanga yetmaydi — o'ynab yuting yoki ⭐ bilan oling"); shopTab = "coins"; return renderShop(); }
    const r = await api("buy", { id: it.id });
    if (r.ok) { ME = r.me; setCoins(); haptic("heavy"); toast(`✅ ${it.name} sotib olindi!`); if (it.type !== "boost") await api("equip", { id: it.id }).then((x) => x.me && (ME = x.me)); }
    else toast(r.err);
    return renderShop();
  }
  if (q) {
    const r = await api("equip", { id: q.dataset.equip });
    if (r.ok) { ME = r.me; haptic(); } else toast(r.err);
    return renderShop();
  }
  if (s) {
    if (!tg || !tg.openInvoice) return toast("⭐ Stars faqat Telegram ichida ishlaydi");
    const r = await api("invoice", { id: s.dataset.star });
    if (!r.ok) return toast(r.err || "Xato");
    tg.openInvoice(r.link, async (status) => {
      if (status === "paid") {
        haptic("heavy");
        setTimeout(async () => { await loadMe(); renderShop(); celebrate("✅ Xarid qilindi!", "Rahmat! Sovg'angiz profilingizda 🎁"); }, 1500);
      }
    });
  }
});

// =====================================================
//  👤 PROFIL
// =====================================================
function renderProfile() {
  if (!ME) { $("#view-profile").innerHTML = `<div class="box center">📱 Profil uchun ilovani Telegram ichida oching.<br><br><button class="big-btn" onclick="location.href='https://t.me/sirli_davra_bot'">Botni ochish</button></div>`; return; }
  const L = ME.level, rk = RANK(ME.equip.rank);
  const fav = Object.entries(ME.roles).sort((a, b) => b[1] - a[1])[0];
  const favTheme = Object.entries(ME.themes).sort((a, b) => b[1] - a[1])[0];
  const banner = S.itemById(ME.equip.banner) || S.itemById("b1");
  const wr = ME.games ? Math.round((ME.wins / ME.games) * 100) : 0;
  const favRole = fav ? THEMES[favTheme ? favTheme[0] : "mahalla"].roles[fav[0]] : null;
  $("#view-profile").innerHTML = `
    <div class="pf-head">
      <div class="pf-banner">${pic(banner.img, banner.emoji, "wide")}</div>
      <div class="pf-me">${avatar({ ...ME, frame: ME.equip.frame }, 92)}
        <h2>${ME.vip ? `<span class="vip">VIP</span> ` : ""}${esc(ME.name)}</h2>
        <div class="pf-rank">${pic(rk.img, rk.emoji, "mini")} ${esc(rk.name)}</div>
        <div class="xpbar big"><i style="width:${Math.round((L.cur / L.need) * 100)}%"></i><span>${L.lvl}-daraja · ${L.cur}/${L.need} XP</span></div>
      </div>
    </div>
    <div class="stats">
      <div><b>${ME.games}</b><small>O'yinlar</small></div>
      <div><b>${ME.wins}</b><small>G'alaba</small></div>
      <div><b>${wr}%</b><small>Yutish %</small></div>
      <div><b>${ME.bestStreak}</b><small>Eng uzun seriya</small></div>
      <div><b>${ME.survived}</b><small>Tirik qoldi</small></div>
      <div><b>${fmtN(ME.coins)}</b><small>Tanga</small></div>
    </div>
    ${favRole ? `<div class="fav">${pic(favRole.img, favRole.emoji, "tall")}<div><small>Eng ko'p o'ynagan roli</small><b>${esc(favRole.name)}</b><small>${fav[1]} marta</small></div></div>` : ""}
    <div class="h2">🏅 Yutuqlar <small>${ME.ach.length}/${S.ACH.length}</small></div>
    <div class="achs">${S.ACH.map((a) => `<div class="ach ${ME.ach.includes(a.id) ? "got" : ""}" data-ach="${a.id}">${pic(a.img, a.emoji)}<b>${esc(a.name)}</b></div>`).join("")}</div>
    <div class="h2">🎖️ Unvonlar</div>
    <div class="ranks">${S.RANKS.map((r) => `<button class="rank ${L.lvl >= r.lvl ? "open" : ""} ${ME.equip.rank === r.id ? "on" : ""}" data-rank="${r.id}">${pic(r.img, r.emoji)}<b>${esc(r.name)}</b><small>${L.lvl >= r.lvl ? (ME.equip.rank === r.id ? "✓ Tanlangan" : "Tanlash") : `🔒 ${r.lvl}-daraja`}</small></button>`).join("")}</div>
    <div class="h2">🧰 Mening narsalarim</div>
    <div class="box">${ME.owned.map((id) => S.itemById(id)).filter(Boolean).map((it) => `<span class="own">${pic(it.img, it.emoji, "mini")} ${esc(it.name)}</span>`).join("")}
      ${Object.entries(ME.boosts).filter(([, n]) => n > 0).map(([id, n]) => `<span class="own">${pic(S.itemById(id).img, S.itemById(id).emoji, "mini")} ${esc(S.itemById(id).name)} ×${n}</span>`).join("")}
      ${ME.vip ? `<span class="own">👑 VIP: ${new Date(ME.vipUntil).toLocaleDateString()} gacha</span>` : ""}</div>
    <div class="h2">📜 Oxirgi o'yinlar</div>
    <div class="box">${ME.history.length ? ME.history.map((h) => `<div class="hrow">${h.won ? "🏆" : "▫️"} ${esc(THEMES[h.theme] ? THEMES[h.theme].roles[h.role].name : h.role)}<small>+${h.xp} XP · +${h.coins} 🪙</small></div>`).join("") : "Hali o'yin yo'q — boshlang! 🚀"}</div>`;
}
$("#view-profile").addEventListener("click", async (e) => {
  const r = e.target.closest("[data-rank].open");
  if (r) { const x = await api("equip", { id: r.dataset.rank }); if (x.ok) { ME = x.me; haptic(); renderProfile(); } return; }
  const a = e.target.closest("[data-ach]");
  if (a) { const A = S.ACH.find((x) => x.id === a.dataset.ach); toast(`${A.emoji} ${A.name}: ${A.desc} (+${A.coins} 🪙)`, 3000); }
});

// =====================================================
//  🎮 O'YIN EKRANI — onlayn xona yoki botlar bilan mashq
//  Ikkala holat ham bir xil "room" mantig'ida ishlaydi.
// =====================================================
let conn = null;        // { send(msg), close() }
let ROOM = null, MYID = null, keyEls = {}, timerT = null, myWish = null, quickRetry = 0;

function openGame() {
  $("#game").classList.remove("hidden");
  document.body.classList.add("in-game");
  $("#feed").innerHTML = "";
  keyEls = {};
  clearInterval(timerT);
  timerT = setInterval(updateBar, 500);
}
function closeGame() {
  if (conn) { try { conn.send({ t: "leave" }); } catch {} conn.close(); conn = null; }
  ROOM = null;
  clearInterval(timerT);
  $("#game").classList.add("hidden");
  document.body.classList.remove("in-game");
  loadMe().then(() => renderHome());
}
$("#g-back").onclick = () => {
  if (ROOM && ROOM.phase !== "lobby" && !ROOM.ended && !confirm("O'yindan chiqasizmi?")) return;
  closeGame();
};

// --- Botlar bilan mashq: xona mantig'i shu qurilmada ishlaydi
function openLocal() {
  openGame();
  MYID = 1e12;
  const user = { id: MYID, name: MY_NAME, prof: ME ? { ...ME, frame: ME.equip.frame } : null, skins: ME ? ME.equip.skins : null };
  const SR = RM.newRoom({ code: "MASHQ", pub: false, theme: themeId });
  const deliver = (sends) => sends.forEach((s) => (s.to === "*" || s.to === MYID) && onMsg(s.m));
  let loop = null;
  conn = {
    local: true, SR,
    send: (m) => deliver(RM.handle(SR, user, m, Date.now(), IMG)),
    close: () => clearInterval(loop),
  };
  onMsg(RM.snapshot(SR, MYID));
  conn.send({ t: "join" });
  conn.send({ t: "bots", n: 5 });
  loop = setInterval(() => deliver(RM.tickRoom(SR, Date.now(), IMG).sends), 400);
}

// --- Onlayn xona (WebSocket)
function openOnline(code, retry = false) {
  if (!retry) quickRetry = 0;
  myWish = null;
  openGame();
  MYID = TGU ? TGU.id : DEV ? +DEV.uid : 0;
  let ws, closed = false, tries = 0, ping;
  const url = `${API.replace(/^http/, "ws")}/ws?code=${code}&theme=${themeId}&` + (DEV ? `dev=${DEV.key}&uid=${DEV.uid}&name=${encodeURIComponent(DEV.name)}` : `init=${encodeURIComponent(INIT)}`);
  const connect = () => {
    ws = new WebSocket(url);
    ws.onmessage = (e) => onMsg(JSON.parse(e.data));
    ws.onopen = () => { tries = 0; clearInterval(ping); ping = setInterval(() => ws.readyState === 1 && ws.send('{"t":"ping"}'), 25000); };
    ws.onclose = () => {
      clearInterval(ping);
      if (closed) return;
      if (tries++ < 8) { toast("🔄 Qayta ulanmoqda..."); setTimeout(connect, 1000 * tries); }
      else toast("😕 Ulanib bo'lmadi");
    };
  };
  conn = {
    pub: code.startsWith("P"),
    send: (m) => ws && ws.readyState === 1 && ws.send(JSON.stringify(m)),
    close: () => { closed = true; clearInterval(ping); try { ws.close(); } catch {} },
  };
  connect();
}

// --- Serverdan kelgan xabarlar
function onMsg(m) {
  if (m.t === "snap") {
    $("#feed").innerHTML = ""; keyEls = {};
    ROOM = m.room;
    m.feed.forEach((x) => onMsg(x));
    renderRoom();
  } else if (m.t === "room") {
    if (ROOM && ROOM.ended && m.room.phase === "lobby") { $("#feed").innerHTML = ""; keyEls = {}; }
    if (ROOM && ROOM.phase === "lobby" && m.room.phase !== "lobby") myWish = null;
    ROOM = m.room; renderRoom();
  }
  else if (m.t === "out") showOut(m.c);
  else if (m.t === "chat") showChat(m);
  else if (m.t === "err") {
    if (conn && conn.pub && quickRetry < 3 && ROOM && !ROOM.members.some((x) => x.id === MYID)) {
      quickRetry++; conn.close(); conn = null;
      return api("quick").then((r) => (r.code ? openOnline(r.code, true) : toast(r.err || "Xato")));
    }
    toast(m.text); haptic("rigid");
  }
  else if (m.t === "reward") showReward(m);
}

function showOut(c) {
  if (c.t === "edit") { if (keyEls[c.key]) fill(keyEls[c.key], c.text, c.kb); return; }
  const el = document.createElement("div");
  el.className = "msg " + (c.dm ? "dm" : "");
  el.innerHTML = `<div class="who">${c.dm ? "🔒 Faqat sizga" : "📢 Davra"}</div>` + (c.photo ? `<img src="${c.photo}" alt="">` : "") + `<div class="txt"></div><div class="kb"></div>`;
  fill(el, c.text, c.kb);
  addFeed(el);
  if (c.key) keyEls[c.key] = el;
  if (c.dm && /Sening roling/.test(c.text)) revealRole(c.photo, c.text);
}
function fill(el, text, kb) {
  el.querySelector(".txt").innerHTML = text; // dvigatel matni allaqachon escape qilingan
  const box = el.querySelector(".kb");
  box.innerHTML = "";
  (kb || []).forEach((row) => row.forEach((b) => {
    if (!b.data) return;
    const bt = document.createElement("button");
    bt.textContent = b.text;
    bt.dataset.d = b.data;
    if (row.length === 1) bt.className = "wide";
    box.appendChild(bt);
  }));
}
function showChat(m) {
  const mine = m.id === MYID;
  const el = document.createElement("div");
  if (!m.id) { el.className = "sys"; el.textContent = m.text; return addFeed(el); }
  const mem = ROOM && ROOM.members.find((x) => x.id === m.id);
  el.className = `bub ${mine ? "mine" : ""} ${m.scope}`;
  el.innerHTML = `${mine ? "" : avatar(mem && mem.prof ? mem.prof : { name: m.name }, 30)}<div><div class="who">${m.scope === "evil" ? "🦹 " : m.scope === "dead" ? "👻 " : ""}${esc(m.name)}</div><div class="txt">${esc(m.text)}</div></div>`;
  addFeed(el);
}
function addFeed(el) {
  const f = $("#feed");
  const atBottom = f.scrollHeight - f.scrollTop - f.clientHeight < 160;
  f.appendChild(el);
  if (atBottom || el.classList.contains("mine")) f.scrollTo({ top: f.scrollHeight, behavior: "smooth" });
}
$("#feed").addEventListener("click", (e) => {
  const b = e.target.closest("[data-d]");
  if (!b || !conn) return;
  haptic();
  conn.send({ t: "act", d: b.dataset.d });
});
$("#g-chat").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = $("#g-input").value.trim();
  if (!v || !conn) return;
  conn.send({ t: "chat", text: v });
  $("#g-input").value = "";
});

// --- Xona holati: o'yinchilar, lobby, bosqich
function renderRoom() {
  if (!ROOM) return;
  const lobby = ROOM.phase === "lobby";
  const owner = ROOM.owner === MYID;
  const alive = new Set(ROOM.alive);
  $("#g-players").innerHTML = ROOM.members.map((m) => `<div class="pl ${!lobby && !alive.has(m.id) ? "dead" : ""} ${m.online ? "" : "off"}">${avatar(m.prof || { name: m.name }, 42)}<small>${esc(m.name.replace(/^🤖\s*/, "🤖"))}</small></div>`).join("");
  const L = $("#g-lobby");
  L.classList.toggle("hidden", !lobby && !ROOM.ended);
  if (lobby) {
    const link = `https://t.me/sirli_davra_bot?start=room_${ROOM.code}`;
    const wait = ROOM.autoAt ? Math.max(0, Math.ceil((ROOM.autoAt - Date.now()) / 1000)) : 0;
    L.innerHTML = `
      <div class="lob-top"><div><small>Xona kodi</small><b>${ROOM.code}</b></div><div><small>Mavzu</small><b>${THEMES[ROOM.theme].title}</b></div><div><small>O'yinchilar</small><b>${ROOM.members.length}/12</b></div></div>
      ${ROOM.pub ? `<p class="note">🌍 Onlayn o'yinchilar qidirilmoqda... ${wait ? `<b id="auto-w">${wait}</b> soniyadan keyin boshlanadi` : ""}<br><small>Odam yetmasa, 🤖 botlar qo'shiladi</small></p>` : ""}
      ${!ROOM.pub && !conn.local ? `<button class="big-btn sm" id="invite">📨 Do'stlarni chaqirish</button>` : ""}
      ${owner && !ROOM.pub ? `<div class="lob-ctl">
          <div class="seg th">${THEME_IDS.map((id) => `<button class="${id === ROOM.theme ? "on" : ""}" data-rt="${id}">${THEMES[id].title.split(" ")[0]}</button>`).join("")}</div>
          <button class="ghost-btn" data-bots="1">🤖 +1 bot</button><button class="ghost-btn" data-bots="3">🤖 +3</button>
        </div>` : ""}
      ${ME && ME.boosts.wish ? `<div class="wish"><small>🎯 Rol istagi (${ME.boosts.wish}):</small><select id="wish"><option value="">Tanlanmagan</option>${Object.keys(MECH).map((m) => `<option value="${m}" ${myWish === m ? "selected" : ""}>${esc(THEMES[ROOM.theme].roles[m].name)}</option>`).join("")}</select></div>` : ""}
      ${owner || ROOM.pub ? `<button class="big-btn" id="start-btn">BOSHLASH 🚀</button>` : `<p class="note">⏳ Xona egasi o'yinni boshlashini kuting...</p>`}`;
  } else if (ROOM.ended) {
    L.innerHTML = `<button class="big-btn" id="again-btn">🔁 Yana o'ynash</button> <button class="ghost-btn" id="exit-btn">Chiqish</button>`;
  }
  $("#btn-skip").classList.toggle("hidden", !(conn && conn.local) || lobby || ROOM.ended);
  updateBar();
}
$("#g-lobby").addEventListener("click", (e) => {
  if (!conn) return;
  const rt = e.target.closest("[data-rt]"), bt = e.target.closest("[data-bots]");
  if (rt) return conn.send({ t: "theme", id: rt.dataset.rt });
  if (bt) return conn.send({ t: "bots", n: +bt.dataset.bots });
  if (e.target.id === "start-btn") { haptic("medium"); return conn.send({ t: "start" }); }
  if (e.target.id === "again-btn") { $("#feed").innerHTML = ""; keyEls = {}; return conn.send({ t: "again" }); }
  if (e.target.id === "exit-btn") return closeGame();
  if (e.target.id === "invite") {
    const link = `https://t.me/sirli_davra_bot?start=room_${ROOM.code}`;
    const text = `🎭 Sirli davra o'ynaymiz! Xona: ${ROOM.code}`;
    if (tg && tg.openTelegramLink) tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`);
    else { navigator.clipboard && navigator.clipboard.writeText(link); toast("🔗 Havola nusxalandi"); }
  }
});
$("#g-lobby").addEventListener("change", (e) => { if (e.target.id === "wish" && conn) { myWish = e.target.value || null; conn.send({ t: "wish", mech: myWish }); } });

function updateBar() {
  if (!ROOM) return;
  const t = THEMES[ROOM.theme];
  const names = { lobby: "🚪 Kutish xonasi", night: `🌙 ${t.night} ${ROOM.round}`, day: `🗣️ ${t.day}`, vote: "🗳️ Ovoz berish", end: "🏁 Tugadi", reg: "📝 Boshlanmoqda" };
  $("#g-phase").textContent = ROOM.ended ? "🏁 O'yin tugadi" : names[ROOM.phase] || "";
  const me = ROOM.members.find((x) => x.id === MYID);
  const dead = ROOM.phase !== "lobby" && !ROOM.ended && !ROOM.alive.includes(MYID);
  $("#g-sub").textContent = dead ? "👻 Siz chiqdingiz — o'liklar chati" : ROOM.phase === "night" ? "🤫 Faqat yovuzlar yozisha oladi" : "";
  $("#g-input").placeholder = dead ? "👻 O'liklar bilan yozishing..." : ROOM.phase === "night" ? "🦹 Sheriklarga yozing (agar yovuz bo'lsangiz)" : "Xabar yozing...";
  const total = ROOM.s ? { night: ROOM.s.nightSec, day: ROOM.s.daySec, vote: ROOM.s.voteSec }[ROOM.phase] || 1 : 1;
  const left = Math.max(0, (ROOM.deadline - Date.now()) / 1000);
  $("#timer-fill").style.transform = `scaleX(${ROOM.ended || ROOM.phase === "lobby" ? 0 : Math.min(1, left / total)})`;
  const w = $("#auto-w");
  if (w && ROOM.autoAt) w.textContent = Math.max(0, Math.ceil((ROOM.autoAt - Date.now()) / 1000));
}
$("#btn-skip").addEventListener("click", () => {
  if (!conn || !conn.local || !conn.SR.g) return;
  haptic();
  // Botlar avval darhol harakat qilib olsin, keyin bosqich tugaydi
  const g = conn.SR.g, now = Date.now();
  if (g.ai && g.ai.m) for (const m of Object.values(g.ai.m)) if (!m.acted) m.actAt = Math.min(m.actAt || now, now);
  g.deadline = Math.min(g.deadline, now + 1200);
});

function revealRole(photo, text) {
  const name = (/<b>([^<]+)<\/b>\n<i>/.exec(text) || [])[1] || "";
  $("#reveal").innerHTML = `<div class="flip"><div class="face">
      <div class="pic">${photo ? `<img src="${photo}" alt="">` : ""}</div>
      <div class="cap"><small>SENING ROLING</small><div>${name}</div></div>
    </div><div class="face back"><img src="${IMG}karta_orqa.jpg" alt=""></div></div><div class="hint">Bosib yoping</div>`;
  $("#reveal").classList.add("show");
  haptic("heavy");
}
$("#reveal").addEventListener("click", () => $("#reveal").classList.remove("show"));

function showReward(r) {
  const ach = r.ach.map((id) => S.ACH.find((a) => a.id === id)).filter(Boolean);
  const extra = `<div class="rew"><span>+${r.xp} XP</span><span>${COINI} +${r.coins + (r.lvlCoins || 0)}</span></div>` +
    (r.levelUp ? `<div class="box center">⬆️ <b>${r.levelUp}-darajaga chiqdingiz!</b></div>` : "") +
    (ach.length ? `<div class="h2">🏅 Yangi yutuq!</div><div class="achs">${ach.map((a) => `<div class="ach got">${pic(a.img, a.emoji)}<b>${esc(a.name)}</b><small>+${a.coins} 🪙</small></div>`).join("")}</div>` : "");
  setTimeout(() => celebrate(r.levelUp ? "🎉 Daraja oshdi!" : "O'yin tugadi!", "Mukofotlaringiz:", extra), 2500);
  loadMe();
}

// ---------------- Menyu ----------------
document.querySelector(".tabs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-view]");
  if (!b) return;
  haptic();
  go(b.dataset.view);
});

function renderAll() {
  renderThemes();
  renderRoles();
  renderRules();
  if ($("#view-home").classList.contains("active")) renderHome();
  if ($("#view-shop").classList.contains("active")) renderShop();
}
renderAll();
loadMe().then(() => {
  renderHome();
  // Botdagi taklif havolasi: ?room=KOD yoki startapp=room_KOD
  const sp = (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || "";
  const code = (qs.get("room") || (sp.startsWith("room_") ? sp.slice(5) : "")).toUpperCase();
  if (code && AUTH) openOnline(code);
  // Bo'sh vaqtda ikonlarni oldindan yuklab qo'yamiz — keyin ekranlar darhol ochiladi
  const warm = () => {
    const list = [...new Set(Object.values(EMO))].map((v) => (v[0] === "/" ? IMG + v.slice(1) : `${IMG}ico/${v}.png`));
    let i = 0;
    const next = () => { if (i >= list.length) return; const im = new Image(); im.decoding = "async"; im.onload = im.onerror = next; im.src = list[i++]; };
    for (let k = 0; k < 4; k++) next();
  };
  (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(warm, { timeout: 3000 });
});
