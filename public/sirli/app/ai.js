// =====================================================
//  BOT O'YINCHILAR "AQLI" — haqiqiy odamdek o'ynashi uchun
//  Holat g.ai ichida saqlanadi (server qayta ishga tushsa ham yo'qolmaydi).
//  botStep(g, now, ids)  → bajariladigan ishlar ro'yxati + keyingi uyg'onish vaqti
//  hearChat(g, from, text, now) → botlar odamlar yozganini "eshitadi"
// =====================================================
import { MECH } from "./themes.js";
import { nightOptions } from "./engine.js";

const R = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clean = (n) => String(n).replace(/^🤖\s*/, "");
const side = (p) => MECH[p.role].side;

const L = {
  accuse: ["Menimcha {x} shubhali 🤔", "{x}, kecha qayerda eding? 🤨", "{x} juda jim o'tiribdi, bu yaxshi emas", "Men {x}ga ovoz beraman!",
    "Hammaga aytaman: {x}dan ehtiyot bo'linglar 👀", "{x} gapini o'zgartirib turibdi...", "{x}, nega asabiylashyapsan? 😏"],
  defend: ["Men emas! Vallohi tinch odamman 🙏", "Nega menga yopishdingiz? 😤 {x} shubhaliroq!", "Meni chiqarsangiz, keyin afsuslanasiz 😅",
    "Men hech kimga yomonlik qilmadim! 😢", "{x}, o'zing-chi? Sen ham jim o'tiribding!"],
  claimEvil: ["Men tergovchiman! Tunda {x}ni tekshirdim — u YOVUZ! 🚨", "Ishoninglar, {x} yovuz! O'zim tekshirdim 🔍"],
  claimGood: ["{x}ni tekshirdim, toza ✅ Unga tegmanglar", "{x} bizdan, tinch odam 👍"],
  agree: ["To'g'ri aytasiz, {x} menga ham yoqmayapti", "Qo'shilaman 👍 {x}", "Ha, men ham {x}ni o'ylagandim 🤔", "{x}ga ovoz beramiz!"],
  general: ["Kim tunda nima ko'rdi? Aytinglar!", "Shoshilmaylik, o'ylab ovoz beraylik 🤔", "Bu o'yin qiziq bo'lyapti 😄",
    "Yovuzlar oramizda... sezib turibman 👀", "Kimdir yolg'on gapiryapti, aniq!", "Tergovchi bo'lsa, gapirsin!"],
  mourn: ["{x} ketganiga achinaman 😢", "Eh, {x} yaxshi odam edi...", "{x}ni nega chiqarishdi? 🤷"],
  hello: ["Salom! 👋", "Assalomu alaykum 😊", "Salom, omad hammaga!"],
  thanks: ["Arzimaydi 😊", "Rahmat 🙏"],
  villain: ["Keling, {x}ni chiqaramiz 😈", "{x} juda ko'p biladi, uni yo'qotish kerak", "Men {x} deb o'ylayman, nima deysizlar?"],
};
const say = (k, x) => pick(L[k]).replace("{x}", x ? clean(x) : "kimdir");

function mem(g, id) {
  g.ai ||= { m: {}, q: [] };
  return (g.ai.m[id] ||= { sus: {}, stamp: "", acted: true, actAt: 0, talk: 0, talkAt: 0 });
}
const alive = (g) => g.players.filter((p) => p.alive);
const P = (g, id) => g.players.find((p) => p.id === id);

// Kim qanchalik shubhali (bot nuqtai nazaridan)
function suspicion(g, b, x) {
  const m = mem(g, b.id);
  if (side(b) === "evil" && side(x) === "evil") return -100;
  const k = g.know && g.know[b.id] && g.know[b.id][x.id];
  if (k === "evil") return 50;
  if (k === "good") return -20;
  return (m.sus[x.id] ??= Math.random()) ;
}
function mostSus(g, b, list) {
  list = list.filter((x) => x.id !== b.id);
  if (!list.length) return null;
  return list.reduce((a, x) => (suspicion(g, b, x) > suspicion(g, b, a) ? x : a));
}

function chooseNight(g, b) {
  const ids = nightOptions(g, b.id);
  if (!ids.length) return [];
  const list = ids.map((id) => P(g, id));
  if (b.role === "boglovchi") return [list[0].id, (list[1] || list[0]).id];
  if (side(b) === "evil" && b.role !== "niqoblovchi") {
    // eng xavfli: o'zini tergovchi deb e'lon qilgan yoki yovuzlarni ayblagan odam
    const danger = list.filter((x) => g.ai.claims && g.ai.claims[x.id]);
    return [(danger[0] || mostSus(g, b, list.filter((x) => side(x) !== "evil")) || pick(list)).id];
  }
  if (b.role === "himoyachi") {
    const claimed = list.find((x) => g.ai.claims && g.ai.claims[x.id] && x.id !== b.id);
    return [(claimed || (Math.random() < 0.4 && list.find((x) => x.id === b.id)) || pick(list)).id];
  }
  if (b.role === "tergovchi" || b.role === "sirchi") {
    const known = (g.know && g.know[b.id]) || {};
    const fresh = list.filter((x) => !(x.id in known));
    return [(mostSus(g, b, fresh.length ? fresh : list) || pick(list)).id];
  }
  return [(mostSus(g, b, list) || pick(list)).id];
}

function chooseVote(g, b) {
  const al = alive(g).filter((x) => x.id !== b.id);
  if (!al.length || Math.random() < 0.06) return 0;
  // ko'pchilikka ergashish ham odamga xos
  const tally = {};
  Object.values(g.votes || {}).forEach((t) => t && (tally[t] = (tally[t] || 0) + 1));
  const lead = Object.keys(tally).sort((a, c) => tally[c] - tally[a])[0];
  const leadP = lead && P(g, +lead);
  if (leadP && leadP.alive && leadP.id !== b.id && suspicion(g, b, leadP) > -10 && Math.random() < (al.length <= 3 ? 0.75 : 0.35)) return leadP.id; // oz qolganda ovozlar tarqalib, o'yin cho'zilmasin
  return (mostSus(g, b, al) || pick(al)).id;
}

function dayLine(g, b) {
  const al = alive(g).filter((x) => x.id !== b.id);
  const known = (g.know && g.know[b.id]) || {};
  const ev = Object.keys(known).find((id) => known[id] === "evil" && P(g, +id)?.alive);
  if (ev && side(b) !== "evil" && Math.random() < 0.7) {
    (g.ai.claims ||= {})[b.id] = true;
    return say("claimEvil", P(g, +ev).name);
  }
  const gd = Object.keys(known).find((id) => known[id] === "good" && P(g, +id)?.alive);
  if (gd && Math.random() < 0.3) return say("claimGood", P(g, +gd).name);
  if (g.ai.lastDead && Math.random() < 0.2) return say("mourn", g.ai.lastDead);
  const r = Math.random();
  if (r < 0.55) return say("accuse", (mostSus(g, b, al) || pick(al)).name);
  return say("general");
}

// Asosiy qadam: kim nima qilishi kerakligini qaytaradi
export function botStep(g, now, ids) {
  const acts = [];
  let next = Infinity;
  if (g.ended || g.phase === "reg") return { acts, next };
  const stamp = g.phase + g.round;
  for (const id of ids) {
    const b = P(g, id);
    if (!b) continue;
    const m = mem(g, id);
    if (b.revenge) { acts.push({ k: "revenge", id, target: (mostSus(g, b, alive(g)) || pick(alive(g))).id }); continue; }
    if (!b.alive) continue;
    if (m.stamp !== stamp) {
      m.stamp = stamp;
      m.acted = false;
      m.actAt = now + (g.phase === "night" ? R(3, 9) : g.phase === "vote" ? R(3, 12) : 0) * 1000;
      m.talk = g.phase === "day" ? Math.round(R(1, 3)) : 0;
      m.talkAt = now + R(2, 9) * 1000;
      if (g.phase === "night" && side(b) === "evil" && b.role !== "niqoblovchi" && Math.random() < 0.6) {
        const t = mostSus(g, b, alive(g).filter((x) => side(x) !== "evil"));
        if (t) g.ai.q.push({ at: now + R(1.5, 4) * 1000, id, scope: "evil", text: say("villain", t.name) });
      }
    }
    if (g.phase === "night" && !m.acted) {
      if (now >= m.actAt) { m.acted = true; for (const t of chooseNight(g, b)) acts.push({ k: "night", id, target: t }); }
      else next = Math.min(next, m.actAt);
    }
    if (g.phase === "vote" && !m.acted) {
      if (now >= m.actAt) { m.acted = true; acts.push({ k: "vote", id, target: chooseVote(g, b) }); }
      else next = Math.min(next, m.actAt);
    }
    if (g.phase === "day" && m.talk > 0) {
      if (now >= m.talkAt) { m.talk--; m.talkAt = now + R(5, 14) * 1000; acts.push({ k: "chat", id, scope: "all", text: dayLine(g, b) }); }
      if (m.talk > 0) next = Math.min(next, m.talkAt);
    }
  }
  // Navbatdagi javoblar (odamlarga javob)
  g.ai.q = g.ai.q.filter((x) => {
    const b = P(g, x.id);
    if (!b || !b.alive || g.ended) return false;
    if (x.scope === "all" && g.phase === "night") return false;
    if (now >= x.at) { acts.push({ k: "chat", id: x.id, scope: x.scope, text: x.text }); return false; }
    next = Math.min(next, x.at);
    return true;
  });
  return { acts, next };
}

// Odam yozdi — botlar eshitadi va kerak bo'lsa javob beradi
const ACCUSE = /(yovuz|shubha|o'g'ri|ogri|mafia|aybdor|yolg'on|yolgon|chiqar|ovoz|qotil|boshliq|xoin)/i;
export function hearChat(g, fromId, text, now, ids) {
  if (g.ended || !ids.length) return;
  const from = P(g, fromId);
  if (!from) return;
  g.ai ||= { m: {}, q: [] };
  const low = text.toLowerCase();
  const bots = ids.map((id) => P(g, id)).filter((b) => b && b.alive);
  const named = g.players.filter((p) => p.id !== fromId && low.includes(clean(p.name).toLowerCase()));
  const accusing = ACCUSE.test(low);
  let replied = false;

  for (const b of bots) {
    const m = mem(g, b.id);
    if (named.includes(b) && accusing) {
      m.sus[fromId] = (m.sus[fromId] ?? 0.5) + 1.5;
      if (!replied) { g.ai.q.push({ at: now + R(1.5, 4) * 1000, id: b.id, scope: "all", text: say("defend", from.name) }); replied = true; }
    } else if (named.length && accusing) {
      for (const x of named) if (x.id !== b.id) m.sus[x.id] = (m.sus[x.id] ?? 0.5) + (side(b) === "evil" && side(x) === "evil" ? 0 : 0.6);
    }
  }
  if (!replied && named.length && accusing && bots.length && Math.random() < 0.6) {
    const x = named[0];
    const b = pick(bots.filter((y) => y !== x));
    if (b) g.ai.q.push({ at: now + R(2, 5) * 1000, id: b.id, scope: "all", text: side(b) === "evil" && side(x) === "evil" ? say("defend", from.name).replace(/^Men emas!/, `${clean(x.name)} emas!`) : say("agree", x.name) });
  } else if (!replied && /^(salom|assalom|hi|privet)/i.test(low) && bots.length) {
    g.ai.q.push({ at: now + R(1, 3) * 1000, id: pick(bots).id, scope: "all", text: say("hello") });
  } else if (!replied && /rahmat|spasibo/i.test(low) && named.length && bots.includes(named[0])) {
    g.ai.q.push({ at: now + R(1, 3) * 1000, id: named[0].id, scope: "all", text: say("thanks") });
  }
}

// Kimdir chiqib ketganda (hikoya uchun)
export function noteDeath(g, name) {
  g.ai ||= { m: {}, q: [] };
  g.ai.lastDead = name;
}
