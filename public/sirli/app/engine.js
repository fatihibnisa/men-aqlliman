// =====================================================
//  O'YIN DVIGATELI — Telegramdan mustaqil, sof mantiq
//  Har bir funksiya o'yin holatini (g) o'zgartiradi va
//  yuborilishi kerak bo'lgan xabarlar ro'yxatini (out) qaytaradi.
//
//  Xabar turlari:
//   {t:"send", to, text, kb?, photo?, key?}   — key bo'lsa, xabar id si g.msgs[key] ga saqlanadi
//   {t:"edit", to, key, text, kb?}            — saqlangan xabarni tahrirlash
//   {t:"del",  to, msgId}                     — xabarni o'chirish
//  kb: [[{text, data} | {text, url}], ...]
// =====================================================
import { THEMES, MECH, HOW, SIDE_NAME } from "./themes.js";

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 25;
export const DEFAULTS = { regSec: 90, nightSec: 60, daySec: 75, voteSec: 45, revealRoles: true, maxRounds: 12 };

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const fmt = (tpl, name) => tpl.replace("{name}", esc(name));

// ---------------- Rollarni taqsimlash ----------------
const GOOD_PRIORITY = ["tergovchi", "himoyachi", "kuzatuvchi", "rahbar", "sirchi", "boglovchi", "chalgituvchi", "qasoskor"];
export function rolesFor(n) {
  const evil = n <= 5 ? ["azo"] : n <= 8 ? ["boshliq", "azo"] : n <= 12 ? ["boshliq", "azo", "niqoblovchi"]
    : n <= 16 ? ["boshliq", "azo", "azo", "niqoblovchi"] : ["boshliq", "azo", "azo", "azo", "niqoblovchi", "aygoqchi"];
  const neutral = n <= 6 ? [] : n <= 12 ? ["masxaraboz"] : n <= 16 ? ["masxaraboz", "omon"] : ["masxaraboz", "omon", "yolgiz"];
  const plain = Math.floor(n / 4); // har doim oddiy aholi ham bo'lsin
  const goodCount = Math.max(1, Math.min(GOOD_PRIORITY.length, n - evil.length - neutral.length - plain));
  const roles = [...evil, ...GOOD_PRIORITY.slice(0, goodCount), ...neutral];
  while (roles.length < n) roles.push("oddiy");
  return roles.slice(0, n);
}

// ---------------- Yordamchilar ----------------
const theme = (g) => THEMES[g.theme];
const roleOf = (g, mech) => theme(g).roles[mech];
const P = (g, id) => g.players.find((p) => p.id === id);
const alive = (g) => g.players.filter((p) => p.alive);
const side = (p) => MECH[p.role].side;
const isEvil = (p) => side(p) === "evil";
const roleLabel = (g, mech) => `${roleOf(g, mech).emoji} ${esc(roleOf(g, mech).name)}`;
const nameOf = (p) => esc(p.name);
const imgUrl = (g, file) => (file && g.assets ? g.assets + file : null);
const teamName = (g, s) => theme(g).team[s] || SIDE_NAME[s];

function targetsKb(g, list, prefix, perRow = 2) {
  const rows = [];
  list.forEach((p, i) => {
    if (i % perRow === 0) rows.push([]);
    rows[rows.length - 1].push({ text: p.name.slice(0, 24), data: `${prefix}:${g.chatId}:${p.id}` });
  });
  return rows;
}

// =====================================================
//  YARATISH VA RO'YXAT
// =====================================================
export function createGame({ chatId, themeId, now, botUsername, assets, settings = {} }) {
  const g = {
    chatId, theme: THEMES[themeId] ? themeId : "mahalla", botUsername, assets,
    s: { ...DEFAULTS, ...settings },
    phase: "reg", deadline: now + (settings.regSec ?? DEFAULTS.regSec) * 1000,
    players: [], round: 0, acts: {}, votes: {}, msgs: {}, vetoUsed: false, ended: false,
  };
  const out = [{
    t: "send", to: chatId, key: "reg", photo: imgUrl(g, theme(g).cover),
    text: regText(g), kb: regKb(g),
  }];
  return { g, out };
}

const joinToken = (chatId) => "j" + String(chatId).replace("-", "n");
export const chatFromToken = (tok) => (tok && tok[0] === "j" ? Number(tok.slice(1).replace("n", "-")) : null);

function regText(g) {
  const t = theme(g);
  const left = Math.max(0, Math.round((g.deadline - (g.lastNow || g.deadline)) / 1000));
  const list = g.players.length ? g.players.map((p, i) => `${i + 1}. ${nameOf(p)}`).join("\n") : "— hali hech kim yo'q —";
  return `<b>${t.title}</b>\n\n🎭 Ro'yxatdan o'tish boshlandi!\n` +
    `Qo'shilish uchun pastdagi tugmani bosing va botda <b>Start</b> ni bosing.\n` +
    `Kamida ${MIN_PLAYERS} kishi kerak.\n\n<b>Qatnashchilar (${g.players.length}):</b>\n${list}` +
    (left ? `\n\n⏳ Taxminan ${left} soniya qoldi` : "");
}
const regKb = (g) => [[{ text: "✋ Qo'shilish", url: `https://t.me/${g.botUsername}?start=${joinToken(g.chatId)}` }]];

export function join(g, user, now) {
  const out = [];
  g.lastNow = now;
  if (g.phase !== "reg") {
    out.push({ t: "send", to: user.id, text: "⛔ Bu o'yin allaqachon boshlangan. Keyingisini kuting!" });
    return out;
  }
  if (P(g, user.id)) {
    out.push({ t: "send", to: user.id, text: "✅ Siz allaqachon ro'yxatdasiz. Guruhga qayting!" });
    return out;
  }
  if (g.players.length >= MAX_PLAYERS) {
    out.push({ t: "send", to: user.id, text: "😕 Joy qolmadi, xona to'la." });
    return out;
  }
  g.players.push({ id: user.id, name: (user.name || "O'yinchi").slice(0, 32), role: null, alive: true, shields: 0, lastProtect: null, selfProtected: false, link: null, revenge: false });
  out.push({ t: "send", to: user.id, text: `✅ Siz <b>${theme(g).title}</b> o'yiniga qo'shildingiz!\nGuruhga qayting, rolingiz shu yerga keladi 🤫` });
  out.push({ t: "edit", to: g.chatId, key: "reg", text: regText(g), kb: regKb(g) });
  if (g.players.length >= MAX_PLAYERS) out.push(...startGame(g, now));
  return out;
}

export function leave(g, userId, now) {
  if (g.phase !== "reg") return [];
  const before = g.players.length;
  g.players = g.players.filter((p) => p.id !== userId);
  if (g.players.length === before) return [];
  g.lastNow = now;
  return [{ t: "edit", to: g.chatId, key: "reg", text: regText(g), kb: regKb(g) }];
}

export function extend(g, now, sec = 30) {
  if (g.phase !== "reg") return [];
  g.deadline += sec * 1000;
  g.lastNow = now;
  return [{ t: "send", to: g.chatId, text: `⏳ Ro'yxat ${sec} soniyaga uzaytirildi!` }];
}

// =====================================================
//  O'YINNI BOSHLASH
// =====================================================
export function startGame(g, now) {
  const out = [];
  if (g.phase !== "reg") return out;
  if (g.players.length < MIN_PLAYERS) {
    g.phase = "end";
    g.ended = true;
    out.push({ t: "send", to: g.chatId, text: `😕 Odam yetmadi — kamida ${MIN_PLAYERS} kishi kerak edi. O'yin bekor qilindi.\nQayta boshlash: /oyin` });
    return out;
  }
  const roles = shuffle(rolesFor(g.players.length));
  g.players = shuffle(g.players);
  g.players.forEach((p, i) => (p.role = roles[i]));
  // 🎯 "Rol istagi": istagan rolini so'raganlar imkon bo'lsa o'sha rolni oladi
  for (const [uid, want] of Object.entries(g.prefs || {})) {
    const me = P(g, Number(uid)), other = g.players.find((x) => x.role === want && !(g.prefs || {})[x.id]);
    if (me && other && me.role !== want) [me.role, other.role] = [other.role, me.role];
  }
  g.players.forEach((p) => { if (p.role === "omon") p.shields = 2; });

  // Har kimga roli
  for (const p of g.players) {
    const r = roleOf(g, p.role);
    let text = `🎭 <b>Sening roling:</b>\n\n${r.emoji} <b>${esc(r.name)}</b>\n<i>"${esc(r.phrase)}"</i>\n\n` +
      `👥 Tomoning: <b>${teamName(g, side(p))}</b>\n📋 ${HOW[p.role]}`;
    if (isEvil(p)) {
      const allies = g.players.filter((x) => x !== p && isEvil(x));
      text += allies.length
        ? `\n\n🤝 <b>Sheriklaring:</b>\n${allies.map((a) => `• ${nameOf(a)} — ${roleLabel(g, a.role)}`).join("\n")}\n\n💬 Shu chatga yozgan xabaringni bot sheriklaringa yetkazadi.`
        : "\n\n🤫 Sen yolg'izsan. Ehtiyot bo'l!";
    }
    const skin = g.skins && g.skins[p.id] && g.skins[p.id][g.theme + "_" + p.role];
    out.push({ t: "send", to: p.id, text, photo: imgUrl(g, skin || r.img) });
  }

  // Guruhga: o'yindagi rollar ro'yxati (kim qaysi ekanini aytmasdan)
  const counts = {};
  roles.forEach((m) => (counts[m] = (counts[m] || 0) + 1));
  const order = ["good", "evil", "neutral"];
  const lines = order.map((s) => {
    const ms = Object.keys(counts).filter((m) => MECH[m].side === s);
    if (!ms.length) return "";
    return `\n<b>${teamName(g, s)}:</b>\n` + ms.map((m) => `${roleLabel(g, m)}${counts[m] > 1 ? ` ×${counts[m]}` : ""}`).join("\n");
  }).join("\n");
  out.push({
    t: "send", to: g.chatId,
    text: `🎬 <b>O'yin boshlandi!</b> ${g.players.length} kishi.\nRollar shaxsiy chatga yuborildi 🤫\n${lines}`,
  });
  out.push(...startNight(g, now));
  return out;
}

// =====================================================
//  TUN
// =====================================================
// Bot o'yinchilar (AI) uchun: tunda kimni tanlashi mumkin
export function nightOptions(g, userId) {
  const p = P(g, userId);
  if (g.phase !== "night" || !p || !p.alive) return [];
  const pr = nightPrompt(g, p);
  return pr ? pr.list.map((x) => x.id) : [];
}
const remember = (g, who, target, val) => ((g.know ||= {})[who] ||= {})[target] = val;

function nightPrompt(g, p) {
  const others = alive(g).filter((x) => x.id !== p.id);
  switch (p.role) {
    case "tergovchi": return { q: "🔍 Kimni tekshirasan?", list: others };
    case "sirchi": return { q: "📻 Kimning sirini bilib olasan?", list: others };
    case "kuzatuvchi": return { q: "👀 Kimning uyini kuzatasan?", list: others };
    case "chalgituvchi": return { q: "🚐 Kimni band qilib, olib ketasan?", list: others };
    case "aygoqchi": return { q: "🕵️ Kim tergovchi ekanini tekshirasan?", list: others.filter((x) => !isEvil(x)) };
    case "yolgiz": return { q: "😈 Kimni chiqarasan?", list: others };
    case "himoyachi": {
      const list = alive(g).filter((x) => x.id !== p.lastProtect && (x.id !== p.id || !p.selfProtected));
      return { q: "🛡️ Kimni himoya qilasan?", list };
    }
    case "boglovchi":
      if (g.round !== 1) return null;
      return { q: "💞 Kimlarni juftlaysan? Birinchisini tanla:", list: alive(g) };
    case "boshliq":
    case "azo":
      return { q: "🦹 Kimni chiqaramiz? (sheriklaring tanlovini ko'rasan)", list: others.filter((x) => !isEvil(x)) };
    case "niqoblovchi": {
      const list = alive(g).filter((x) => isEvil(x) && x.id !== p.id);
      return list.length ? { q: "🎭 Qaysi sherigingni tekshiruvdan yashirasan?", list } : null;
    }
    default: return null;
  }
}

function startNight(g, now) {
  const out = [];
  g.phase = "night";
  g.round++;
  g.acts = {};
  g.deadline = now + g.s.nightSec * 1000;
  const t = theme(g);
  out.push({
    t: "send", to: g.chatId, photo: imgUrl(g, t.nightImg),
    text: `<b>${t.night} ${g.round}</b>\n\n${pick(t.nightStart)}\n\n⏳ ${g.s.nightSec} soniya. Rollar shaxsiy chatda harakat qiladi.`,
  });
  g.players.forEach((p) => (p.needsAct = false));
  for (const p of alive(g)) {
    const pr = nightPrompt(g, p);
    if (!pr || !pr.list.length) continue;
    p.needsAct = true;
    out.push({ t: "send", to: p.id, key: "n" + p.id, text: `<b>${t.night} ${g.round}</b>\n${pr.q}`, kb: targetsKb(g, pr.list, "n") });
  }
  return out;
}

export function nightAction(g, userId, targetId, now) {
  const out = [];
  const p = P(g, userId), tg = P(g, targetId);
  if (g.phase !== "night" || !p || !p.alive || !tg || !tg.alive) return out;
  const pr = nightPrompt(g, p);
  if (!pr) return out;

  if (p.role === "boglovchi") {
    const cur = Array.isArray(g.acts[p.id]) ? g.acts[p.id] : [];
    if (cur.length >= 2 || cur.includes(targetId)) return out;
    cur.push(targetId);
    g.acts[p.id] = cur;
    if (cur.length === 1) {
      out.push({ t: "edit", to: p.id, key: "n" + p.id, text: `💞 Birinchisi: <b>${nameOf(tg)}</b>\nEndi ikkinchisini tanla:`, kb: targetsKb(g, alive(g).filter((x) => x.id !== targetId), "n") });
      return out;
    }
    out.push({ t: "edit", to: p.id, key: "n" + p.id, text: `💞 Juftlik tayyor: <b>${nameOf(P(g, cur[0]))}</b> + <b>${nameOf(tg)}</b>` });
  } else {
    if (!pr.list.some((x) => x.id === targetId)) return out;
    g.acts[p.id] = targetId;
    out.push({ t: "edit", to: p.id, key: "n" + p.id, text: `✅ Tanloving: <b>${nameOf(tg)}</b>` });
    if (p.role === "boshliq" || p.role === "azo") {
      for (const a of alive(g).filter((x) => x !== p && isEvil(x))) {
        out.push({ t: "send", to: a.id, text: `🦹 ${nameOf(p)} (${roleLabel(g, p.role)}) tanladi: <b>${nameOf(tg)}</b>` });
      }
    }
  }
  p.needsAct = false;
  // Hamma harakat qilgan bo'lsa — tunni tezroq tugatamiz
  if (!alive(g).some((x) => x.needsAct)) g.deadline = Math.min(g.deadline, now + 1200);
  return out;
}

function resolveNight(g, now) {
  const out = [];
  const t = theme(g);
  const A = g.acts;
  const al = (id) => P(g, id) && P(g, id).alive;
  const byRole = (m) => alive(g).filter((p) => p.role === m);
  const blocked = new Set();
  const visits = []; // [kim, kimnikiga]
  const go = (actor, target) => { if (target) visits.push([actor, target]); };

  // 1) Chalg'ituvchi
  for (const p of byRole("chalgituvchi")) {
    const tg = A[p.id];
    if (tg && al(tg)) { blocked.add(tg); go(p.id, tg); }
  }
  const act = (p) => (blocked.has(p.id) ? null : A[p.id]);
  const onT = (tg) => (tg && al(tg) && !blocked.has(tg) ? tg : null);
  for (const id of blocked) {
    const bp = P(g, id);
    out.push({ t: "send", to: id, text: `${roleLabel(g, "chalgituvchi")} seni tun bo'yi olib ketdi! Bu tun sen hech narsa qila olmading 🤷` });
    if (bp) bp.needsAct = false;
  }

  // 2) Bog'lovchi (faqat 1-tun)
  for (const p of byRole("boglovchi")) {
    const pair = act(p);
    if (Array.isArray(pair) && pair.length === 2 && pair.every((x) => onT(x))) {
      const [a, b] = pair.map((x) => P(g, x));
      a.link = b.id;
      b.link = a.id;
      pair.forEach((x) => go(p.id, x));
      out.push({ t: "send", to: a.id, text: `💞 ${roleLabel(g, "boglovchi")} seni <b>${nameOf(b)}</b> bilan juftladi! Endi biringiz chiqsa, ikkinchingiz ham chiqasiz.` });
      out.push({ t: "send", to: b.id, text: `💞 ${roleLabel(g, "boglovchi")} seni <b>${nameOf(a)}</b> bilan juftladi! Endi biringiz chiqsa, ikkinchingiz ham chiqasiz.` });
    }
  }

  // 3) Niqoblovchi
  const masked = new Set();
  for (const p of byRole("niqoblovchi")) {
    const tg = onT(act(p));
    if (tg) { masked.add(tg); go(p.id, tg); }
  }

  // 4) Himoyachi
  const protectedSet = new Set();
  for (const p of byRole("himoyachi")) {
    const tg = onT(act(p));
    p.lastProtect = tg || null;
    if (tg) {
      protectedSet.add(tg);
      if (tg === p.id) p.selfProtected = true;
      go(p.id, tg);
    }
  }

  // 5) Hujumlar
  const attacks = [];
  const evils = alive(g).filter((p) => p.role === "boshliq" || p.role === "azo");
  if (evils.length) {
    const boss = evils.find((p) => p.role === "boshliq" && act(p));
    let target = null, visitor = null;
    if (boss) { target = act(boss); visitor = boss.id; }
    else {
      const tally = {};
      evils.forEach((p) => { const x = act(p); if (x) tally[x] = (tally[x] || 0) + 1; });
      const max = Math.max(0, ...Object.values(tally));
      const top = Object.keys(tally).filter((k) => tally[k] === max).map(Number);
      if (top.length) {
        target = pick(top);
        visitor = pick(evils.filter((p) => act(p) === target)).id;
      }
    }
    target = onT(target);
    if (target) { attacks.push({ target, by: "evil" }); go(visitor, target); }
  }
  for (const p of byRole("yolgiz")) {
    const tg = onT(act(p));
    if (tg) { attacks.push({ target: tg, by: "yolgiz" }); go(p.id, tg); }
  }

  const dead = [];
  let saved = 0;
  for (const a of attacks) {
    const tp = P(g, a.target);
    if (!tp.alive || dead.includes(tp.id)) continue;
    if (protectedSet.has(tp.id)) { saved++; continue; }
    if (tp.shields > 0) {
      tp.shields--;
      saved++;
      out.push({ t: "send", to: tp.id, text: `🧿 Tunda senga hujum bo'ldi, lekin tumoring saqlab qoldi! Qolgan tumorlar: ${tp.shields}` });
      continue;
    }
    dead.push(tp.id);
  }

  // 6) Ma'lumot oluvchilar (ular ham "mehmonga" boradi — kuzatuvchi ularni ko'radi)
  for (const m of ["tergovchi", "sirchi", "aygoqchi"]) for (const p of byRole(m)) go(p.id, onT(act(p)));
  for (const p of byRole("kuzatuvchi")) {
    const tg = onT(act(p));
    if (!tg) continue;
    const who = [...new Set(visits.filter(([a, b]) => b === tg && a !== p.id).map(([a]) => a))].map((id) => nameOf(P(g, id)));
    out.push({ t: "send", to: p.id, text: who.length ? `👀 Tunda <b>${nameOf(P(g, tg))}</b>nikiga kelganlar: <b>${who.join(", ")}</b>` : `👀 <b>${nameOf(P(g, tg))}</b>nikiga tunda hech kim kelmadi.` });
  }
  for (const p of byRole("tergovchi")) {
    const tg = onT(act(p));
    if (!tg) continue;
    const x = P(g, tg);
    const bad = (isEvil(x) && x.role !== "boshliq" && !masked.has(tg)) || x.role === "yolgiz";
    remember(g, p.id, tg, bad ? "evil" : "good");
    out.push({ t: "send", to: p.id, text: bad ? `🚨 <b>${nameOf(x)}</b> — <b>YOVUZ!</b> 😈` : `✅ <b>${nameOf(x)}</b> — toza, yovuz emas.` });
  }
  for (const p of byRole("sirchi")) {
    const tg = onT(act(p));
    if (!tg) continue;
    const x = P(g, tg);
    remember(g, p.id, tg, side(x));
    out.push({ t: "send", to: p.id, text: `📻 Bilib olding: <b>${nameOf(x)}</b> — ${roleLabel(g, x.role)}` });
    if (Math.random() < 0.3) out.push({ t: "send", to: x.id, text: "👀 Tunda kimdir sening siringni bilib oldi..." });
  }
  for (const p of byRole("aygoqchi")) {
    const tg = onT(act(p));
    if (!tg) continue;
    const x = P(g, tg);
    const msg = x.role === "tergovchi" ? `🕵️ <b>${nameOf(x)}</b> — bu ${roleLabel(g, "tergovchi")}!` : `🕵️ <b>${nameOf(x)}</b> tergovchi emas.`;
    alive(g).filter(isEvil).forEach((e) => out.push({ t: "send", to: e.id, text: msg }));
  }

  // 7) Tong
  const lines = [pick(t.morning)];
  const gone = [];
  for (const id of dead) gone.push(...kill(g, id));
  for (const x of gone) {
    lines.push("\n" + fmt(x.grief ? "💔 <b>{name}</b> juftining ketishiga chiday olmadi..." : pick(t.out), x.p.name) +
      (g.s.revealRoles ? `\nU ${roleLabel(g, x.p.role)} edi.` : ""));
  }
  if (!gone.length) lines.push(saved ? `\n${roleOf(g, "himoyachi").emoji} Tunda kimgadir hujum bo'ldi, lekin u omon qoldi! 😮‍💨` : "\n😴 Tun tinch o'tdi. Hech kim chiqmadi!");
  else if (saved) lines.push(`\n${roleOf(g, "himoyachi").emoji} Yana bir kishi esa hujumdan omon qoldi!`);
  out.push({ t: "send", to: g.chatId, photo: imgUrl(g, t.morningImg), text: lines.join("\n") });
  out.push(...revengePrompts(g, gone));
  return out;
}

// O'yinchini chiqarish (juftini ham olib ketadi). Qaytaradi: [{p, grief}]
function kill(g, id) {
  const res = [];
  const p = P(g, id);
  if (!p || !p.alive) return res;
  p.alive = false;
  res.push({ p, grief: false });
  if (p.role === "qasoskor") p.revenge = true;
  if (p.link) {
    const mate = P(g, p.link);
    if (mate && mate.alive) {
      mate.alive = false;
      res.push({ p: mate, grief: true });
      if (mate.role === "qasoskor") mate.revenge = true;
    }
  }
  return res;
}

function revengePrompts(g, gone) {
  const out = [];
  for (const { p } of gone) {
    if (!p.revenge) continue;
    out.push({ t: "send", to: p.id, key: "r" + p.id, text: `${roleLabel(g, "qasoskor")}\nSeni chiqarishdi! Kimni o'zing bilan olib ketasan?`, kb: targetsKb(g, alive(g), "r") });
  }
  return out;
}

export function revenge(g, userId, targetId, now) {
  const out = [];
  const p = P(g, userId), tg = P(g, targetId);
  if (!p || !p.revenge || p.alive || !tg || !tg.alive || g.ended) return out;
  p.revenge = false;
  const gone = kill(g, tg.id);
  out.push({ t: "edit", to: p.id, key: "r" + p.id, text: `✅ Sen <b>${nameOf(tg)}</b>ni o'zing bilan olib ketding!` });
  const lines = [`${roleLabel(g, "qasoskor")} <b>${nameOf(p)}</b> ketayotib <b>${nameOf(tg)}</b>ni ham o'zi bilan olib ketdi! 😱`];
  for (const x of gone) if (g.s.revealRoles) lines.push(`${x.grief ? "💔 " : ""}${nameOf(x.p)} — ${roleLabel(g, x.p.role)} edi.`);
  out.push({ t: "send", to: g.chatId, text: lines.join("\n") });
  out.push(...revengePrompts(g, gone));
  const w = checkWin(g);
  if (w) out.push(...endGame(g, w));
  return out;
}

// =====================================================
//  KUN VA OVOZ BERISH
// =====================================================
function startDay(g, now) {
  g.phase = "day";
  g.deadline = now + g.s.daySec * 1000;
  const t = theme(g);
  const list = alive(g).map((p, i) => `${i + 1}. ${nameOf(p)}`).join("\n");
  return [{
    t: "send", to: g.chatId,
    text: `🗣️ <b>${t.day}</b>\n${g.s.daySec} soniya bahslashing! Kim yovuz? 🤔\n\n<b>Tiriklar (${alive(g).length}):</b>\n${list}`,
  }];
}

function voteText(g) {
  const tally = {};
  for (const [voter, tg] of Object.entries(g.votes)) {
    const v = P(g, Number(voter));
    if (!v) continue;
    (tally[tg] = tally[tg] || []).push(v);
  }
  const lines = Object.entries(tally)
    .map(([tg, vs]) => {
      const w = vs.reduce((s, v) => s + (v.role === "rahbar" ? 2 : 1), 0);
      const who = Number(tg) === 0 ? "🤷 Hech kim" : nameOf(P(g, Number(tg)));
      return { w, line: `<b>${who}</b> — ${w} ovoz (${vs.map(nameOf).join(", ")})` };
    })
    .sort((a, b) => b.w - a.w)
    .map((x) => x.line);
  return `🗳️ <b>Ovoz berish!</b> Kim chiqariladi?\n⏳ ${g.s.voteSec} soniya\n\n${lines.join("\n") || "Hali hech kim ovoz bermadi"}\n\nOvoz berdi: ${Object.keys(g.votes).length}/${alive(g).length}`;
}
const voteKb = (g) => [...targetsKb(g, alive(g), "v"), [{ text: "🤷 Hech kim", data: `v:${g.chatId}:0` }]];

function startVote(g, now) {
  const out = [];
  g.phase = "vote";
  g.votes = {};
  g.vetoBy = null;
  g.deadline = now + g.s.voteSec * 1000;
  out.push({ t: "send", to: g.chatId, key: "vote", text: voteText(g), kb: voteKb(g) });
  if (!g.vetoUsed) {
    for (const p of alive(g).filter((x) => x.role === "rahbar")) {
      out.push({ t: "send", to: p.id, key: "x" + p.id, text: `${roleLabel(g, "rahbar")}\nBu ovoz berishni bekor qilasanmi? (faqat 1 marta, roling hammaga ochiladi)`, kb: [[{ text: "✋ Bekor qilish", data: `x:${g.chatId}:0` }]] });
    }
  }
  return out;
}

export function vote(g, userId, targetId, now) {
  const out = [];
  const p = P(g, userId);
  if (g.phase !== "vote" || !p || !p.alive) return out;
  if (targetId !== 0 && !(P(g, targetId) && P(g, targetId).alive)) return out;
  if (g.votes[userId] === targetId) return out;
  g.votes[userId] = targetId;
  out.push({ t: "edit", to: g.chatId, key: "vote", text: voteText(g), kb: voteKb(g) });
  if (Object.keys(g.votes).length >= alive(g).length) g.deadline = Math.min(g.deadline, now + 800);
  return out;
}

export function veto(g, userId, now) {
  const p = P(g, userId);
  if (g.phase !== "vote" || !p || !p.alive || p.role !== "rahbar" || g.vetoUsed) return [];
  g.vetoUsed = true;
  g.vetoBy = p.id;
  g.deadline = now;
  return [{ t: "edit", to: p.id, key: "x" + p.id, text: "✅ Ovoz berish bekor qilinadi!" }];
}

function resolveVote(g, now) {
  const out = [];
  out.push({ t: "edit", to: g.chatId, key: "vote", text: voteText(g).replace(/⏳.*\n/, "🔒 Ovoz berish yakunlandi\n") });
  if (g.vetoBy) {
    out.push({ t: "send", to: g.chatId, text: `✋ ${roleLabel(g, "rahbar")} <b>${nameOf(P(g, g.vetoBy))}</b> ovoz berishni bekor qildi! Bugun hech kim chiqmaydi.` });
    return out;
  }
  const w = {};
  for (const [voter, tg] of Object.entries(g.votes)) {
    const v = P(g, Number(voter));
    if (!v || !v.alive) continue;
    w[tg] = (w[tg] || 0) + (v.role === "rahbar" ? 2 : 1);
  }
  const max = Math.max(0, ...Object.values(w));
  const top = Object.keys(w).filter((k) => w[k] === max).map(Number);
  if (!max || top.length !== 1 || top[0] === 0) {
    out.push({ t: "send", to: g.chatId, text: top.length > 1 ? "⚖️ Ovozlar teng bo'ldi! Bugun hech kim chiqmaydi." : "🤷 Bugun hech kim chiqarilmadi." });
    return out;
  }
  const x = P(g, top[0]);
  if (x.role === "masxaraboz") {
    x.alive = false;
    out.push({ t: "send", to: g.chatId, text: fmt(pick(theme(g).voted), x.name) + `\nU ${roleLabel(g, "masxaraboz")} edi! 🤣` });
    out.push(...endGame(g, { side: "jester", jester: x.id }));
    return out;
  }
  const gone = kill(g, x.id);
  const lines = gone.map((y, i) => (i === 0 ? fmt(pick(theme(g).voted), y.p.name) : fmt("💔 <b>{name}</b> juftining ketishiga chiday olmadi...", y.p.name)) +
    (g.s.revealRoles ? `\nU ${roleLabel(g, y.p.role)} edi.` : ""));
  out.push({ t: "send", to: g.chatId, text: lines.join("\n\n") });
  out.push(...revengePrompts(g, gone));
  return out;
}

// =====================================================
//  G'ALABA
// =====================================================
export function checkWin(g) {
  const al = alive(g);
  const ev = al.filter(isEvil).length;
  const solo = al.filter((p) => p.role === "yolgiz").length;
  const others = al.length - ev - solo;
  if (!al.length) return { side: "draw" };
  if (ev === 0 && solo === 0) return { side: "good" };
  if (solo && ev === 0 && al.length <= 2) return { side: "yolgiz" };
  if (ev > 0 && solo === 0 && ev >= others) return { side: "evil" };
  if (g.round >= g.s.maxRounds) return { side: "draw" };
  return null;
}

function endGame(g, w) {
  g.phase = "end";
  g.ended = true;
  const t = theme(g);
  const winners = new Set();
  let title;
  if (w.side === "good") { title = `🎉 <b>${teamName(g, "good")} yutdi!</b> Yovuzlar fosh qilindi!`; g.players.filter((p) => side(p) === "good").forEach((p) => winners.add(p.id)); }
  else if (w.side === "evil") { title = `😈 <b>${teamName(g, "evil")} yutdi!</b> Ular hammani aldadi!`; g.players.filter(isEvil).forEach((p) => winners.add(p.id)); }
  else if (w.side === "yolgiz") { title = `🐺 <b>${roleLabel(g, "yolgiz")} yolg'iz o'zi yutdi!</b>`; g.players.filter((p) => p.role === "yolgiz").forEach((p) => winners.add(p.id)); }
  else if (w.side === "jester") { title = `🤡 <b>${nameOf(P(g, w.jester))} yutdi!</b> Hammani laqillatdi!`; winners.add(w.jester); }
  else title = "🤝 <b>Durrang!</b> Hech kim yuta olmadi.";
  // Omon qoluvchi tirik bo'lsa, u ham yutadi
  g.players.filter((p) => p.role === "omon" && p.alive).forEach((p) => winners.add(p.id));

  const list = g.players
    .map((p) => `${winners.has(p.id) ? "🏆" : "▫️"} ${p.alive ? "" : "💀 "}${nameOf(p)} — ${roleLabel(g, p.role)}`)
    .join("\n");
  g.winners = [...winners];
  g.winSide = w.side;
  // Profil statistikasi uchun natijalar
  g.results = g.players.map((p) => ({ id: p.id, name: p.name, role: p.role, side: side(p), alive: p.alive, won: winners.has(p.id) }));
  return [{
    t: "send", to: g.chatId, photo: imgUrl(g, w.side === "good" ? t.winGood : w.side === "evil" ? t.winEvil : t.cover),
    text: `🏁 <b>O'yin tugadi!</b>\n\n${title}\n\n<b>Kim kim edi:</b>\n${list}\n\nYana o'ynaymizmi? /oyin`,
  }];
}

// =====================================================
//  VAQT BO'YICHA BOSQICHLARNI ALMASHTIRISH
// =====================================================
export function tick(g, now) {
  if (g.ended || now < g.deadline) return [];
  g.lastNow = now;
  switch (g.phase) {
    case "reg":
      return startGame(g, now);
    case "night": {
      const out = resolveNight(g, now);
      const w = checkWin(g);
      if (w) return [...out, ...endGame(g, w)];
      return [...out, ...startDay(g, now)];
    }
    case "day":
      return startVote(g, now);
    case "vote": {
      const out = resolveVote(g, now);
      if (g.ended) return out;
      const w = checkWin(g);
      if (w) return [...out, ...endGame(g, w)];
      return [...out, ...startNight(g, now)];
    }
    default:
      return [];
  }
}

// Kim guruhda yoza olmaydi (tunda hamma o'yinchilar, har doim — chiqib ketganlar)
export function shouldMute(g, userId) {
  if (g.ended || g.phase === "reg") return false;
  const p = P(g, userId);
  if (!p) return false;
  return !p.alive || g.phase === "night";
}

// Yovuzlarning maxfiy chati: biri yozsa, qolganlariga yetkaziladi
export function villainChat(g, userId, text) {
  const p = P(g, userId);
  if (g.ended || g.phase === "reg" || !p || !p.alive || !isEvil(p)) return [];
  return alive(g).filter((x) => x !== p && isEvil(x)).map((x) => ({ t: "send", to: x.id, text: `🦹 <b>${nameOf(p)}</b>: ${esc(text).slice(0, 500)}` }));
}

export function stop(g) {
  g.phase = "end";
  g.ended = true;
  return [{ t: "send", to: g.chatId, text: "⛔ O'yin to'xtatildi. Yangi o'yin: /oyin" }];
}

export const isPlaying = (g, userId) => !g.ended && !!P(g, userId);
