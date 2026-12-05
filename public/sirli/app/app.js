// =====================================================
//  SIRLI DAVRA — Telegram Mini App
//  🎭 Rollar · 📖 Qanday o'ynaladi · 🎮 Sinab ko'r (botlarga qarshi)
//  "Sinab ko'r" botdagi aynan o'sha o'yin dvigatelida ishlaydi.
// =====================================================
import { THEMES, THEME_IDS, MECH, HOW } from "./themes.js";
import * as E from "./engine.js";

const tg = window.Telegram && window.Telegram.WebApp;
try { tg && tg.ready(); tg && tg.expand(); tg && tg.setHeaderColor && tg.setHeaderColor("#1a1033"); } catch (e) {}

const IMG = "../";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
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
  const ri = (r) => `<img class="ri" src="${IMG}${r.img}" alt="">`;
  const ni = (r) => `<img src="${IMG}${r.img}" alt="">`;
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
    <b>/oyin</b> yangi o'yin · <b>/boshlash</b> darhol boshlash · <b>/uzaytir</b> +30 soniya · <b>/chiqish</b> ro'yxatdan chiqish · <b>/sinov</b> 3 ta sinov o'yinchi · <b>/rollar</b> · <b>/stop</b> (admin)</div>`;
  $("#view-rules").innerHTML = html;
}

// ---------------- 🎮 Sinab ko'r: botlarga qarshi o'yin ----------------
const ME = 1, CHAT = -100777;
const BOT_NAMES = ["Ali", "Malika", "Sardor", "Dilnoza", "Jasur", "Nilufar", "Bekzod", "Madina", "Otabek"];
let playersCount = 6;
let G = null, loop = null, chatT = null;
const keyEls = {};

function renderPlayStart() {
  const t = T();
  $("#play-start").innerHTML = `
    <div class="demo-img"><img src="${IMG}${t.cover}" alt=""></div>
    <h2>🎮 Sinab ko'r</h2>
    <p>Sen va bir nechta bot o'yinchi — xuddi Telegram guruhidagidek.<br>Rolingni ol, tunda harakat qil, kunduzi ovoz ber!</p>
    <div class="seg">${[5, 6, 8].map((n) => `<button class="${n === playersCount ? "on" : ""}" data-n="${n}">${n} kishi</button>`).join("")}</div><br>
    <button class="big-btn" id="btn-play">BOSHLASH 🚀</button>`;
}
$("#play-start").addEventListener("click", (e) => {
  const n = e.target.closest("[data-n]");
  if (n) { playersCount = +n.dataset.n; haptic(); renderPlayStart(); return; }
  if (e.target.closest("#btn-play")) startDemo();
});

function startDemo() {
  stopDemo();
  haptic("medium");
  $("#feed").innerHTML = "";
  Object.keys(keyEls).forEach((k) => delete keyEls[k]);
  const { g } = E.createGame({ chatId: CHAT, themeId, now: Date.now(), botUsername: "sirli_davra_bot", assets: IMG, settings: { nightSec: 30, daySec: 25, voteSec: 25, regSec: 1 } });
  G = g;
  const myName = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.first_name) || "Sen";
  const names = [...BOT_NAMES].sort(() => Math.random() - 0.5);
  E.join(G, { id: ME, name: myName }, Date.now());
  for (let i = 2; i <= playersCount; i++) E.join(G, { id: i, name: "🤖 " + names[i - 2] }, Date.now());
  $("#play-start").classList.add("hidden");
  $("#play-game").classList.remove("hidden");
  show(E.startGame(G, Date.now()));
  loop = setInterval(step, 300);
}

function stopDemo() {
  clearInterval(loop);
  clearTimeout(chatT);
  loop = null;
}

// Dvigatel xabarlarini "chat" ko'rinishida chiqarish (faqat guruh va mening shaxsiy xabarlarim)
function show(out) {
  for (const c of out) {
    if (c.to !== CHAT && c.to !== ME) continue;
    if (c.t === "send") {
      const el = document.createElement("div");
      el.className = "msg " + (c.to === ME ? "dm" : "");
      el.innerHTML = `<div class="who">${c.to === ME ? "🔒 Shaxsiy xabar (faqat sen ko'rasan)" : "👥 Guruh"}</div>` +
        (c.photo ? `<img src="${c.photo}" alt="">` : "") + `<div class="txt"></div><div class="kb"></div>`;
      fill(el, c.text, c.kb);
      $("#feed").appendChild(el);
      if (c.key) keyEls[c.key] = el;
      if (c.to === ME && /Sening roling/.test(c.text)) revealRole();
      el.scrollIntoView({ behavior: "smooth", block: "end" });
    } else if (c.t === "edit" && keyEls[c.key]) {
      fill(keyEls[c.key], c.text, c.kb);
    }
  }
  updateBar();
}
function fill(el, text, kb) {
  el.querySelector(".txt").innerHTML = text; // dvigatel matni allaqachon xavfsiz (escape qilingan)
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
$("#feed").addEventListener("click", (e) => {
  const b = e.target.closest("[data-d]");
  if (!b || !G || G.ended) return;
  haptic();
  const [k, , tgt] = b.dataset.d.split(":");
  const now = Date.now();
  if (k === "n") show(E.nightAction(G, ME, +tgt, now));
  else if (k === "v") show(E.vote(G, ME, +tgt, now));
  else if (k === "r") show(E.revenge(G, ME, +tgt, now));
  else if (k === "x") { show(E.veto(G, ME, now)); show(E.tick(G, now)); }
});

function revealRole() {
  const me = G.players.find((p) => p.id === ME);
  const r = THEMES[G.theme].roles[me.role], s = MECH[me.role].side;
  $("#reveal").innerHTML = `<div class="flip ${s}"><div class="face">
      <div class="pic">${r.img ? `<img src="${IMG}${r.img}" alt="">` : `<span class="emo">${r.emoji}</span>`}</div>
      <div class="cap"><small>SENING ROLING</small><div>${esc(r.name)}</div></div>
    </div><div class="face back"><img src="${IMG}karta_orqa.jpg" alt=""></div></div><div class="hint">Bosib yoping</div>`;
  $("#reveal").classList.add("show");
  haptic("heavy");
}
$("#reveal").addEventListener("click", () => $("#reveal").classList.remove("show"));

// Botlarning harakati va bosqich almashinuvi
function step() {
  if (!G) return;
  const now = Date.now();
  const bots = G.players.filter((p) => p.id !== ME && p.alive);
  const al = G.players.filter((p) => p.alive);
  const rnd = () => al[Math.floor(Math.random() * al.length)].id;
  const stamp = G.phase + G.round;
  if (G.botStamp !== stamp) {
    G.botStamp = stamp;
    if (G.phase === "night") {
      // botlar biroz o'ylab turib harakat qiladi
      setTimeout(() => G && !G.ended && bots.forEach((b) => [0, 1, 2, 3].forEach(() => show(E.nightAction(G, b.id, rnd(), Date.now())))), 2500 + Math.random() * 3000);
      // yovuz botlar sheriklariga yozadi
      const me = G.players.find((p) => p.id === ME);
      if (MECH[me.role].side === "evil") {
        const b = bots.find((x) => MECH[x.role].side === "evil");
        const victim = al.find((x) => MECH[x.role].side !== "evil");
        if (b && victim) setTimeout(() => G && show(E.villainChat(G, b.id, `Keling, ${victim.name}ni chiqaramiz 😈`)), 1500);
      }
    }
    if (G.phase === "day") botTalk();
    if (G.phase === "vote") bots.forEach((b, i) => setTimeout(() => G && !G.ended && G.phase === "vote" && show(E.vote(G, b.id, Math.random() < 0.1 ? 0 : rnd(), Date.now())), 1500 + i * 900 + Math.random() * 2000));
  }
  for (const b of G.players.filter((p) => p.id !== ME && p.revenge)) show(E.revenge(G, b.id, rnd(), now));
  if (now >= G.deadline && !G.ended) show(E.tick(G, now));
  if (G.ended) { stopDemo(); endButtons(); }
  updateBar();
}

const LINES = [
  "Menimcha {x} shubhali 🤔", "{x}, kecha nega jim eding?", "Men tinch odamman, vallohi! 🙏", "{x} juda ko'p gapiryapti...",
  "Kim tekshirgan bo'lsa, aytsin!", "{x} ga ovoz beraman 😤", "Bu yerda kimdir yolg'on gapiryapti 👀", "Men hech narsa bilmayman 🌻",
];
function botTalk() {
  const al = G.players.filter((p) => p.alive);
  const bots = al.filter((p) => p.id !== ME);
  let k = 0;
  const say = () => {
    if (!G || G.phase !== "day" || k++ > 4) return;
    const b = bots[Math.floor(Math.random() * bots.length)];
    const x = al.filter((p) => p !== b)[Math.floor(Math.random() * (al.length - 1))];
    const el = document.createElement("div");
    el.className = "msg chat";
    el.innerHTML = `<div class="who">${esc(b.name)}</div><div class="txt">${esc(LINES[Math.floor(Math.random() * LINES.length)].replace("{x}", x ? x.name : "kimdir"))}</div>`;
    $("#feed").appendChild(el);
    el.scrollIntoView({ behavior: "smooth", block: "end" });
    chatT = setTimeout(say, 2500 + Math.random() * 3000);
  };
  chatT = setTimeout(say, 1200);
}

function updateBar() {
  if (!G) return;
  const t = THEMES[G.theme];
  const names = { night: `🌙 ${t.night} ${G.round}`, day: `🗣️ ${t.day}`, vote: "🗳️ Ovoz berish", end: "🏁 Tugadi", reg: "📝 Ro'yxat" };
  $("#phase-name").textContent = names[G.phase] || "";
  const total = { night: G.s.nightSec, day: G.s.daySec, vote: G.s.voteSec }[G.phase] || 1;
  const left = Math.max(0, (G.deadline - Date.now()) / 1000);
  $("#timer-fill").style.transform = `scaleX(${G.ended ? 0 : Math.min(1, left / total)})`;
}

$("#btn-skip").addEventListener("click", () => {
  if (!G || G.ended) return;
  haptic();
  G.deadline = Date.now();
});

function endButtons() {
  const el = document.createElement("div");
  el.className = "msg";
  el.innerHTML = `<div class="txt">Yoqdimi? Endi do'stlaring bilan guruhda o'yna! 🎉</div><div class="kb"><button class="wide" id="again">🔁 Yana o'ynash</button></div>`;
  $("#feed").appendChild(el);
  el.querySelector("#again").onclick = () => startDemo();
  el.scrollIntoView({ behavior: "smooth", block: "end" });
}

// ---------------- Menyu ----------------
document.querySelector(".tabs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-view]");
  if (!b) return;
  haptic();
  document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x === b));
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + b.dataset.view));
  window.scrollTo({ top: 0 });
});

function renderAll() {
  renderThemes();
  renderRoles();
  renderRules();
  if (!G || G.ended) {
    stopDemo();
    G = null;
    $("#play-game").classList.add("hidden");
    $("#play-start").classList.remove("hidden");
    renderPlayStart();
  }
}
renderAll();
