// =====================================================
//  ONLAYN XONA — Mini App ichidagi o'yin (do'stlar xonasi yoki begonalar bilan)
//  Platformadan mustaqil: handle() qaytargan "sends" ni server WebSocket orqali yuboradi.
//  sends: [{to: uid | "*", m: {...}}]
// =====================================================
import * as E from "./engine.js";
import { MECH, THEMES } from "./themes.js";
import { botStep, hearChat, noteDeath } from "./ai.js";

export const CHAT = -777;
const BOT_NAMES = ["Ali", "Malika", "Sardor", "Dilnoza", "Jasur", "Nilufar", "Bekzod", "Madina", "Otabek", "Zarina", "Sherzod", "Kamola", "Bobur", "Shahnoza", "Aziz"];
const MAX = 12;
const AUTO_START_MS = 25000; // ochiq xona: birinchi odam kirgandan keyin shuncha kutamiz
const side = (role) => MECH[role].side;

export function newRoom({ code, pub = false, owner = null, theme = "mahalla", now = Date.now() }) {
  return { code, pub, owner, theme, members: [], g: null, log: [], created: now, autoAt: 0, lastChat: {}, awarded: false, games: 0 };
}

const isBot = (S, id) => S.members.some((m) => m.id === id && m.bot);
const human = (S) => S.members.filter((m) => !m.bot);
export const roomInfo = (S) => ({
  code: S.code, pub: S.pub, owner: S.owner, theme: S.theme, autoAt: S.autoAt,
  members: S.members.map((m) => ({ id: m.id, name: m.name, bot: !!m.bot, prof: m.prof || null, online: m.online !== false })),
  phase: S.g ? S.g.phase : "lobby", round: S.g ? S.g.round : 0, deadline: S.g ? S.g.deadline : 0, ended: S.g ? !!S.g.ended : false,
  s: S.g ? S.g.s : null,
  alive: S.g ? S.g.players.filter((p) => p.alive).map((p) => p.id) : [],
});

// Log: qayta ulanganda hamma narsani tiklash uchun
function pushLog(S, to, m) {
  S.log.push({ to, m });
  if (S.log.length > 250) S.log.splice(0, S.log.length - 250);
}
export function snapshot(S, uid) {
  return { t: "snap", room: roomInfo(S), me: uid, feed: S.log.filter((x) => x.to === "*" || x.to === uid || (Array.isArray(x.to) && x.to.includes(uid))).map((x) => x.m) };
}

// Dvigatel xabarlarini xonaga tarqatish
function route(S, out, sends) {
  for (const c of out) {
    if (c.t === "del") continue;
    const to = c.to === CHAT ? "*" : c.to;
    if (to !== "*" && isBot(S, to)) continue;
    if (to !== "*" && !S.members.some((m) => m.id === to)) continue;
    const m = { t: "out", c: { t: c.t, key: c.key || null, text: c.text, kb: c.kb || null, photo: c.photo || null, dm: to !== "*" } };
    if (c.t === "edit") {
      // logdagi asl xabarni ham yangilaymiz
      const orig = [...S.log].reverse().find((x) => x.m.t === "out" && x.m.c.key === c.key && x.to === to);
      if (orig) { orig.m.c.text = c.text; orig.m.c.kb = c.kb || null; }
    } else pushLog(S, to, m);
    sends.push({ to, m });
  }
  if (S.g) {
    // chiqib ketganlarni bot "eslab qoladi"
    for (const p of S.g.players) if (!p.alive && !p._noted) { p._noted = true; noteDeath(S.g, p.name); }
  }
}

function chatTo(S, scope, uid) {
  const g = S.g;
  if (scope === "all") return "*";
  if (scope === "evil") return g.players.filter((p) => p.alive && side(p.role) === "evil" && !isBot(S, p.id)).map((p) => p.id);
  if (scope === "dead") return g.players.filter((p) => !p.alive && !isBot(S, p.id)).map((p) => p.id);
  return [uid];
}
function emitChat(S, sends, from, text, scope) {
  const mem = S.members.find((m) => m.id === from);
  const m = { t: "chat", id: from, name: mem ? mem.name : "?", text, scope, at: Date.now() };
  const to = chatTo(S, scope, from);
  pushLog(S, to, m);
  if (to === "*") sends.push({ to, m });
  else for (const u of to) sends.push({ to: u, m });
}

function addBots(S, n) {
  const used = new Set(S.members.map((m) => m.name));
  const names = BOT_NAMES.filter((x) => !used.has("🤖 " + x)).sort(() => Math.random() - 0.5);
  let id = 1;
  for (let i = 0; i < n && S.members.length < MAX; i++) {
    while (S.members.some((m) => m.id === id)) id++;
    S.members.push({ id, name: "🤖 " + (names[i] || "Bot" + id), bot: true });
  }
}

function start(S, now, sends, assets) {
  if (S.g && !S.g.ended) return;
  if (S.pub && S.members.length < 6) addBots(S, 6 - S.members.length);
  if (S.members.length < E.MIN_PLAYERS) return sends.push({ to: S.owner, m: { t: "err", text: `Kamida ${E.MIN_PLAYERS} kishi kerak. 🤖 Bot qo'shing!` } });
  const { g } = E.createGame({ chatId: CHAT, themeId: S.theme, now, botUsername: "sirli_davra_bot", assets, settings: { regSec: 1, nightSec: 40, daySec: 60, voteSec: 30 } });
  for (const m of S.members) E.join(g, { id: m.id, name: m.name }, now);
  g.skins = {}; g.prefs = {};
  for (const m of human(S)) {
    if (m.skins) g.skins[m.id] = m.skins;
    if (m.wish) g.prefs[m.id] = m.wish;
    m.wish = null; // istak bir o'yinga — keyingisida qayta tanlanadi
  }
  S.g = g; S.log = []; S.awarded = false; S.autoAt = 0; S.games++;
  S.startedHumans = human(S).length;
  route(S, E.startGame(g, now), sends);
}

// Asosiy kirish nuqtasi. user: {id, name, prof?, skins?}
export function handle(S, user, msg, now, assets) {
  const sends = [];
  const g = S.g;
  const me = user && S.members.find((m) => m.id === user.id);
  const reply = (m) => sends.push({ to: user.id, m });

  switch (msg.t) {
    case "join": {
      if (me) { me.online = true; Object.assign(me, { prof: user.prof, skins: user.skins }); break; }
      if (g && !g.ended) { reply({ t: "err", text: "O'yin allaqachon boshlangan. Keyingisini kuting 🙂" }); break; }
      if (S.members.length >= MAX) {
        const bot = S.members.find((m) => m.bot);
        if (!bot) { reply({ t: "err", text: "Xona to'la 😕" }); break; }
        S.members = S.members.filter((m) => m !== bot);
      }
      S.members.push({ id: user.id, name: user.name, prof: user.prof, skins: user.skins, online: true });
      if (!S.owner) S.owner = user.id;
      if (S.pub && !S.autoAt) S.autoAt = now + AUTO_START_MS;
      if (S.pub && human(S).length >= 8) S.autoAt = now;
      S.seen ||= [];
      if (!S.seen.includes(user.id)) { S.seen.push(user.id); emitChat(S, sends, 0, `👋 ${user.name} xonaga kirdi`, "all"); }
      break;
    }
    case "leave": {
      if (!me) break;
      if (g && !g.ended && g.players.some((p) => p.id === me.id)) { me.online = false; break; }
      S.members = S.members.filter((m) => m !== me);
      if (S.owner === me.id) S.owner = human(S)[0] ? human(S)[0].id : null;
      emitChat(S, sends, 0, `🚪 ${me.name} chiqib ketdi`, "all");
      break;
    }
    case "offline": if (me) me.online = false; break;
    case "theme":
      if (me && me.id === S.owner && (!g || g.ended) && THEMES[msg.id]) S.theme = msg.id;
      break;
    case "bots":
      if (me && me.id === S.owner && (!g || g.ended)) addBots(S, Math.min(+msg.n || 1, MAX - S.members.length));
      break;
    case "kick":
      if (me && me.id === S.owner && (!g || g.ended)) S.members = S.members.filter((m) => !(m.bot && m.id === msg.id));
      break;
    case "wish":
      if (me && (!g || g.ended) && (msg.mech === null || MECH[msg.mech])) me.wish = msg.mech;
      break;
    case "start":
      if (me && (me.id === S.owner || S.pub)) start(S, now, sends, assets);
      break;
    case "again":
      if (me && g && g.ended && (me.id === S.owner || S.pub)) {
        S.g = null; S.log = [];
        S.members = S.members.filter((m) => m.bot ? !S.pub : m.online !== false);
        if (S.pub) S.autoAt = now + AUTO_START_MS;
      }
      break;
    case "act": {
      if (!me || !g || g.ended) break;
      const [k, , tgt] = String(msg.d).split(":");
      if (k === "n") route(S, E.nightAction(g, me.id, +tgt, now), sends);
      else if (k === "v") route(S, E.vote(g, me.id, +tgt, now), sends);
      else if (k === "r") route(S, E.revenge(g, me.id, +tgt, now), sends);
      else if (k === "x") { route(S, E.veto(g, me.id, now), sends); route(S, E.tick(g, now), sends); }
      break;
    }
    case "chat": {
      if (!me) break;
      const text = String(msg.text || "").trim().slice(0, 300);
      if (!text) break;
      if (now - (S.lastChat[me.id] || 0) < 800) { reply({ t: "err", text: "Sekinroq 🙂" }); break; }
      S.lastChat[me.id] = now;
      let scope = "all";
      if (g && !g.ended && g.phase !== "reg") {
        const p = g.players.find((x) => x.id === me.id);
        if (!p) scope = "all";
        else if (!p.alive) scope = "dead";
        else if (g.phase === "night") {
          if (side(p.role) !== "evil") { reply({ t: "err", text: "🤫 Tunda faqat yovuzlar o'zaro yozisha oladi" }); break; }
          scope = "evil";
        }
      }
      emitChat(S, sends, me.id, text, scope);
      sends.push({ to: "_stat", m: { t: "msg", id: me.id } });
      if (g && !g.ended && scope === "all") hearChat(g, me.id, text, now, S.members.filter((m) => m.bot).map((m) => m.id));
      break;
    }
  }
  sends.push(...tickRoom(S, now, assets).sends);
  sends.push({ to: "*", m: { t: "room", room: roomInfo(S) } });
  return sends;
}

// Vaqt bo'yicha: botlar harakati, bosqich almashinuvi, avtomatik boshlash
export function tickRoom(S, now, assets) {
  const sends = [];
  if (!S.g && S.pub && S.autoAt && now >= S.autoAt && human(S).length) start(S, now, sends, assets);
  const g = S.g;
  if (g && !g.ended) {
    const botIds = S.members.filter((m) => m.bot).map((m) => m.id);
    // offline odamlar ham "bot" sifatida harakat qiladi — o'yin to'xtab qolmasin
    const away = S.members.filter((m) => !m.bot && m.online === false).map((m) => m.id);
    const { acts } = botStep(g, now, [...botIds, ...away]);
    for (const a of acts) {
      if (away.includes(a.id) && a.k === "chat") continue;
      if (a.k === "night") route(S, E.nightAction(g, a.id, a.target, now), sends);
      else if (a.k === "vote") route(S, E.vote(g, a.id, a.target, now), sends);
      else if (a.k === "revenge") route(S, E.revenge(g, a.id, a.target, now), sends);
      else if (a.k === "chat") emitChat(S, sends, a.id, a.text, a.scope);
    }
    if (now >= g.deadline) route(S, E.tick(g, now), sends);
    if (sends.length) sends.push({ to: "*", m: { t: "room", room: roomInfo(S) } });
  }
  // O'yin tugadi — natijalarni profilga yozish uchun
  if (S.g && S.g.ended && !S.awarded) {
    S.awarded = true;
    const hour = new Date(now + 5 * 3600e3).getUTCHours(); // Toshkent vaqti
    const results = (S.g.results || []).filter((r) => !isBot(S, r.id)).map((r) => ({
      ...r, theme: S.g.theme, night: hour < 5,
      hostFriends: !S.pub && r.id === S.owner ? (S.startedHumans || 1) - 1 : 0,
    }));
    sends.push({ to: "_award", m: { t: "award", results } });
  }
  return { sends, next: nextWake(S, now) };
}

export function nextWake(S, now) {
  let next = Infinity;
  if (!S.g && S.pub && S.autoAt) next = S.autoAt;
  const g = S.g;
  if (g && !g.ended) {
    next = Math.min(next, g.deadline);
    const q = g.ai && g.ai.q && g.ai.q.length ? Math.min(...g.ai.q.map((x) => x.at)) : Infinity;
    const ms = g.ai ? Object.values(g.ai.m).flatMap((m) => [m.acted ? Infinity : m.actAt, m.talk > 0 ? m.talkAt : Infinity]) : [];
    next = Math.min(next, q, ...ms, now + 3000);
  }
  return next;
}
