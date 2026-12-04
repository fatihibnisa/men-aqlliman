// "Men Aqlliman!" — server: onlayn xonalar, reyting, kunlik savol
const express = require("express");
const http = require("http");
const path = require("path");
const fs = require("fs");
const { Server } = require("socket.io");

const QUESTIONS = require("./public/questions.js");
const { QuizEngine } = require("./public/engine.js");

const PORT = process.env.PORT || 3000;
const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

// ---------- Oddiy JSON baza ----------
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
let db = {
  players: {},
  // "X% dan aqlliroqsan" uchun boshlang'ich taqsimot (0..15 bosqich)
  soloHist: [30, 26, 22, 19, 16, 13, 11, 9, 7, 5, 4, 3, 2, 1, 1, 1],
  daily: {},
};
try {
  if (fs.existsSync(DB_FILE)) db = { ...db, ...JSON.parse(fs.readFileSync(DB_FILE, "utf8")) };
} catch (e) {
  console.error("Bazani o'qib bo'lmadi:", e.message);
}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFile(DB_FILE, JSON.stringify(db), () => {});
  }, 1000);
}

const clean = (s, max = 16) => String(s || "").replace(/[<>]/g, "").trim().slice(0, max) || "O'yinchi";
const validId = (id) => typeof id === "string" && /^[a-z0-9]{8,32}$/i.test(id);
const AVATARS = ["hana", "ren", "yuki", "kenta", "mira", "taro"];
const cleanAvatar = (a) => (AVATARS.includes(a) ? a : "hana");

// ---------- Reyting ----------
app.post("/api/profile", (req, res) => {
  const { id, name, avatar, xp, wins } = req.body || {};
  if (!validId(id)) return res.status(400).json({ error: "id" });
  db.players[id] = {
    name: clean(name),
    avatar: cleanAvatar(avatar),
    xp: Math.max(0, Math.min(10_000_000, Number(xp) || 0)),
    wins: Math.max(0, Number(wins) || 0),
    at: Date.now(),
  };
  save();
  const sorted = Object.entries(db.players).sort((a, b) => b[1].xp - a[1].xp);
  res.json({ rank: sorted.findIndex(([k]) => k === id) + 1, total: sorted.length });
});

app.get("/api/leaderboard", (req, res) => {
  const list = Object.entries(db.players)
    .sort((a, b) => b[1].xp - a[1].xp)
    .slice(0, 50)
    .map(([id, p]) => ({ id, ...p }));
  res.json({ list, total: Object.keys(db.players).length });
});

// ---------- Solo natijasi: "X% dan aqlliroqsan" ----------
app.post("/api/solo", (req, res) => {
  const level = Math.max(0, Math.min(15, Math.floor(Number(req.body?.level) || 0)));
  const h = db.soloHist;
  const percent = QuizEngine.soloPercent(h, level);
  h[level] = (h[level] || 0) + 1;
  save();
  res.json({ percent });
});

// ---------- Kunlik savol ----------
const today = () => QuizEngine.tashkentDate();
const dailyQuestion = (date) => QuizEngine.dailyQuestion(QUESTIONS, date);
function dailyStats(date) {
  const d = db.daily[date] || { answers: {} };
  const vals = Object.values(d.answers);
  return { total: vals.length, correct: vals.filter((v) => v.ok).length };
}

app.get("/api/daily", (req, res) => {
  const date = today();
  const q = dailyQuestion(date);
  const mine = db.daily[date]?.answers?.[req.query.id];
  res.json({
    date,
    q: q.q,
    cat: q.cat,
    options: q.options,
    stats: dailyStats(date),
    answered: mine ? { choice: mine.choice, correct: q.correct, ok: mine.ok, fact: q.f } : null,
  });
});

app.post("/api/daily", (req, res) => {
  const { id, choice } = req.body || {};
  if (!validId(id) || ![0, 1, 2, 3].includes(choice)) return res.status(400).json({ error: "bad" });
  const date = today();
  const q = dailyQuestion(date);
  db.daily = { [date]: db.daily[date] || { answers: {} } }; // faqat bugungi kun saqlanadi
  const prev = db.daily[date].answers[id];
  if (!prev) db.daily[date].answers[id] = { choice, ok: choice === q.correct };
  save();
  const mine = db.daily[date].answers[id];
  res.json({ choice: mine.choice, ok: mine.ok, correct: q.correct, fact: q.f, stats: dailyStats(date), first: !prev });
});

// ---------- Onlayn xonalar (Socket.io) ----------
const rooms = new Map();
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function newCode() {
  let c;
  do {
    c = Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
  } while (rooms.has(c));
  return c;
}
// Ruxsat etilgan stikerlar (public/stickers.js bilan bir xil)
const EMOJIS = ["laugh", "smug", "fire", "shock", "crown", "strong", "boom", "cry"];

io.on("connection", (socket) => {
  function leave() {
    const code = socket.data.code;
    if (!code) return;
    socket.leave(code);
    socket.data.code = null;
    const room = rooms.get(code);
    if (room) room.removePlayer(socket.id);
  }

  function enter(room, name, avatar, ack) {
    socket.join(room.code);
    const err = room.addPlayer({ id: socket.id, name: clean(name), avatar: cleanAvatar(avatar) });
    if (err) {
      socket.leave(room.code);
      return ack && ack({ ok: false, error: err });
    }
    socket.data.code = room.code;
    ack && ack({ ok: true, code: room.code, you: socket.id });
    socket.emit("lobby", room.lobbyState());
  }

  socket.on("create", ({ name, avatar, mode } = {}, ack) => {
    leave();
    const code = newCode();
    const room = new QuizEngine.Room(
      code,
      mode,
      QUESTIONS,
      (ev, data) => io.to(code).emit(ev, data),
      () => rooms.delete(code)
    );
    rooms.set(code, room);
    enter(room, name, avatar, ack);
  });

  socket.on("join", ({ code, name, avatar } = {}, ack) => {
    const room = rooms.get(String(code || "").toUpperCase().trim());
    if (!room) return ack && ack({ ok: false, error: "Xona topilmadi. Kodni tekshiring." });
    if (socket.data.code !== room.code) leave();
    enter(room, name, avatar, ack);
  });

  socket.on("start", () => rooms.get(socket.data.code)?.start(socket.id));
  socket.on("answer", ({ i, choice } = {}) => rooms.get(socket.data.code)?.answer(socket.id, i, choice));
  socket.on("emoji", (e) => {
    if (socket.data.code && EMOJIS.includes(e)) io.to(socket.data.code).emit("emoji", { id: socket.id, e });
  });
  socket.on("leave", leave);
  socket.on("disconnect", leave);
});

server.listen(PORT, () => {
  console.log(`🧠 Men Aqlliman! server ishga tushdi: http://localhost:${PORT}`);
});
