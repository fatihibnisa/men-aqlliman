// =====================================================
//  PROFIL, DARAJA, TANGA, DO'KON VA YUTUQLAR — sof mantiq
//  Server (Cloudflare) ham, Mini App ham shu faylni ishlatadi.
//  Rasmlar: "shop/<nom>.png" — hali yuklanmagan bo'lsa ilova emoji ko'rsatadi.
// =====================================================

export const COIN = "🪙";

// ---------------- Darajalar ----------------
// N-darajadan N+1 ga o'tish uchun kerakli XP: 100, 150, 200, ...
export const xpNeed = (lvl) => 100 + (lvl - 1) * 50;
export function levelOf(xp) {
  let lvl = 1, rest = xp;
  while (rest >= xpNeed(lvl)) { rest -= xpNeed(lvl); lvl++; }
  return { lvl, cur: rest, need: xpNeed(lvl) };
}

// Unvonlar (daraja bo'yicha ochiladi)
export const RANKS = [
  { lvl: 1, id: "r1", name: "Yangi kelgan", emoji: "🌱" },
  { lvl: 3, id: "r2", name: "Kuzatuvchi", emoji: "👁️" },
  { lvl: 5, id: "r3", name: "Gapdon", emoji: "💬" },
  { lvl: 8, id: "r4", name: "Iz quvar", emoji: "👣" },
  { lvl: 11, id: "r5", name: "Detektiv", emoji: "🕵️" },
  { lvl: 15, id: "r6", name: "Strateg", emoji: "♞" },
  { lvl: 20, id: "r7", name: "Niqob ustasi", emoji: "🎭" },
  { lvl: 25, id: "r8", name: "Sirli jangchi", emoji: "⚔️" },
  { lvl: 30, id: "r9", name: "Davra lordi", emoji: "👑" },
  { lvl: 40, id: "r10", name: "Olmos aql", emoji: "💎" },
  { lvl: 50, id: "r11", name: "Afsona", emoji: "🐉" },
  { lvl: 60, id: "r12", name: "Koinot sultoni", emoji: "🌌" },
].map((r, i) => ({ ...r, img: `shop/rank_${i + 1}.png` }));
export const rankOf = (lvl) => [...RANKS].reverse().find((r) => lvl >= r.lvl);

// ---------------- Yutuqlar ----------------
// test(p, r): p — profil (o'yin hisobga olingandan keyin), r — shu o'yindagi natija
export const ACH = [
  { id: "a1", name: "Birinchi qadam", desc: "Birinchi o'yinni o'yna", emoji: "🚩", coins: 50, test: (p) => p.games >= 1 },
  { id: "a2", name: "Ilk g'alaba", desc: "Birinchi marta yut", emoji: "🏆", coins: 100, test: (p) => p.wins >= 1 },
  { id: "a3", name: "O'nta g'alaba", desc: "10 marta yut", emoji: "⭐", coins: 300, test: (p) => p.wins >= 10 },
  { id: "a4", name: "Chempion", desc: "50 marta yut", emoji: "🔥", coins: 1000, test: (p) => p.wins >= 50 },
  { id: "a5", name: "Faxriy o'yinchi", desc: "100 ta o'yin o'yna", emoji: "📅", coins: 800, test: (p) => p.games >= 100 },
  { id: "a6", name: "Boshliqni fosh qildi", desc: "Tergovchi bo'lib yut", emoji: "🔍", coins: 200, test: (p, r) => r && r.role === "tergovchi" && r.won },
  { id: "a7", name: "Qutqaruvchi", desc: "Himoyachi bo'lib yut", emoji: "🛡️", coins: 200, test: (p, r) => r && r.role === "himoyachi" && r.won },
  { id: "a8", name: "Oxirgi qolgan", desc: "Yut va oxirigacha tirik qol", emoji: "🔦", coins: 150, test: (p, r) => r && r.won && r.alive },
  { id: "a9", name: "Hammani laqillatdi", desc: "Masxaraboz bo'lib yut", emoji: "🤡", coins: 300, test: (p, r) => r && r.role === "masxaraboz" && r.won },
  { id: "a10", name: "Yolg'iz bo'ri", desc: "Yolg'iz qotil bo'lib yut", emoji: "🐺", coins: 400, test: (p, r) => r && r.role === "yolgiz" && r.won },
  { id: "a11", name: "Yovuzlar qiroli", desc: "Yovuz tomonda 10 marta yut", emoji: "😈", coins: 500, test: (p) => (p.evilWins || 0) >= 10 },
  { id: "a12", name: "Tirik qolish ustasi", desc: "20 marta oxirigacha tirik qol", emoji: "🗳️", coins: 400, test: (p) => (p.survived || 0) >= 20 },
  { id: "a13", name: "Gapdon", desc: "Chatda 100 ta xabar yoz", emoji: "💬", coins: 200, test: (p) => (p.msgs || 0) >= 100 },
  { id: "a14", name: "Tungi boyo'g'li", desc: "Yarim tundan keyin o'yna", emoji: "🦉", coins: 100, test: (p, r) => r && r.night },
  { id: "a15", name: "Do'st chaqiruvchi", desc: "O'z xonangda 3+ do'sting bilan o'yna", emoji: "🤝", coins: 300, test: (p, r) => r && r.hostFriends >= 3 },
  { id: "a16", name: "Ketma-ket 3", desc: "3 marta ketma-ket yut", emoji: "🔥", coins: 300, test: (p) => (p.streak || 0) >= 3 },
].map((a, i) => ({ ...a, img: `shop/ach_${i + 1}.png` }));

// ---------------- Do'kon ----------------
// price: tanga; stars: Telegram Stars (haqiqiy pul). Ikkalasidan biri.
const FRAMES = [
  ["f1", "Yog'och ramka", "🪵", 0], ["f2", "Bronza ramka", "🥉", 300], ["f3", "Kumush ramka", "🥈", 800], ["f4", "Oltin ramka", "🥇", 2000],
  ["f5", "Zumrad ramka", "💚", 2500], ["f6", "Yoqut ramka", "❤️", 2500], ["f7", "Olmos ramka", "💎", 0, 75], ["f8", "Olovli ramka", "🔥", 0, 100],
  ["f9", "Muz ramka", "❄️", 3000], ["f10", "Neon ramka", "🟣", 3500], ["f11", "Samarqand ramka", "🕌", 0, 120], ["f12", "Koinot ramka", "🌌", 0, 150],
];
const BANNERS = [
  ["b1", "Mahalla shomi", "🌇", 0], ["b2", "Sinfxona", "🏫", 400], ["b3", "Kampus", "🎓", 400], ["b4", "Ofis osmoni", "🏙️", 400],
  ["b5", "Neon shahar", "🌃", 1200], ["b6", "Registon kechasi", "🕌", 0, 100], ["b7", "Koinot", "🌌", 1500], ["b8", "Oltin saroy", "👑", 0, 120], ["b9", "Sirli tuman", "🎭", 2000],
];
const SKINS = [
  ["mahalla", "boshliq", "Oltin Tovuq qiroli"], ["mahalla", "tergovchi", "Parad uchastkovoy"], ["mahalla", "himoyachi", "Sehrli ukolchi opa"], ["mahalla", "azo", "Atlas ninja"],
  ["maktab", "boshliq", "Oltin Shpora-Don"], ["maktab", "tergovchi", "Qirollik zavuchi"], ["maktab", "himoyachi", "Farishta hamshira"], ["maktab", "azo", "Sehrli yeng"],
  ["univer", "boshliq", "Oltin biznesmen"], ["univer", "tergovchi", "Sehrgar dekan"], ["univer", "himoyachi", "Super ilmiy rahbar"], ["univer", "azo", "Gologramma xaker"],
  ["ofis", "boshliq", "Qora-oltin Mister X"], ["ofis", "tergovchi", "Oltin HR"], ["ofis", "himoyachi", "Adolat qiroli"], ["ofis", "azo", "Reaktiv fleshkachi"],
];

// Rasmi hali tayyor bo'lmagan skinlar — do'konda "Tez kunda"
const SOON = new Set(["maktab_azo_1", "maktab_niqoblovchi_1", "maktab_aygoqchi_1", "maktab_masxaraboz_1", "maktab_yolgiz_1", "maktab_omon_1", "ofis_yolgiz_2", "ofis_omon_2"]);
const MECHS = ["oddiy", "tergovchi", "himoyachi", "rahbar", "sirchi", "kuzatuvchi", "chalgituvchi", "qasoskor", "boglovchi", "boshliq", "azo", "niqoblovchi", "aygoqchi", "masxaraboz", "yolgiz", "omon"];

export const ITEMS = [
  ...FRAMES.map(([id, name, emoji, price, stars], i) => ({ id, type: "frame", name, emoji, price, stars, img: `shop/frame_${i + 1}.png` })),
  ...BANNERS.map(([id, name, emoji, price, stars], i) => ({ id, type: "banner", name, emoji, price, stars, img: `shop/banner_${i + 1}.jpg` })),
  // Afsonaviy skinlar (har mavzuda 4 ta)
  ...SKINS.map(([theme, mech, name], i) => ({
    id: `sk_${theme}_${mech}`, type: "skin", tier: "L", theme, mech, name, emoji: "🌟",
    price: i % 4 === 0 ? 0 : 2500, stars: i % 4 === 0 ? 60 : undefined, img: `skin_${theme}_${mech}.jpg`, soon: true,
  })),
  // Har bir rol uchun 2 ta tangalik skin: 1 — Navro'z, 2 — Super qahramon
  ...["mahalla", "maktab", "univer", "ofis"].flatMap((theme) => MECHS.flatMap((mech) => [
    { id: `sk_${theme}_${mech}_1`, type: "skin", tier: "A", theme, mech, name: "Navro'z", emoji: "🌷", price: 600, img: `skin_${theme}_${mech}_1.jpg`, soon: SOON.has(`${theme}_${mech}_1`) },
    { id: `sk_${theme}_${mech}_2`, type: "skin", tier: "B", theme, mech, name: "Super qahramon", emoji: "🦸", price: 1000, img: `skin_${theme}_${mech}_2.jpg`, soon: SOON.has(`${theme}_${mech}_2`) },
  ])),
  { id: "xp2", type: "boost", name: "Ikki barobar XP", desc: "Keyingi 3 o'yinda XP ×2", emoji: "🧪", price: 300, img: "shop/ui_7.png", uses: 3 },
  { id: "coin2", type: "boost", name: "Ikki barobar tanga", desc: "Keyingi 3 o'yinda tanga ×2", emoji: "🧲", price: 300, img: "shop/ui_8.png", uses: 3 },
  { id: "wish", type: "boost", name: "Rol istagi", desc: "Keyingi o'yinda tanlagan rolingni olish imkoniyati", emoji: "🎯", price: 250, img: "shop/ui_9.png", uses: 1 },
  { id: "vip", type: "vip", name: "VIP — 30 kun", desc: "XP va tanga ×1.5, oltin ism, VIP belgisi, har kuni +100 tanga", emoji: "👑", stars: 150, img: "shop/ui_10.png", days: 30 },
  { id: "c500", type: "coins", name: "500 tanga", emoji: "🪙", stars: 25, coins: 500, img: "shop/ui_2.png" },
  { id: "c1200", type: "coins", name: "1 200 tanga", emoji: "💰", stars: 50, coins: 1200, img: "shop/ui_3.png", tag: "+20%" },
  { id: "c3000", type: "coins", name: "3 000 tanga", emoji: "💰", stars: 100, coins: 3000, img: "shop/ui_3.png", tag: "+50%" },
  { id: "c8000", type: "coins", name: "8 000 tanga", emoji: "🧰", stars: 220, coins: 8000, img: "shop/ui_4.png", tag: "Eng foydali" },
];
export const itemById = (id) => ITEMS.find((x) => x.id === id);

// ---------------- Profil ----------------
export function newProfile(user) {
  return {
    id: user.id, name: user.name || "O'yinchi", photo: user.photo || null, created: Date.now(),
    xp: 0, coins: 200, games: 0, wins: 0, evilWins: 0, survived: 0, streak: 0, bestStreak: 0, msgs: 0,
    roles: {}, themes: {}, ach: [], owned: ["f1", "b1"], boosts: {}, vipUntil: 0,
    equip: { frame: "f1", banner: "b1", rank: "r1", skins: {} },
    daily: { last: 0, streak: 0 }, history: [],
  };
}
export const isVip = (p, now = Date.now()) => p.vipUntil > now;

// Har kunlik sovg'a: 20 soatda bir, ketma-ket kunlar uchun bonus
export function claimDaily(p, now = Date.now()) {
  const H = 3600e3;
  if (now - p.daily.last < 20 * H) return { ok: false, wait: 20 * H - (now - p.daily.last) };
  p.daily.streak = now - p.daily.last < 48 * H ? Math.min(7, p.daily.streak + 1) : 1;
  p.daily.last = now;
  const coins = 50 + (p.daily.streak - 1) * 25 + (isVip(p, now) ? 100 : 0);
  p.coins += coins;
  return { ok: true, coins, streak: p.daily.streak };
}

// O'yin natijasini profilga yozish. r: {role, side, won, alive, theme, night, hostFriends}
export function applyGame(p, r, now = Date.now()) {
  const before = levelOf(p.xp).lvl;
  p.games++;
  p.roles[r.role] = (p.roles[r.role] || 0) + 1;
  p.themes[r.theme] = (p.themes[r.theme] || 0) + 1;
  if (r.won) { p.wins++; p.streak++; p.bestStreak = Math.max(p.bestStreak, p.streak); if (r.side === "evil") p.evilWins++; }
  else p.streak = 0;
  if (r.alive) p.survived++;

  let xp = 20 + (r.won ? 30 : 0) + (r.alive ? 10 : 0);
  let coins = 10 + (r.won ? 20 : 0);
  const mult = (k) => (p.boosts[k] > 0 ? (p.boosts[k]--, 2) : 1);
  xp *= mult("xp2"); coins *= mult("coin2");
  if (isVip(p, now)) { xp = Math.round(xp * 1.5); coins = Math.round(coins * 1.5); }
  p.xp += xp; p.coins += coins;

  const after = levelOf(p.xp).lvl;
  let lvlCoins = 0;
  for (let l = before + 1; l <= after; l++) lvlCoins += 50 + l * 10;
  p.coins += lvlCoins;

  const newAch = ACH.filter((a) => !p.ach.includes(a.id) && a.test(p, r));
  for (const a of newAch) { p.ach.push(a.id); p.coins += a.coins; }

  p.history = [{ at: now, role: r.role, theme: r.theme, won: r.won, xp, coins }, ...p.history].slice(0, 20);
  return { xp, coins, levelUp: after > before ? after : 0, lvlCoins, ach: newAch.map((a) => a.id) };
}

// Sotib olish (tanga bilan)
export function buy(p, id) {
  const it = itemById(id);
  if (!it || !it.price) return { ok: false, err: "Bu narsani tanga bilan olib bo'lmaydi" };
  if (it.soon) return { ok: false, err: "Bu skin tez kunda chiqadi ⏳" };
  if (it.type !== "boost" && p.owned.includes(id)) return { ok: false, err: "Bu sizda bor" };
  if (p.coins < it.price) return { ok: false, err: "Tanga yetmaydi" };
  p.coins -= it.price;
  grant(p, it);
  return { ok: true };
}

// Narsani berish (tanga yoki Stars bilan to'langandan keyin)
export function grant(p, it, now = Date.now()) {
  if (it.type === "coins") p.coins += it.coins;
  else if (it.type === "boost") p.boosts[it.id] = (p.boosts[it.id] || 0) + it.uses;
  else if (it.type === "vip") p.vipUntil = Math.max(now, p.vipUntil) + it.days * 864e5;
  else if (!p.owned.includes(it.id)) p.owned.push(it.id);
}

// Kiyish / o'rnatish
export function equip(p, id) {
  if (id.startsWith("r")) {
    const r = RANKS.find((x) => x.id === id);
    if (!r || levelOf(p.xp).lvl < r.lvl) return { ok: false, err: "Bu unvon hali ochilmagan" };
    p.equip.rank = id;
    return { ok: true };
  }
  const it = itemById(id);
  if (!it || !p.owned.includes(id)) return { ok: false, err: "Avval sotib oling" };
  if (it.type === "frame") p.equip.frame = id;
  else if (it.type === "banner") p.equip.banner = id;
  else if (it.type === "skin") {
    const k = `${it.theme}_${it.mech}`;
    if (p.equip.skins[k] === it.img) delete p.equip.skins[k]; else p.equip.skins[k] = it.img;
  } else return { ok: false, err: "Buni kiyib bo'lmaydi" };
  return { ok: true };
}

// Boshqalarga ko'rinadigan qisqa profil
export function publicProfile(p) {
  const L = levelOf(p.xp);
  return {
    id: p.id, name: p.name, photo: p.photo, lvl: L.lvl, games: p.games, wins: p.wins,
    rank: p.equip.rank, frame: p.equip.frame, banner: p.equip.banner, vip: isVip(p),
  };
}
