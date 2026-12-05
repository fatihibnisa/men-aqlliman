// =====================================================
//  MEN AQLLIMAN! — asosiy o'yin mantiqi (brauzer)
// =====================================================
(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const KEYS = ["A", "B", "C", "D"];
  // Havola orqali kelgan xona kodi (?room=KOD) — sahifa ochilganda bir marta o'qiladi
  let pendingRoom = new URLSearchParams(location.search).get("room");

  // ---------------- Matnlar ----------------
  const GOOD = ["DAHO! 🧠", "ZO'R! ✨", "AQLLI! 💡", "CHAQMOQ! ⚡", "BOMBA! 💣", "SUPER! 🌟"];
  const FIRE = ["TO'XTATIB BO'LMAYDI! 🔥", "OLOV! 🔥🔥", "YONIB KETDING! 🔥"];
  const BAD = ["VOY! 😵", "ADASHDING! 💨", "AYYY! 🤯", "XATO! 😱"];
  const WIN_LINES = [
    "Sen haqiqatan aqllisan! Raqibing hali ham o'ylab o'tiribdi 😏",
    "Miyang kompyuterdan ham tez ishlaydi! 🧠⚡",
    "Bugun sen — qirol! Hamma senga ta'zim qilsin 👑",
  ];
  const LOSE_LINES = [
    "Bu safar omadsiz... Lekin haqiqiy daho revansh oladi! 💪",
    "Raqibing omadli edi. Revansh! 😤",
    "Yiqilgan kurashga to'ymas! Yana bir bor? 🔁",
  ];

  // ---------------- Profil ----------------
  const TITLES = [
    { xp: 0, t: "🐣 Boshlovchi" },
    { xp: 1000, t: "📘 Talaba" },
    { xp: 4000, t: "🎓 Bilimdon" },
    { xp: 10000, t: "🧪 Professor" },
    { xp: 25000, t: "🧠 Daho" },
    { xp: 60000, t: "👑 Afsona" },
  ];
  function titleOf(xp) {
    let i = 0;
    TITLES.forEach((t, k) => { if (xp >= t.xp) i = k; });
    return { i, ...TITLES[i], next: TITLES[i + 1] };
  }
  const BADGES = [
    { id: "first", ic: "🎯", name: "Birinchi g'alaba", desc: "Birinchi duelni yut", test: (p) => p.wins >= 1 },
    { id: "king", ic: "👑", name: "Duel qiroli", desc: "10 ta g'alaba", test: (p) => p.wins >= 10 },
    { id: "fast", ic: "⚡", name: "Chaqmoq", desc: "2 soniyadan tez to'g'ri javob", test: (p) => p.flags.fast },
    { id: "fire", ic: "🔥", name: "Olov", desc: "Ketma-ket 5 ta to'g'ri javob", test: (p) => p.bestStreak >= 5 },
    { id: "ladder", ic: "🪜", name: "Zinapoya ustasi", desc: "Zinapoyada 10-bosqich", test: (p) => p.bestSolo >= 10 },
    { id: "genius", ic: "🧠", name: "Haqiqiy daho", desc: "Zinapoyani to'liq o'tish", test: (p) => p.bestSolo >= 15 },
    { id: "loyal", ic: "📅", name: "Sodiq", desc: "7 kun ketma-ket o'yna", test: (p) => p.streakDays >= 7 },
    { id: "daily", ic: "🌞", name: "Tong yulduzi", desc: "Kunlik savolni top", test: (p) => p.flags.daily },
    { id: "party", ic: "🎉", name: "Guruh yulduzi", desc: "Guruh jangida 1-o'rin", test: (p) => p.flags.groupWin },
    { id: "bot", ic: "🤖", name: "Robot yenguvchi", desc: "Robo-Sensei'ni yeng", test: (p) => p.flags.botWin },
  ];

  const DEFAULTS = { xp: 0, wins: 0, games: 0, answered: 0, correct: 0, bestSolo: 0, bestStreak: 0, streakDays: 0, lastDay: null, flags: {}, badges: [] };
  let P = loadProfile();
  function loadProfile() {
    try {
      const p = JSON.parse(localStorage.getItem("ma_profile"));
      if (p && p.id) return { ...DEFAULTS, ...p, flags: p.flags || {}, badges: p.badges || [] };
    } catch (e) {}
    return null;
  }
  function persist() { localStorage.setItem("ma_profile", JSON.stringify(P)); }
  function newId() { return Array.from(crypto.getRandomValues(new Uint8Array(14)), (b) => (b % 36).toString(36)).join(""); }
  const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function touchDay() {
    const t = dayStr();
    if (P.lastDay === t) return;
    const y = dayStr(new Date(Date.now() - 864e5));
    P.streakDays = P.lastDay === y ? (P.streakDays || 0) + 1 : 1;
    P.lastDay = t;
  }
  function addXP(n) {
    const before = titleOf(P.xp).i;
    P.xp += Math.max(0, Math.round(n));
    touchDay();
    checkBadges();
    persist();
    syncProfile();
    const after = titleOf(P.xp);
    if (after.i > before) {
      setTimeout(() => { burst("YANGI UNVON!", "fire"); toast(`🎉 Endi sen: ${after.t}`); confetti(90); sfx("win"); }, 2200);
    }
  }
  function checkBadges() {
    BADGES.forEach((b) => {
      if (!P.badges.includes(b.id) && b.test(P)) {
        P.badges.push(b.id);
        setTimeout(() => toast(`🎖️ Yangi nishon: ${b.ic} ${b.name}!`), 3200);
      }
    });
  }
  function syncProfile() {
    if (!P) return;
    Backend.ready
      .then(() => Backend.saveProfile(P))
      .then((d) => {
        if (!d || !d.rank) return; P.rank = d.rank; P.totalPlayers = d.total; persist(); if (current === "menu") renderMenu(); })
      .catch(() => {});
  }

  // ---------------- Ovoz ----------------
  let AC = null;
  let muted = localStorage.getItem("ma_mute") === "1";
  const SOUNDS = {
    ok: [[660, 0.08], [880, 0.08], [1320, 0.16]],
    bad: [[220, 0.15, "sawtooth"], [150, 0.28, "sawtooth"]],
    tick: [[1100, 0.04]],
    click: [[520, 0.04]],
    hit: [[140, 0.1, "sawtooth"], [90, 0.12, "sawtooth"]],
    win: [[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.35]],
    lose: [[392, 0.22, "triangle"], [330, 0.22, "triangle"], [262, 0.45, "triangle"]],
    go: [[440, 0.1], [660, 0.2]],
  };
  const VIBE = { ok: 25, bad: [60, 40, 60], hit: 40, win: [30, 40, 30, 40, 90], lose: 120 };
  function sfx(name) {
    if (muted) return;
    if (VIBE[name] && navigator.vibrate) try { navigator.vibrate(VIBE[name]); } catch (e) {}
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    let t = AC.currentTime;
    (SOUNDS[name] || []).forEach(([f, d, type]) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type || "square";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(AC.destination);
      o.start(t);
      o.stop(t + d + 0.02);
      t += d * 0.9;
    });
  }
  function renderSoundBtn() { $("#btn-sound").textContent = muted ? "🔇" : "🔊"; }
  $("#btn-sound").onclick = () => { muted = !muted; localStorage.setItem("ma_mute", muted ? "1" : "0"); renderSoundBtn(); };
  renderSoundBtn();

  // ---------------- Effektlar ----------------
  let burstT = null;
  function burst(word, cls = "") {
    const b = $("#burst");
    b.className = "";
    void b.offsetWidth;
    b.innerHTML = `<div class="lines"></div><div class="word">${word}</div>`;
    b.className = "show " + cls;
    clearTimeout(burstT);
    burstT = setTimeout(() => (b.className = ""), 1150);
  }
  function confetti(n = 60) {
    const colors = ["#ffd23f", "#ff4d6d", "#4cc9f0", "#06d6a0", "#9b5de5", "#f15bb5"];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("div");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = rand(colors);
      c.style.animationDuration = 1.8 + Math.random() * 2 + "s";
      c.style.animationDelay = Math.random() * 0.6 + "s";
      c.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
      $("#fx").appendChild(c);
      setTimeout(() => c.remove(), 4600);
    }
  }
  let toastT = null;
  function toast(msg) {
    const t = $("#toast");
    t.innerHTML = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2600);
  }
  function shakeScreen() {
    document.body.classList.remove("screen-shake");
    void document.body.offsetWidth;
    document.body.classList.add("screen-shake");
  }
  function animateNum(el, from, to, ms = 700) {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      el.textContent = Math.round(from + (to - from) * k);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function replay(el) {
    if (!el) return;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
  }

  // ---------------- 3D egilish (sichqoncha) ----------------
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let tiltEl = null;
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest(".menu-btn, .me-header, .lp, .badge, .stat, .avatar-opt:not(.sel)");
      if (tiltEl && tiltEl !== el) { tiltEl.style.transform = ""; tiltEl = null; }
      if (!el) return;
      tiltEl = el;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-4px) scale(1.02)`;
    });
    document.addEventListener("pointerleave", () => { if (tiltEl) tiltEl.style.transform = ""; tiltEl = null; });
  }

  // ---------------- Klaviatura: 1-4 yoki A-D bilan javob ----------------
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : "abcd".indexOf(e.key.toLowerCase());
    if (k < 0) return;
    const box = { game: "#options", solo: "#s-options", daily: "#d-options" }[current];
    if (!box) return;
    const b = $$(box + " .opt")[k];
    if (b && !b.disabled && !b.classList.contains("gone")) b.click();
  });

  // ---------------- Ekranlar ----------------
  let current = null;
  function show(id) {
    $$(".screen").forEach((s) => s.classList.toggle("active", s.id === "screen-" + id));
    current = id;
    window.scrollTo(0, 0);
  }

  $$("[data-icon]").forEach((el) => { if (ICONS[el.dataset.icon]) el.innerHTML = ICONS[el.dataset.icon](); });

  function renderPick(container, selected, onSelect) {
    container.innerHTML = "";
    Object.entries(CHARACTERS).forEach(([id, c]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "avatar-opt" + (id === selected ? " sel" : "");
      b.innerHTML = avatarSVG(id, id === selected ? "happy" : "normal") + c.name;
      b.onclick = () => { sfx("click"); onSelect(id); renderPick(container, id, onSelect); };
      container.appendChild(b);
    });
  }

  // ---------- Boshlanish ----------
  let pickAvatar = "hana";
  function showStart() {
    const tg = window.Telegram?.WebApp?.initDataUnsafe?.user;
    if (tg && !$("#inp-name").value) $("#inp-name").value = (tg.first_name || "").slice(0, 16);
    renderPick($("#avatar-pick"), pickAvatar, (id) => (pickAvatar = id));
    show("start");
  }
  $("#btn-save-profile").onclick = () => {
    const name = $("#inp-name").value.trim();
    if (!name) { toast("✍️ Avval ismingni yoz!"); $("#inp-name").focus(); return; }
    P = { ...DEFAULTS, id: newId(), name, avatar: pickAvatar, flags: {}, badges: [] };
    persist();
    syncProfile();
    sfx("win");
    confetti(50);
    goMenu();
    autoJoin();
  };

  // ---------- Menyu ----------
  function renderMenu() {
    if (!P) return;
    const t = titleOf(P.xp);
    $("#me-avatar").innerHTML = avatarSVG(P.avatar, "happy");
    $("#me-name").textContent = P.name;
    $("#me-title").textContent = t.t + (P.rank ? `  •  #${P.rank} o'rin` : "");
    const base = TITLES[t.i].xp;
    const nxt = t.next ? t.next.xp : base;
    const pct = t.next ? ((P.xp - base) / (nxt - base)) * 100 : 100;
    $("#xp-fill").style.width = Math.max(3, pct) + "%";
    $("#xp-text").textContent = t.next ? `${P.xp} / ${nxt} XP → ${t.next.t}` : `${P.xp} XP — eng yuqori unvon! 👑`;
    const alive = P.lastDay === dayStr() || P.lastDay === dayStr(new Date(Date.now() - 864e5));
    $("#me-streak").innerHTML = `🔥${alive ? P.streakDays || 0 : 0}<small>kun</small>`;
  }
  function goMenu() {
    leaveGame();
    stopSolo();
    renderMenu();
    show("menu");
  }
  $("#me-header").onclick = () => { sfx("click"); openProfile(); };
  $("#me-header").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openProfile(); } };
  $$("[data-back]").forEach((b) => (b.onclick = () => { sfx("click"); goMenu(); }));
  $$("[data-go]").forEach((b) => (b.onclick = () => { sfx("click"); go(b.dataset.go); }));
  function go(where) {
    if (where === "duel") enterOnline("create", { mode: "duel" });
    else if (where === "group") enterOnline("create", { mode: "group" });
    else if (where === "bot") startBot();
    else if (where === "solo") startSolo();
    else if (where === "daily") openDaily();
    else if (where === "leaderboard") openLeaderboard();
    else if (where === "profile") openProfile();
  }
  $("#btn-join").onclick = () => {
    const code = $("#inp-code").value.trim().toUpperCase();
    if (code.length !== 6) { toast("🔑 Kod 6 ta belgidan iborat"); return; }
    enterOnline("join", { code });
  };
  $("#inp-code").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#btn-join").click(); });

  // =====================================================
  //  ONLAYN / BOT O'YIN
  // =====================================================
  const EVENTS = ["lobby", "starting", "question", "answered", "reveal", "end", "left", "emoji"];
  const G = { net: null, isBot: false, mode: "duel", players: [], hostId: null, code: null, q: null, myChoice: null, fEls: {}, endKind: null, last: null, gameBest: 0 };
  const myId = () => (G.isBot ? "me" : G.net && G.net.myId);
  const playerById = (id) => G.players.find((p) => p.id === id);

  // Aloqa holati haqida xabarlar (internet uzildi / tiklandi)
  window.addEventListener("ma-net", (e) => { if (G.net && !G.isBot) toast(e.detail); });

  let joinToken = 0;
  async function enterOnline(action, payload) {
    leaveGame();
    const token = ++joinToken;
    toast(action === "create" ? "⏳ Xona yaratilmoqda..." : "⏳ Xonaga ulanmoqda...");
    await Backend.ready;
    if (!Backend.canOnline) {
      toast("🌐 Onlayn rejim hali sozlanmagan. Hozircha Bot va Zinapoyada o'ynang!");
      return;
    }
    let net;
    try {
      net = await Backend.openRoom(action, payload, { name: P.name, avatar: P.avatar }, (msg) => {
        if (G.net === net) { toast(msg); goMenu(); }
      });
    } catch (e) {
      if (token === joinToken) { toast("❌ " + (e.message || e)); goMenu(); }
      return;
    }
    if (token !== joinToken) { net.close(); return; }
    G.isBot = false;
    G.net = net;
    EVENTS.forEach((ev) => net.on(ev, (d) => handlers[ev](d)));
    try { await net.go(); } catch (e) { toast("❌ Ulanib bo'lmadi"); goMenu(); }
  }

  // Bot bilan o'yin: server o'rniga brauzerdagi xona ishlaydi
  function startBot() {
    leaveGame();
    G.isBot = true;
    const listeners = {};
    let closed = false, botT = null;
    const others = Object.keys(CHARACTERS).filter((k) => k !== P.avatar);
    const BOT = { id: "bot", name: "Robo-Sensei 🤖", avatar: rand(others), isBot: true };
    const room = new QuizEngine.Room("BOT", "duel", QUESTIONS, (ev, data) => {
      setTimeout(() => {
        if (closed) return;
        listeners[ev] && listeners[ev](data);
        hook(ev, data);
      }, 0);
    });
    function hook(ev, d) {
      if (ev === "question") {
        const skill = { 1: 0.85, 2: 0.65, 3: 0.45 }[d.d] || 0.6;
        clearTimeout(botT);
        botT = setTimeout(() => {
          const correct = room.qs[room.i].correct;
          const wrong = [0, 1, 2, 3].filter((x) => x !== correct);
          room.answer("bot", d.i, Math.random() < skill ? correct : rand(wrong));
        }, 2200 + Math.random() * 6500);
      }
      if (ev === "reveal") {
        clearTimeout(botT);
        const me = d.results.find((r) => r.id === "me"), b = d.results.find((r) => r.id === "bot");
        if (me && b && Math.random() < 0.5) {
          const e = b.correct && !me.correct ? rand(["smug", "laugh", "crown"]) : !b.correct && me.correct ? rand(["cry", "shock"]) : b.correct ? rand(["strong", "fire"]) : "boom";
          setTimeout(() => !closed && listeners.emoji && listeners.emoji({ id: "bot", e }), 1100);
        }
      }
    }
    G.net = {
      on: (e, f) => (listeners[e] = f),
      emit: (e, d) => {
        if (e === "start") room.start("me");
        else if (e === "answer") room.answer("me", d.i, d.choice);
        else if (e === "emoji") listeners.emoji && listeners.emoji({ id: "me", e: d });
      },
      close: () => { closed = true; clearTimeout(botT); room.destroy(); },
    };
    EVENTS.forEach((ev) => G.net.on(ev, (d) => handlers[ev](d)));
    room.addPlayer({ id: "me", name: P.name, avatar: P.avatar });
    room.addPlayer(BOT);
  }

  function leaveGame() {
    joinToken++;
    stopTimer();
    if (G.net) { G.net.close(); G.net = null; }
    G.players = [];
    if (location.search) history.replaceState(null, "", location.pathname);
  }

  const siteLink = () => location.origin + location.pathname.replace(/index\.html$/, "");
  function inviteLink() { return `${siteLink()}?room=${G.code}`; }

  // ---------- Hodisalar ----------
  const handlers = {
    lobby(st) {
      G.mode = st.mode; G.hostId = st.hostId; G.code = st.code; G.players = st.players;
      if (current === "end") { renderEndButtons(); return; }
      renderLobby();
      if (current !== "lobby") show("lobby");
    },

    starting(d) {
      G.players = d.players;
      G.gameBest = 0;
      show("game");
      renderArena();
      $("#q-cat").textContent = "";
      $("#q-num").textContent = "";
      $("#q-text").innerHTML = "Tayyormisan? 😤";
      $("#options").innerHTML = "";
      $("#fact").className = "fact";
      $("#timer-fill").style.transform = "scaleX(1)";
      $("#timer-num").textContent = "";
      renderEmojiBar();
      burst("TAYYORMISAN?");
      sfx("tick");
      setTimeout(() => { burst("BOSHLADIK! ⚡", "fire"); sfx("go"); }, 1300);
    },

    question(d) {
      G.q = d;
      G.myChoice = null;
      if (current !== "game") { show("game"); renderArena(); renderEmojiBar(); }
      G.players.forEach((p) => {
        const el = G.fEls[p.id];
        if (el) { el.classList.remove("answered", "shake", "fly", "attack-r", "attack-l"); el.classList.toggle("fire", p.streak >= 3); }
        setMood(p.id, p.streak >= 3 ? "cool" : "normal");
      });
      replay($("#q-card"));
      $("#q-cat").textContent = d.cat;
      $("#q-num").textContent = `${d.i + 1} / ${d.total}`;
      $("#q-text").textContent = d.q;
      $("#fact").className = "fact";
      const box = $("#options");
      box.innerHTML = "";
      d.options.forEach((o, k) => {
        const b = document.createElement("button");
        b.className = "opt";
        b.innerHTML = `<span class="k">${KEYS[k]}</span><span>${esc(o)}</span>`;
        b.onclick = () => pickMulti(k);
        box.appendChild(b);
      });
      startTimer(d.time, $("#timer-fill"), $("#timer-num"), $("#timer-fill").parentElement);
    },

    answered({ id }) {
      const el = G.fEls[id];
      if (el) el.classList.add("answered");
      if (id !== myId() && G.myChoice === null && G.players.length === 2) sfx("tick");
    },

    reveal(r) {
      stopTimer();
      const opts = $$("#options .opt");
      opts.forEach((b, k) => {
        b.disabled = true;
        if (k === r.correct) b.classList.add("right");
        else if (k === G.myChoice) b.classList.add("wrong");
      });
      $("#fact").textContent = r.fact;
      $("#fact").className = "fact show";

      r.results.forEach((res) => {
        const p = playerById(res.id);
        if (!p) return;
        const el = G.fEls[res.id];
        const from = p.score;
        p.score = res.score;
        p.streak = res.streak;
        if (el) {
          animateNum(el.querySelector(".sc"), from, p.score);
          const g = document.createElement("span");
          g.className = "gain" + (res.gained ? "" : " zero");
          g.textContent = res.gained ? `+${res.gained}` : res.choice === null ? "💤" : "+0";
          el.appendChild(g);
          setTimeout(() => g.remove(), 1500);
          el.classList.toggle("fire", res.streak >= 3);
        }
        if (res.correct) setMood(res.id, res.streak >= 3 ? "cool" : "happy");
        else if (res.choice === null) { setMood(res.id, "sleep"); fxAt(res.id, "💤"); }
        else { setMood(res.id, "shock"); fxAt(res.id, "💨"); fxAt(res.id, "💨"); el && el.classList.add("shake"); }
      });

      // Men uchun
      const mine = r.results.find((x) => x.id === myId());
      if (mine) {
        P.answered++;
        if (mine.correct) {
          P.correct++;
          if (mine.t !== null && mine.t < 2) P.flags.fast = true;
          G.gameBest = Math.max(G.gameBest, mine.streak);
          P.bestStreak = Math.max(P.bestStreak || 0, mine.streak);
          burst(mine.streak >= 3 ? rand(FIRE) : rand(GOOD), mine.streak >= 3 ? "fire" : "");
          sfx("ok");
        } else if (mine.choice === null) {
          burst("VAQT TUGADI! 😴", "bad");
          sfx("bad");
        } else {
          burst(rand(BAD), "bad");
          sfx("bad");
          shakeScreen();
        }
        persist();
      }

      // Duelda "zarba" animatsiyasi
      if (G.players.length === 2) {
        const [a, b] = G.players.map((p) => r.results.find((x) => x.id === p.id));
        if (a && b) {
          let att = null;
          if (a.correct && !b.correct) att = 0;
          else if (b.correct && !a.correct) att = 1;
          else if (a.correct && b.correct && a.t !== b.t) att = a.t < b.t ? 0 : 1;
          if (att !== null) {
            const attacker = att === 0 ? a : b, def = att === 0 ? b : a;
            const ael = G.fEls[attacker.id], del = G.fEls[def.id];
            setTimeout(() => {
              ael && ael.classList.add(att === 0 ? "attack-r" : "attack-l");
              setTimeout(() => {
                sfx("hit");
                if (del) {
                  const boom = document.createElement("span");
                  boom.className = "boom";
                  boom.textContent = def.correct ? "⚔️" : "💥";
                  del.appendChild(boom);
                  setTimeout(() => boom.remove(), 800);
                  del.classList.remove("shake");
                  void del.offsetWidth;
                  del.classList.add(def.correct ? "shake" : "fly");
                }
                if (!def.correct) setMood(def.id, "hit");
              }, 260);
            }, 900);
          }
        }
      }
      updateLeader();
    },

    end(e) {
      stopTimer();
      G.endKind = "multi";
      G.hostId = e.hostId;
      const meIdx = e.ranking.findIndex((x) => x.id === myId());
      const me = e.ranking[meIdx];
      const top = e.ranking[0], second = e.ranking[1];
      const forfeit = e.ranking.length === 1;
      const tie = !!second && top.score === second.score;
      const won = forfeit || (meIdx === 0 && !tie);
      const myScore = me ? me.score : 0;
      const xp = myScore + (won ? 200 : 0);
      P.games++;
      if (won) {
        P.wins++;
        if (G.isBot) P.flags.botWin = true;
        if (e.mode === "group") P.flags.groupWin = true;
      }
      addXP(xp);

      let html = "";
      if (e.mode === "duel") {
        const title = forfeit ? "RAQIB QOCHDI! 🏃" : tie ? "DURRANG! 🤝" : won ? "G'ALABA! 👑" : "MAG'LUBIYAT 😭";
        const opp = e.ranking.find((x) => x.id !== myId());
        html += `<div class="end-title ${won || tie ? "" : "lose"}">${title}</div>`;
        html += `<p class="end-sub">${tie ? "Kuchlar teng! Kim zo'r ekanini revansh hal qiladi 😤" : won ? rand(WIN_LINES) : rand(LOSE_LINES)}</p>`;
        html += `<div class="podium">`;
        const meP = me || { avatar: P.avatar, name: P.name, score: 0 };
        html += podCol(meP, tie ? 1 : won ? 1 : 2, won ? "happy" : tie ? "normal" : "sad", "Sen");
        if (opp) html += podCol(opp, tie ? 1 : won ? 2 : 1, won ? "sad" : tie ? "normal" : "cool");
        html += `</div>`;
        G.last = { big: title, line: won ? `Men ${opp ? opp.name : "raqib"}ni yengdim! 😏` : `Men ${opp ? opp.name : "raqib"} bilan kurashdim`, score: `${myScore} ochko` };
      } else {
        const place = meIdx + 1;
        html += `<div class="end-title ${place === 1 ? "" : "lose"}">${place === 1 ? "SEN ENG AQLLISAN! 👑" : `${place}-O'RIN!`}</div>`;
        html += `<p class="end-sub">${place === 1 ? "Butun guruh senga ta'zim qilsin! 🙇" : place <= 3 ? "Podiumdasan! Lekin cho'qqi hali oldinda 💪" : "Keyingi safar sen birinchi bo'lasan! 🔥"}</p>`;
        html += `<div class="podium">`;
        const order = [e.ranking[1], e.ranking[0], e.ranking[2]];
        order.forEach((p, k) => { if (p) html += podCol(p, [2, 1, 3][k], [2, 1, 3][k] === 1 ? "happy" : "normal"); });
        html += `</div>`;
        if (e.ranking.length > 3) {
          html += `<ol class="rank-list" start="4">`;
          e.ranking.slice(3).forEach((p, k) => {
            html += `<li class="${p.id === myId() ? "me" : ""}"><span>${k + 4}.</span><span class="mini">${avatarSVG(p.avatar)}</span><span class="grow">${esc(p.name)}</span><span>${p.score}</span></li>`;
          });
          html += `</ol>`;
        }
        G.last = { big: place === 1 ? "1-O'RIN! 👑" : `${place}-O'RIN`, line: `${e.ranking.length} kishilik guruh jangida`, score: `${myScore} ochko` };
      }
      if (me) html += `<p class="end-sub">✅ To'g'ri javoblar: ${me.correctCount}/${e.total} &nbsp; 🔥 Eng uzun olov: ${me.best}</p>`;
      html += `<div class="xp-gain">+${xp} XP</div>`;
      $("#end-content").innerHTML = html;
      show("end");
      renderEndButtons();
      if (won) { confetti(120); sfx("win"); } else sfx(tie ? "ok" : "lose");
    },

    left({ id }) {
      const p = playerById(id);
      if (p) toast(`🏃 ${esc(p.name)} chiqib ketdi`);
      G.players = G.players.filter((x) => x.id !== id);
      if (current === "game") renderArena();
      if (current === "end") renderEndButtons();
    },

    emoji({ id, e }) {
      const el = G.fEls[id];
      if (!el) return;
      if (!STICKERS[e]) return;
      const s = document.createElement("span");
      s.className = "float-emoji";
      s.innerHTML = stickerSVG(e);
      el.appendChild(s);
      sfx("click");
      setTimeout(() => s.remove(), 2300);
    },
  };

  function podCol(p, place, mood, label) {
    return `<div class="pod p${place}">
      <div class="avw">${avatarSVG(p.avatar, mood)}</div>
      <div class="nm">${esc(label || p.name)}</div>
      <div class="pts">${p.score} ochko</div>
      <div class="block">${place}</div>
    </div>`;
  }

  // ---------- Lobbi ----------
  function renderLobby() {
    const isHost = G.hostId === myId();
    $("#lobby-title").textContent = G.isBot ? "🤖 ROBO-SENSEI BILAN DUEL" : G.mode === "duel" ? "⚔️ DUEL XONASI" : "👥 GURUH JANGI";
    $("#code-card").style.display = G.isBot ? "none" : "";
    $("#room-code").textContent = G.code || "------";
    const box = $("#lobby-players");
    box.innerHTML = "";
    G.players.forEach((p) => {
      const d = document.createElement("div");
      d.className = "lp";
      d.innerHTML = `${p.id === G.hostId ? '<span class="crown">👑</span>' : ""}${avatarSVG(p.avatar, "happy")}<div>${esc(p.name)}${p.id === myId() ? " (sen)" : ""}</div>`;
      box.appendChild(d);
    });
    const max = G.mode === "duel" ? 2 : 8;
    if (G.players.length < max) {
      const d = document.createElement("div");
      d.className = "lp empty";
      d.textContent = "❓";
      box.appendChild(d);
    }
    const enough = G.players.length >= 2;
    $("#btn-start").style.display = isHost ? "" : "none";
    $("#btn-start").disabled = !enough;
    $("#lobby-hint").textContent = !isHost
      ? "⏳ Xona egasi o'yinni boshlashini kuting..."
      : enough
      ? G.mode === "group" ? `${G.players.length} kishi tayyor. Yana kutasizmi yoki boshlaymizmi? 🔥` : "Raqib keldi! Boshla! ⚡"
      : "👆 Kodni yoki havolani do'stingga yubor!";
  }
  $("#btn-start").onclick = () => { sfx("click"); G.net && G.net.emit("start"); };
  $("#btn-copy").onclick = () => {
    navigator.clipboard?.writeText(inviteLink()).then(() => toast("📋 Havola nusxalandi!"), () => toast(G.code));
  };
  const inviteText = () => `🧠 Men seni "Men Aqlliman!" viktorinasida duelga chaqiraman! Qo'rqmasang kir 😏 Kod: ${G.code}`;
  $("#btn-tg").onclick = () => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(inviteLink())}&text=${encodeURIComponent(inviteText())}`, "_blank");
  };
  $("#btn-share-link").onclick = () => {
    if (navigator.share) navigator.share({ title: "Men Aqlliman!", text: inviteText(), url: inviteLink() }).catch(() => {});
    else $("#btn-copy").click();
  };

  // ---------- Arena ----------
  function renderArena() {
    const a = $("#arena");
    a.className = "arena " + (G.players.length === 2 ? "vs" : "many");
    a.innerHTML = "";
    G.fEls = {};
    G.players.forEach((p) => {
      const d = document.createElement("div");
      d.className = "fighter" + (p.id === myId() ? " me" : "") + (p.streak >= 3 ? " fire" : "");
      d.innerHTML = `<span class="tag">✍️ Javob berdi!</span><div class="av">${avatarSVG(p.avatar, "normal")}</div>
        <div class="nm">${esc(p.name)}${p.id === myId() ? " (sen)" : ""}</div><div class="sc">${p.score || 0}</div>`;
      a.appendChild(d);
      G.fEls[p.id] = d;
    });
    updateLeader();
  }
  function setMood(id, mood) {
    const el = G.fEls[id], p = playerById(id);
    if (el && p) el.querySelector(".av").innerHTML = avatarSVG(p.avatar, mood);
  }
  function fxAt(id, html) {
    const el = G.fEls[id];
    if (!el) return;
    const s = document.createElement("span");
    s.className = "fx-icon";
    s.innerHTML = html;
    s.style.left = 20 + Math.random() * 60 + "%";
    s.style.top = Math.random() * 30 + "%";
    el.appendChild(s);
    setTimeout(() => s.remove(), 1300);
  }
  function updateLeader() {
    const scores = G.players.map((p) => p.score || 0);
    const max = Math.max(...scores, 0);
    const unique = scores.filter((s) => s === max).length === 1;
    G.players.forEach((p) => G.fEls[p.id] && G.fEls[p.id].classList.toggle("lead", unique && max > 0 && p.score === max));
  }
  function pickMulti(k) {
    if (G.myChoice !== null || !G.q) return;
    G.myChoice = k;
    sfx("click");
    $$("#options .opt").forEach((b, i) => { b.disabled = true; if (i === k) b.classList.add("picked"); });
    G.net && G.net.emit("answer", { i: G.q.i, choice: k });
  }
  let emojiCool = 0;
  function renderEmojiBar() {
    const bar = $("#emoji-bar");
    bar.innerHTML = "";
    STICKER_IDS.forEach((e) => {
      const b = document.createElement("button");
      b.title = STICKERS[e].name;
      b.innerHTML = stickerSVG(e);
      b.onclick = () => {
        if (Date.now() - emojiCool < 900) return;
        emojiCool = Date.now();
        G.net && G.net.emit("emoji", e);
      };
      bar.appendChild(b);
    });
  }

  // ---------- Oxiri ----------
  function renderEndButtons() {
    const btn = $("#btn-rematch");
    if (G.endKind === "solo") {
      btn.disabled = false;
      btn.textContent = "🔁 YANA URINISH";
      return;
    }
    const isHost = G.hostId === myId();
    if (G.players.length < 2) { btn.disabled = true; btn.textContent = "🏃 Raqib chiqib ketdi"; }
    else if (!isHost) { btn.disabled = true; btn.textContent = "⏳ Xost revansh tanlashini kut"; }
    else { btn.disabled = false; btn.textContent = "🔁 REVANSH!"; }
  }
  $("#btn-rematch").onclick = () => {
    sfx("click");
    if (G.endKind === "solo") startSolo();
    else G.net && G.net.emit("start");
  };
  $("#btn-card").onclick = () => openShareCard();

  // ---------- Taymer ----------
  let timerRAF = null;
  function startTimer(sec, fill, num, wrap, onEnd) {
    stopTimer();
    const end = performance.now() + sec * 1000;
    let lastShown = null;
    wrap.classList.remove("low");
    const step = (now) => {
      const left = Math.max(0, end - now);
      fill.style.transform = `scaleX(${left / (sec * 1000)})`;
      const s = Math.ceil(left / 1000);
      if (s !== lastShown) {
        lastShown = s;
        num.textContent = s;
        if (s <= 3 && s > 0) { wrap.classList.add("low"); sfx("tick"); }
      }
      if (left <= 0) { timerRAF = null; onEnd && onEnd(); return; }
      timerRAF = requestAnimationFrame(step);
    };
    timerRAF = requestAnimationFrame(step);
  }
  function stopTimer() { if (timerRAF) cancelAnimationFrame(timerRAF); timerRAF = null; }

  // =====================================================
  //  SOLO: DAHO ZINAPOYASI
  // =====================================================
  const LADDER = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
  const SAFE = [4, 9]; // 5- va 10-bosqich — kafolatlangan
  const SOLO_TIME = 25;
  const S = { active: false };
  const fmt = (n) => n.toLocaleString("ru-RU").replace(/,/g, " ");

  function startSolo() {
    leaveGame();
    const pick = (d, n) => QuizEngine.shuffle(QUESTIONS.filter((q) => q.d === d)).slice(0, n);
    const qs = [...pick(1, 5), ...pick(2, 5), ...pick(3, 5)].map(QuizEngine.prepare);
    Object.assign(S, { active: true, qs, lvl: 0, used: {}, locked: false, choice: null, timers: [] });
    $$(".life").forEach((b) => b.classList.remove("used"));
    show("solo");
    renderLadder();
    nextSolo();
  }
  function stopSolo() {
    if (!S.active) return;
    S.active = false;
    stopTimer();
    (S.timers || []).forEach(clearTimeout);
  }
  function soloLater(fn, ms) { S.timers.push(setTimeout(() => S.active && fn(), ms)); }
  function renderLadder() {
    const ol = $("#ladder");
    ol.innerHTML = "";
    LADDER.forEach((v, k) => {
      const li = document.createElement("li");
      li.className = (SAFE.includes(k) ? "safe " : "") + (k < S.lvl ? "done " : "") + (k === S.lvl ? "cur" : "");
      li.innerHTML = `<span>${k + 1}</span><span>${SAFE.includes(k) ? "⭐ " : ""}${fmt(v)}</span>`;
      ol.appendChild(li);
    });
  }
  function soloStatus(mood = "normal") {
    $("#solo-avatar").innerHTML = avatarSVG(P.avatar, mood);
    $("#solo-level").textContent = `${S.lvl + 1}-BOSQICH / 15`;
    $("#solo-points").textContent = `💰 ${fmt(S.lvl ? LADDER[S.lvl - 1] : 0)} aql ochkosi`;
  }
  function nextSolo() {
    const q = S.qs[S.lvl];
    S.locked = false;
    S.choice = null;
    S.removed = [];
    soloStatus(S.lvl >= 10 ? "cool" : "normal");
    renderLadder();
    replay($("#s-text").closest(".q-card"));
    $("#s-cat").textContent = q.cat;
    $("#s-num").textContent = ["", "🟢 Oson", "🟡 O'rta", "🔴 Qiyin"][q.d];
    $("#s-text").textContent = q.q;
    $("#s-fact").className = "fact";
    $("#audience").className = "audience";
    const box = $("#s-options");
    box.innerHTML = "";
    q.options.forEach((o, k) => {
      const b = document.createElement("button");
      b.className = "opt";
      b.innerHTML = `<span class="k">${KEYS[k]}</span><span>${esc(o)}</span>`;
      b.onclick = () => answerSolo(k);
      box.appendChild(b);
    });
    startTimer(SOLO_TIME, $("#s-timer-fill"), $("#s-timer-num"), $("#s-timer-fill").parentElement, () => answerSolo(null));
    if (SAFE.includes(S.lvl - 1)) toast(`⭐ ${fmt(LADDER[S.lvl - 1])} ochko kafolatlandi!`);
  }
  function answerSolo(k) {
    if (S.locked || !S.active) return;
    S.locked = true;
    stopTimer();
    const q = S.qs[S.lvl];
    const opts = $$("#s-options .opt");
    opts.forEach((b, i) => { b.disabled = true; if (i === k) b.classList.add("picked"); });
    if (k !== null) { sfx("click"); $("#s-text").textContent = "🥁 Javobing qabul qilindi... 🥁"; }
    soloLater(() => {
      $("#s-text").textContent = q.q;
      opts.forEach((b, i) => {
        b.classList.remove("picked");
        if (i === q.correct) b.classList.add("right");
        else if (i === k) b.classList.add("wrong");
      });
      const ok = k === q.correct;
      P.answered++;
      if (ok) P.correct++;
      persist();
      const fact = $("#s-fact");
      fact.className = "fact show";
      fact.innerHTML = esc(q.f);
      if (ok) {
        S.lvl++;
        soloStatus(S.lvl >= 10 ? "cool" : "happy");
        burst(S.lvl === 15 ? "DAHO!!! 🧠👑" : S.lvl >= 10 ? rand(FIRE) : rand(GOOD), S.lvl >= 10 ? "fire" : "");
        sfx("ok");
        renderLadder();
        if (S.lvl === 15) { soloLater(() => finishSolo("win"), 2200); return; }
        const b = document.createElement("button");
        b.className = "btn btn-yellow";
        b.style.marginTop = "10px";
        b.style.width = "100%";
        b.textContent = `Keyingi savol ➡️ (${fmt(LADDER[S.lvl])} ochko uchun)`;
        b.onclick = () => { sfx("click"); nextSolo(); };
        fact.appendChild(b);
      } else {
        soloStatus(k === null ? "sleep" : "sad");
        burst(k === null ? "VAQT TUGADI! 😴" : rand(BAD), "bad");
        sfx("bad");
        shakeScreen();
        soloLater(() => finishSolo("lose"), 3200);
      }
    }, k === null ? 200 : 1300);
  }
  // Yordamlar
  $("#ll-5050").onclick = () => {
    if (!S.active || S.locked || S.used.f) return;
    S.used.f = true;
    $("#ll-5050").classList.add("used");
    const q = S.qs[S.lvl];
    const wrong = QuizEngine.shuffle([0, 1, 2, 3].filter((x) => x !== q.correct)).slice(0, 2);
    $$("#s-options .opt").forEach((b, i) => wrong.includes(i) && b.classList.add("gone"));
    S.removed = wrong;
    sfx("ok");
  };
  $("#ll-aud").onclick = () => {
    if (!S.active || S.locked || S.used.a) return;
    S.used.a = true;
    $("#ll-aud").classList.add("used");
    const q = S.qs[S.lvl];
    const removed = S.removed || [];
    const base = { 1: [60, 85], 2: [42, 65], 3: [28, 48] }[q.d];
    let c = base[0] + Math.random() * (base[1] - base[0]);
    const pct = [0, 0, 0, 0];
    pct[q.correct] = c;
    const others = [0, 1, 2, 3].filter((x) => x !== q.correct && !removed.includes(x));
    let left = 100 - c;
    others.forEach((x, i) => {
      const v = i === others.length - 1 ? left : Math.random() * left;
      pct[x] = v;
      left -= v;
    });
    const a = $("#audience");
    a.className = "audience show";
    a.innerHTML = pct.map((v, i) => `<div class="aud-col"><div class="bar" style="height:0"></div>${Math.round(v)}%<br>${KEYS[i]}</div>`).join("");
    requestAnimationFrame(() => $$("#audience .bar").forEach((b, i) => (b.style.height = Math.max(2, pct[i] * 0.85) + "px")));
    sfx("ok");
  };
  $("#ll-freeze").onclick = () => {
    if (!S.active || S.locked || S.used.z) return;
    S.used.z = true;
    $("#ll-freeze").classList.add("used");
    stopTimer();
    $("#s-timer-num").textContent = "⏸ Vaqt to'xtatildi — bemalol o'yla!";
    $("#s-timer-fill").parentElement.classList.remove("low");
    sfx("ok");
  };
  $("#ll-stop").onclick = () => {
    if (!S.active || S.locked) return;
    if (!confirm(`${fmt(S.lvl ? LADDER[S.lvl - 1] : 0)} ochko bilan to'xtaysanmi?`)) return;
    S.locked = true;
    stopTimer();
    finishSolo("stop");
  };

  function finishSolo(kind) {
    stopTimer();
    S.active = false;
    const lvl = S.lvl;
    let points;
    if (kind === "lose") points = lvl >= 10 ? LADDER[9] : lvl >= 5 ? LADDER[4] : 0;
    else points = lvl ? LADDER[lvl - 1] : 0;
    P.bestSolo = Math.max(P.bestSolo || 0, lvl);
    P.games++;
    const xp = lvl * 80 + (lvl === 15 ? 1000 : 0);
    addXP(xp);
    G.endKind = "solo";

    const titles = [
      [0, "YANA URINIB KO'R 😅", "sad"],
      [3, "YAXSHI BOSHLANISH! 📘", "normal"],
      [6, "BILIMDON! 🎓", "happy"],
      [10, "PROFESSOR! 🧪", "cool"],
      [15, "DAHO!!! 🧠👑", "cool"],
    ];
    let tt = titles[0];
    titles.forEach((t) => { if (lvl >= t[0]) tt = t; });

    const render = (percent) => {
      $("#end-content").innerHTML = `
        <div class="end-title ${lvl >= 3 ? "" : "lose"}">${tt[1]}</div>
        <div class="podium"><div class="pod p1" style="width:170px"><div class="avw">${avatarSVG(P.avatar, tt[2])}</div></div></div>
        <p class="end-sub">🪜 ${lvl}/15 bosqich &nbsp; 💰 ${fmt(points)} aql ochkosi</p>
        <div class="card" style="text-align:center">
          <div style="font-weight:900;font-size:18px">Sen O'zbekistondagi o'yinchilarning</div>
          <div class="room-code" style="font-size:72px;letter-spacing:2px;margin:0">${percent}%</div>
          <div style="font-weight:900;font-size:18px">idan aqlliroqsan! 🧠</div>
        </div>
        <div class="xp-gain">+${xp} XP</div>`;
      G.last = { big: tt[1], line: `${percent}% odamdan aqlliroqman!`, score: `Daho zinapoyasi: ${lvl}/15` };
    };
    const localPct = Math.min(99, Math.max(1, Math.round(100 * (1 - Math.pow(0.82, lvl + 0.5)))));
    render(localPct);
    show("end");
    renderEndButtons();
    if (lvl >= 10) { confetti(140); sfx("win"); } else if (lvl >= 5) { confetti(50); sfx("win"); } else sfx("lose");
    Backend.ready
      .then(() => Backend.soloPercent(lvl))
      .then((pct) => { if (current === "end" && G.endKind === "solo") render(pct); })
      .catch(() => {});
  }

  // =====================================================
  //  KUNLIK SAVOL
  // =====================================================
  function openDaily() {
    show("daily");
    $("#d-text").textContent = "Yuklanmoqda... ⏳";
    $("#d-options").innerHTML = "";
    $("#d-fact").className = "fact";
    $("#daily-stats").innerHTML = "";
    // Kunlik savol Toshkent vaqti (UTC+5) bo'yicha yarim tunda almashadi
    const tash = Date.now() + 5 * 3600e3;
    const left = 864e5 - (tash % 864e5);
    const h = Math.floor(left / 36e5), m = Math.floor((left % 36e5) / 6e4);
    $("#daily-date").textContent = `Hamma bir xil savolga javob beradi! Keyingi savol: ${h} soat ${m} daqiqadan keyin`;
    Backend.ready
      .then(() => Backend.getDaily(P))
      .then((d) => {
        $("#d-cat").textContent = d.cat;
        $("#d-text").textContent = d.q;
        const box = $("#d-options");
        box.innerHTML = "";
        d.options.forEach((o, k) => {
          const b = document.createElement("button");
          b.className = "opt";
          b.innerHTML = `<span class="k">${KEYS[k]}</span><span>${esc(o)}</span>`;
          b.onclick = () => answerDaily(k);
          box.appendChild(b);
        });
        if (d.answered) showDailyResult({ ...d.answered, stats: d.stats, first: false });
        else $("#daily-stats").innerHTML = d.stats.total ? `Bugun ${d.stats.total} kishi javob berdi. Sen-chi? 🤔` : "Bugun birinchi bo'lib javob ber! 🥇";
      })
      .catch(() => { $("#d-text").textContent = "🌐 Kunlik savol uchun internet (onlayn rejim) kerak"; });
  }
  let dailyBusy = false;
  function answerDaily(k) {
    if (dailyBusy) return;
    dailyBusy = true;
    $$("#d-options .opt").forEach((b, i) => { b.disabled = true; if (i === k) b.classList.add("picked"); });
    sfx("click");
    Backend.answerDaily(P, k)
      .then((d) => {
        setTimeout(() => {
          showDailyResult(d);
          if (d.first) {
            if (d.ok) { burst(rand(GOOD)); sfx("ok"); confetti(60); P.flags.daily = true; addXP(50); }
            else { burst(rand(BAD), "bad"); sfx("bad"); addXP(5); }
          }
          dailyBusy = false;
        }, 900);
      })
      .catch(() => { toast("😢 Server bilan aloqa yo'q"); dailyBusy = false; });
  }
  function showDailyResult(d) {
    $$("#d-options .opt").forEach((b, i) => {
      b.disabled = true;
      b.classList.remove("picked");
      if (i === d.correct) b.classList.add("right");
      else if (i === d.choice) b.classList.add("wrong");
    });
    $("#d-fact").textContent = d.fact;
    $("#d-fact").className = "fact show";
    const pct = d.stats.total ? Math.round((d.stats.correct / d.stats.total) * 100) : 0;
    $("#daily-stats").innerHTML = `Bugun ${d.stats.total} kishi javob berdi, faqat
      <span class="big">${pct}%</span> to'g'ri topdi!<br>
      ${d.ok ? "🧠 Sen o'sha aqllilar orasidasan!" : "😅 Bu safar ko'pchilik qatorida adashding. Ertaga yana urin!"}`;
    G.last = { big: d.ok ? "TOPDIM! 🧠" : "ADASHDIM 😅", line: `Kunlik savolni faqat ${pct}% topdi${d.ok ? " — men ham!" : ""}`, score: "📅 Kunlik savol" };
  }

  // =====================================================
  //  REYTING
  // =====================================================
  function openLeaderboard() {
    show("leaderboard");
    $("#lb-list").innerHTML = "<p class='hint'>Yuklanmoqda... ⏳</p>";
    syncProfile();
    Backend.ready
      .then(() => Backend.leaderboard())
      .then((d) => {
        $("#lb-hint").textContent = d.total ? `Jami ${d.total} o'yinchi. Sen nechanchisan? 😏` : "Top-50 eng aqlli o'yinchi. Sen nechanchisan? 😏";
        const myKey = Backend.profileKey(P);
        const medals = ["🥇", "🥈", "🥉"];
        let inTop = false;
        $("#lb-list").innerHTML = d.list
          .map((p, i) => {
            const me = p.id === myKey;
            if (me) inTop = true;
            return `<div class="row-lb ${me ? "me" : ""} ${i === 0 ? "top1" : ""}">
              <span class="pos">${medals[i] || i + 1}</span>
              <span class="mini">${avatarSVG(p.avatar, i === 0 ? "cool" : "normal")}</span>
              <span class="grow">${esc(p.name)}${me ? " (sen)" : ""}<small>${titleOf(p.xp).t} • 🏆 ${p.wins}</small></span>
              <span>${fmt(p.xp)} XP</span></div>`;
          })
          .join("") || "<p class='hint'>Hali hech kim yo'q — birinchi bo'l! 🥇</p>";
        if (!inTop && P.rank) $("#lb-list").innerHTML += `<p class="hint">Sening o'rning: #${P.rank}. Top-50 ga kirish uchun o'yna! 🔥</p>`;
      })
      .catch(() => { $("#lb-list").innerHTML = "<p class='hint'>🌐 Reyting uchun onlayn rejim kerak</p>"; });
  }

  // =====================================================
  //  PROFIL
  // =====================================================
  let profAvatar = null;
  function openProfile() {
    profAvatar = P.avatar;
    $("#prof-name").value = P.name;
    renderPick($("#prof-avatar-pick"), profAvatar, (id) => (profAvatar = id));
    const acc = P.answered ? Math.round((P.correct / P.answered) * 100) : 0;
    const stats = [
      ["🎮", P.games, "O'yinlar"],
      ["🏆", P.wins, "G'alabalar"],
      ["🎯", acc + "%", "Aniqlik"],
      ["🪜", `${P.bestSolo}/15`, "Zinapoya rekordi"],
      ["🔥", P.bestStreak || 0, "Eng uzun olov"],
      ["⭐", fmt(P.xp), "XP"],
    ];
    $("#stats-grid").innerHTML = stats.map(([i, v, l]) => `<div class="stat">${i}<b>${v}</b><small>${l}</small></div>`).join("");
    const t = titleOf(P.xp);
    const base = TITLES[t.i].xp, nxt = t.next ? t.next.xp : base;
    const pct = t.next ? ((P.xp - base) / (nxt - base)) * 100 : 100;
    const got = P.badges.length;
    $("#prof-hero").innerHTML = `
      <div class="ph-avatar">${avatarSVG(P.avatar, "cool")}</div>
      <div class="ph-name">${esc(P.name)}</div>
      <div class="ph-title">${t.t}</div>
      <div class="ph-chips">
        <span>🏆 ${P.rank ? "#" + P.rank + " o'rin" : "Reytingda yo'q"}</span>
        <span>🔥 ${P.streakDays || 0} kun</span>
        <span>🎖️ ${got}/${BADGES.length} nishon</span>
      </div>
      <div class="xp-bar ph-xp"><div style="width:${Math.max(3, pct)}%"></div></div>
      <div class="xp-text">${t.next ? `${fmt(P.xp)} / ${fmt(nxt)} XP → ${t.next.t}` : `${fmt(P.xp)} XP — eng yuqori unvon! 👑`}</div>`;
    $("#badges").innerHTML = BADGES.map((b) => `<div class="badge ${P.badges.includes(b.id) ? "" : "locked"}"><span class="ic">${b.ic}</span>${b.name}<small>${b.desc}</small></div>`).join("");
    show("profile");
  }
  $("#btn-prof-save").onclick = () => {
    const name = $("#prof-name").value.trim();
    if (!name) { toast("✍️ Ism bo'sh bo'lmasin"); return; }
    P.name = name.slice(0, 16);
    P.avatar = profAvatar;
    persist();
    syncProfile();
    toast("✅ Saqlandi!");
    sfx("ok");
    openProfile();
  };

  // =====================================================
  //  NATIJA KARTASI (ulashish uchun rasm)
  // =====================================================
  async function openShareCard() {
    const info = G.last || { big: "MEN AQLLIMAN!", line: "", score: "" };
    $("#modal").classList.remove("hidden");
    const cv = $("#share-canvas");
    const x = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    try { await document.fonts.load("100px Bangers"); } catch (e) {}

    const g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#3d1385"); g.addColorStop(0.55, "#2a0a5e"); g.addColorStop(1, "#0b2a6b");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // nurlar
    x.save(); x.translate(W / 2, 520); x.fillStyle = "rgba(255,255,255,.07)";
    for (let i = 0; i < 36; i++) { x.rotate((Math.PI * 2) / 36); x.beginPath(); x.moveTo(0, 0); x.lineTo(1400, -40); x.lineTo(1400, 40); x.fill(); }
    x.restore();
    // nuqtalar
    const glow = x.createRadialGradient(W / 2, 500, 40, W / 2, 500, 420); glow.addColorStop(0, "rgba(255,79,163,.55)"); glow.addColorStop(1, "rgba(255,79,163,0)"); x.fillStyle = glow; x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(255,255,255,.05)";
    for (let yy = 0; yy < H; yy += 22) for (let xx = (yy / 22) % 2 ? 11 : 0; xx < W; xx += 22) { x.beginPath(); x.arc(xx, yy, 3, 0, 7); x.fill(); }

    const stroke = (text, px, y, fill, sw = 10, font = "Bangers") => {
      x.font = `${px}px ${font}, Impact, sans-serif`;
      x.textAlign = "center";
      x.lineJoin = "round";
      x.lineWidth = sw; x.strokeStyle = "#1b1b2f";
      x.fillStyle = "#1b1b2f"; x.fillText(text, W / 2 + 8, y + 8);
      x.strokeText(text, W / 2, y);
      x.fillStyle = fill; x.fillText(text, W / 2, y);
    };
    stroke("MEN AQLLIMAN! 🧠", 120, 150, "#ffffff");

    // avatar
    const svg = avatarSVG(P.avatar, "cool").replace("<svg ", '<svg width="480" height="560" ');
    await new Promise((res) => {
      const img = new Image();
      img.onload = () => { x.drawImage(img, W / 2 - 240, 220, 480, 560); res(); };
      img.onerror = res;
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });

    // ism va unvon
    x.fillStyle = "rgba(255,255,255,.14)"; x.strokeStyle = "rgba(255,255,255,.35)"; x.lineWidth = 3;
    roundRect(x, 190, 790, 700, 120, 30); x.fill(); x.stroke();
    x.fillStyle = "#ffffff"; x.textAlign = "center";
    x.font = "900 54px Nunito, sans-serif"; x.fillText(P.name, W / 2, 848);
    x.fillStyle = "#ffcf3a"; x.font = "900 38px Nunito, sans-serif"; x.fillText(titleOf(P.xp).t, W / 2, 895);

    stroke(info.big, fitFont(x, info.big, 130, 980), 1030, "#ffd23f", 12);
    x.fillStyle = "#ffffff"; x.textAlign = "center";
    x.font = "900 44px Nunito, sans-serif"; x.fillText(info.line, W / 2, 1100);
    x.font = "900 38px Nunito, sans-serif"; x.fillText(info.score, W / 2, 1152);

    const pg = x.createLinearGradient(0, 1195, 0, 1315); pg.addColorStop(0, "#ff6fb5"); pg.addColorStop(1, "#c2186f"); x.fillStyle = pg; roundRect(x, 90, 1195, 900, 120, 30); x.fill();
    x.fillStyle = "#fff3b0"; x.font = "64px Bangers, Impact, sans-serif"; x.fillText("MENI YENGA OLASANMI? 😏", W / 2, 1265);
    x.fillStyle = "#fff"; x.font = "800 30px Nunito, sans-serif"; x.fillText(siteLink().replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, 1302);
  }
  function fitFont(x, text, max, width) {
    let px = max;
    x.font = `${px}px Bangers, Impact, sans-serif`;
    while (x.measureText(text).width > width && px > 40) { px -= 4; x.font = `${px}px Bangers, Impact, sans-serif`; }
    return px;
  }
  function roundRect(x, X, Y, w, h, r) {
    x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
    x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
  }
  $("#btn-modal-close").onclick = () => $("#modal").classList.add("hidden");
  $("#modal").onclick = (e) => { if (e.target.id === "modal") $("#modal").classList.add("hidden"); };
  $("#btn-download").onclick = () => {
    const a = document.createElement("a");
    a.href = $("#share-canvas").toDataURL("image/png");
    a.download = "men-aqlliman.png";
    a.click();
  };
  $("#btn-share-img").onclick = () => {
    $("#share-canvas").toBlob((blob) => {
      const file = new File([blob], "men-aqlliman.png", { type: "image/png" });
      const text = `🧠 Men Aqlliman! Meni yenga olasanmi? 😏 ${siteLink()}`;
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], text }).catch(() => {});
      else { $("#btn-download").click(); toast("⬇️ Rasm yuklandi — endi uni Telegram/Instagram'ga joyla!"); }
    });
  };

  // =====================================================
  //  ISHGA TUSHIRISH
  // =====================================================
  function autoJoin() {
    const code = pendingRoom || window.Telegram?.WebApp?.initDataUnsafe?.start_param;
    pendingRoom = null;
    if (code && /^[A-Z0-9]{6}$/i.test(code)) enterOnline("join", { code: code.toUpperCase() });
  }
  window.addEventListener("load", () => {
    try { window.Telegram?.WebApp?.ready(); window.Telegram?.WebApp?.expand(); } catch (e) {}
  });
  if (!P) showStart();
  else {
    touchDay();
    persist();
    goMenu();
    syncProfile();
    autoJoin();
  }
})();
