// =====================================================
//  BACKEND — o'yin qayerda ishlashidan qat'i nazar bitta interfeys
//   • "firebase": GitHub Pages + Firebase (internetda, 24/7, tekin)
//   • "server":   o'z kompyuteringizda node server.js bilan
//   • "offline":  faqat bot, zinapoya va profil (internetsiz)
// =====================================================
(function () {
  const FB_VERSION = "10.14.1";
  const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const STICKER_OK = ["laugh", "smug", "fire", "shock", "crown", "strong", "boom", "cry"];
  const ROOM_TTL = 3 * 3600e3; // 3 soatdan eski xonalar tozalanadi
  const newCode = () => Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
  const sid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => (b % 36).toString(36)).join("");

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = res;
      s.onerror = () => rej(new Error("Yuklab bo'lmadi: " + src));
      document.head.appendChild(s);
    });
  }
  const withTimeout = (p, ms, msg) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms))]);
  const netNotice = (text) => window.dispatchEvent(new CustomEvent("ma-net", { detail: text }));

  const Backend = { mode: "offline", canOnline: false, uid: null };
  let db = null, socket = null;

  // ---------------- Ishga tushirish ----------------
  Backend.ready = (async () => {
    const cfg = window.FIREBASE_CONFIG;
    if (cfg && cfg.apiKey && cfg.databaseURL) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const base = `https://www.gstatic.com/firebasejs/${FB_VERSION}/`;
          if (!window.firebase) await loadScript(base + "firebase-app-compat.js");
          if (!firebase.auth) await loadScript(base + "firebase-auth-compat.js");
          if (!firebase.database) await loadScript(base + "firebase-database-compat.js");
          if (!firebase.apps.length) firebase.initializeApp(cfg);
          const cred = await withTimeout(firebase.auth().signInAnonymously(), 15000, "Kirish vaqti tugadi");
          Backend.uid = cred.user.uid;
          db = firebase.database();
          Backend.mode = "firebase";
          Backend.canOnline = true;
          idle(); // menyuda turganda baza aloqasini band qilmaymiz
          return;
        } catch (e) {
          console.error("Firebase ulanmadi:", e);
        }
      }
    }
    // Lokal server bormi? (faqat o'z kompyuterida yoki lokal tarmoqda tekshiriladi)
    const local = /^(localhost|127\.|10\.|192\.168\.|\[::1\])/.test(location.hostname);
    if (local) try {
      const r = await fetch("api/leaderboard", { cache: "no-store" });
      if (r.ok) {
        await loadScript("socket.io/socket.io.js");
        Backend.mode = "server";
        Backend.canOnline = true;
        return;
      }
    } catch (e) {}
    Backend.mode = "offline";
  })();

  // ---------------- Aloqani tejash ----------------
  // Bepul tarifda bir vaqtdagi ulanishlar soni cheklangan. Shuning uchun baza bilan
  // jonli aloqa faqat kerak paytda ochiladi: xonada o'ynaganda yoki so'rov ketayotganda.
  let busy = 0, inRoom = 0, idleT = null;
  function hold() { busy++; clearTimeout(idleT); db.goOnline(); }
  function release() { busy = Math.max(0, busy - 1); idle(); }
  function idle() {
    clearTimeout(idleT);
    if (busy || inRoom) return;
    idleT = setTimeout(() => { if (!busy && !inRoom && db) db.goOffline(); }, 20000);
  }
  async function use(fn) {
    hold();
    try { return await withTimeout(fn(), 20000, "Internet sekin, qayta urinib ko'ring"); } finally { release(); }
  }

  // Reytingda "men" qaysi kalit bilan saqlanaman
  Backend.profileKey = (P) => (Backend.mode === "firebase" ? Backend.uid : P.id);

  const post = (url, body) =>
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());

  // ---------------- Profil va reyting ----------------
  const RANK_SCAN = 300; // o'rinni hisoblashda ko'pi bilan shuncha yozuv o'qiladi
  Backend.saveProfile = async (P) => {
    if (Backend.mode === "server") return post("api/profile", { id: P.id, name: P.name, avatar: P.avatar, xp: P.xp, wins: P.wins });
    if (Backend.mode !== "firebase") return {};
    return use(async () => {
      await db.ref("players/" + Backend.uid).set({
        name: String(P.name).slice(0, 16), avatar: P.avatar, xp: P.xp, wins: P.wins || 0, at: firebase.database.ServerValue.TIMESTAMP,
      });
      const above = await db.ref("players").orderByChild("xp").startAt(P.xp + 0.5).limitToFirst(RANK_SCAN).once("value");
      const n = above.numChildren();
      return n >= RANK_SCAN ? {} : { rank: n + 1 };
    });
  };

  Backend.leaderboard = async () => {
    if (Backend.mode === "server") return fetch("api/leaderboard").then((r) => r.json());
    if (Backend.mode !== "firebase") throw new Error("offline");
    return use(async () => {
      const snap = await db.ref("players").orderByChild("xp").limitToLast(50).once("value");
      const list = [];
      snap.forEach((c) => { list.push({ id: c.key, ...c.val() }); });
      list.sort((a, b) => b.xp - a.xp);
      return { list, total: null };
    });
  };

  // ---------------- Solo: "X% dan aqlliroqsan" ----------------
  Backend.soloPercent = async (level) => {
    if (Backend.mode === "server") return (await post("api/solo", { level })).percent;
    if (Backend.mode !== "firebase") throw new Error("offline");
    return use(async () => {
      const snap = await db.ref("solo/hist").once("value");
      const v = snap.val() || {};
      const hist = QuizEngine.SOLO_SEED.map((x, i) => x + (Number(v[i]) || 0));
      const percent = QuizEngine.soloPercent(hist, level);
      await db.ref("solo/hist/" + level).transaction((c) => (Number(c) || 0) + 1);
      return percent;
    });
  };

  // ---------------- Kunlik savol ----------------
  Backend.getDaily = async (P) => {
    if (Backend.mode === "server") return fetch("api/daily?id=" + encodeURIComponent(P.id)).then((r) => r.json());
    if (Backend.mode !== "firebase") throw new Error("offline");
    const date = QuizEngine.tashkentDate();
    const q = QuizEngine.dailyQuestion(QUESTIONS, date);
    const [st, mine] = await use(() => Promise.all([
      db.ref(`daily/${date}/stats`).once("value"),
      db.ref(`daily/${date}/answers/${Backend.uid}`).once("value"),
    ]));
    const stats = { total: 0, correct: 0, ...(st.val() || {}) };
    const m = mine.val();
    return { date, q: q.q, cat: q.cat, options: q.options, stats, answered: m ? { choice: m.choice, ok: m.ok, correct: q.correct, fact: q.f } : null };
  };

  Backend.answerDaily = async (P, choice) => {
    if (Backend.mode === "server") return post("api/daily", { id: P.id, choice });
    if (Backend.mode !== "firebase") throw new Error("offline");
    const date = QuizEngine.tashkentDate();
    const q = QuizEngine.dailyQuestion(QUESTIONS, date);
    return use(async () => {
      const ref = db.ref(`daily/${date}/answers/${Backend.uid}`);
      const prev = (await ref.once("value")).val();
      const ok = choice === q.correct;
      let first = false, stats;
      if (!prev) {
        await ref.set({ choice, ok });
        const r = await db.ref(`daily/${date}/stats`).transaction((s) => {
          s = s || { total: 0, correct: 0 };
          return { total: (s.total || 0) + 1, correct: (s.correct || 0) + (ok ? 1 : 0) };
        });
        stats = r.snapshot.val();
        first = true;
      } else {
        stats = (await db.ref(`daily/${date}/stats`).once("value")).val();
      }
      const mine = prev || { choice, ok };
      return { choice: mine.choice, ok: mine.ok, correct: q.correct, fact: q.f, stats: { total: 0, correct: 0, ...(stats || {}) }, first };
    });
  };

  // =====================================================
  //  ONLAYN XONALAR
  //  openRoom(action "create"|"join", {mode}|{code}, me {name, avatar}, onFail(text))
  //  → net: { myId, code, on(ev, fn), go(), emit(ev, data), close() }
  //  Avval on() bilan tinglovchilar ulanadi, keyin go() chaqiriladi.
  // =====================================================
  Backend.openRoom = async (action, payload, me, onFail) => {
    await Backend.ready;
    if (Backend.mode === "server") return socketRoom(action, payload, me, onFail);
    if (Backend.mode === "firebase") return fbRoom(action, payload, me, onFail);
    throw new Error("Onlayn rejim sozlanmagan");
  };

  // ---------- Lokal server (Socket.io) ----------
  function socketRoom(action, payload, me, onFail) {
    socket = socket || io();
    const s = socket, L = {};
    const onDisc = () => onFail("📡 Aloqa uzildi...");
    const net = {
      get myId() { return s.id; },
      code: null,
      on(e, f) { L[e] = f; s.on(e, f); },
      emit(e, d) { s.emit(e, d); },
      go() {
        s.on("disconnect", onDisc);
        s.emit(action, { ...payload, ...me }, (res) => {
          if (!res || !res.ok) onFail("❌ " + ((res && res.error) || "Xatolik"));
          else net.code = res.code;
        });
      },
      close() {
        for (const e in L) s.off(e, L[e]);
        s.off("disconnect", onDisc);
        s.emit("leave");
      },
    };
    return net;
  }

  // =====================================================
  //  FIREBASE XONASI — "xo'jayin"siz
  //  Xonaning butun holati bazada turadi: o'yinchilar, savollar, javoblar, ochkolar.
  //  Har bir o'yinchi o'yinni oldinga sura oladi (tranzaksiya bilan, faqat bittasi yutadi).
  //  Shuning uchun kimdir ilovadan chiqib Telegramga o'tsa yoki interneti uzilib qolsa ham
  //  xona yopilmaydi, o'yin to'xtamaydi, qaytib kelganda o'yinchi davom etadi.
  //
  //  rooms/{CODE} = {
  //    at, meta: {mode, host},
  //    players: {pid: {name, avatar, j, on}},
  //    qs: {n, list: [savollar]},
  //    game: {st: lobby|starting|question|reveal|end, n, i, t, ps: [pid], a: {pid: {c, d}}, sc: {pid: {s,k,b,cc}}, r: [natijalar]},
  //    emo: {pushId: {id, e}}
  //  }
  // =====================================================
  const { QTIME, REVEAL_MS, START_MS, COUNTS } = QuizEngine;
  const roomKey = (code) => "ma_room_" + code;

  async function fbRoom(action, payload, me, onFail) {
    inRoom++;
    hold();
    let released = false;
    const releaseRoom = () => { if (!released) { released = true; inRoom--; release(); } };
    try {
      return await withTimeout(fbRoomInner(action, payload, me, onFail, releaseRoom), 20000, "Internet sekin, qayta urinib ko'ring");
    } catch (e) {
      releaseRoom();
      throw e;
    }
  }

  async function fbRoomInner(action, payload, me, onFail, releaseRoom) {
    const name = String(me.name || "O'yinchi").slice(0, 16);
    let code, myId, ref, rejoin = false;

    if (action === "create") {
      myId = sid();
      const mode = payload.mode === "group" ? "group" : "duel";
      for (let i = 0; i < 8 && !code; i++) {
        const c = newCode();
        const r = await db.ref("rooms/" + c).transaction((cur) => (cur ? undefined : {
          at: firebase.database.ServerValue.TIMESTAMP,
          meta: { mode, host: myId },
          players: { [myId]: { name, avatar: me.avatar, j: firebase.database.ServerValue.TIMESTAMP, on: true } },
          game: { st: "lobby", n: 0 },
        }), undefined, false);
        if (r.committed) code = c;
      }
      if (!code) throw new Error("Xona yaratib bo'lmadi, qayta urinib ko'ring");
      ref = db.ref("rooms/" + code);
      cleanupOldRooms();
    } else {
      code = String(payload.code || "").toUpperCase();
      ref = db.ref("rooms/" + code);
      const snap = await ref.once("value");
      const v = snap.val();
      if (!v || !v.meta) throw new Error("Xona topilmadi. Kodni tekshiring.");
      // Sahifa yangilangan bo'lsa — o'sha o'yinchi sifatida qaytamiz
      const saved = sessionStorage.getItem(roomKey(code));
      if (saved && v.players && v.players[saved]) { myId = saved; rejoin = true; }
      else {
        myId = sid();
        const st = v.game && v.game.st;
        if (st === "starting" || st === "question" || st === "reveal") throw new Error("O'yin allaqachon boshlangan");
        const max = v.meta.mode === "group" ? 8 : 2;
        let full = false;
        const r = await ref.child("players").transaction((ps) => {
          ps = ps || {};
          if (Object.keys(ps).length >= max) { full = true; return; }
          full = false;
          ps[myId] = { name, avatar: me.avatar, j: firebase.database.ServerValue.TIMESTAMP, on: true };
          return ps;
        }, undefined, false);
        if (!r.committed) throw new Error(full ? "Xona to'la" : "Xonaga kirib bo'lmadi");
      }
    }
    sessionStorage.setItem(roomKey(code), myId);

    // ---------- Holat ----------
    const L = {};
    let closed = false, offset = 0, room = null, prev = null, shownAt = 0, lateBy = 0, starting = false, moving = false;
    const now = () => Date.now() + offset;
    const fire = (ev, data) => !closed && L[ev] && L[ev](data);
    const meRef = ref.child("players/" + myId);
    const gameRef = ref.child("game");

    const playersOf = (v) => Object.entries((v && v.players) || {})
      .map(([id, p]) => ({ id, ...p }))
      .sort((a, b) => (a.j || 0) - (b.j || 0) || (a.id < b.id ? -1 : 1));
    const hostOf = (v) => {
      const ps = playersOf(v);
      return v.meta && v.players && v.players[v.meta.host] ? v.meta.host : (ps[0] || {}).id || null;
    };
    const pub = (v, p) => {
      const sc = (v.game && v.game.sc && v.game.sc[p.id]) || {};
      return { id: p.id, name: p.name, avatar: p.avatar, score: sc.s || 0, streak: sc.k || 0, isBot: false };
    };
    const lobbyState = (v) => ({
      code, mode: v.meta.mode, max: v.meta.mode === "group" ? 8 : 2, hostId: hostOf(v),
      state: (v.game && v.game.st) || "lobby", players: playersOf(v).map((p) => pub(v, p)),
    });
    const qsOf = (v, g) => (v && v.qs && g && v.qs.n === g.n ? v.qs.list : null);
    const present = (v, g) => (g.ps || []).filter((id) => v.players && v.players[id]);

    // ---------- O'yinni oldinga surish (har bir o'yinchi qila oladi) ----------
    function dueStep(v, g, t) {
      if (!g || !v) return false;
      const live = present(v, g);
      if ((g.st === "starting" || g.st === "question" || g.st === "reveal") && live.length < 2) return true;
      if (g.st === "starting") return t >= g.t + START_MS;
      if (g.st === "reveal") return t >= g.t + REVEAL_MS;
      if (g.st === "question") {
        if (t >= g.t + QTIME * 1000 + 400) return true;
        const online = live.filter((id) => v.players[id].on !== false);
        return online.length > 0 && online.every((id) => g.a && g.a[id]);
      }
      return false;
    }

    function step(v, g, qs, t) {
      const live = present(v, g);
      if (live.length < 2) return { ...g, st: "end", t, a: null };
      if (g.st === "starting") return { ...g, st: "question", i: 0, t, a: null };
      if (g.st === "reveal") {
        if (g.i + 1 >= qs.length) return { ...g, st: "end", t, a: null };
        return { ...g, st: "question", i: g.i + 1, t, a: null };
      }
      // question → reveal: ochkolarni hisoblaymiz
      const q = qs[g.i];
      const sc = { ...(g.sc || {}) };
      const results = live.map((id) => {
        const a = g.a && g.a[id];
        const cur = { s: 0, k: 0, b: 0, cc: 0, ...(sc[id] || {}) };
        const correct = !!a && a.c === q.correct;
        let gained = 0;
        if (correct) {
          gained = 100 + Math.round(100 * Math.max(0, 1 - a.d / QTIME));
          cur.k++;
          cur.cc++;
          if (cur.k >= 3) gained += 50; // olov bonusi
        } else cur.k = 0;
        cur.b = Math.max(cur.b, cur.k);
        cur.s += gained;
        sc[id] = cur;
        return { id, choice: a ? a.c : null, t: a ? a.d : null, correct, gained, score: cur.s, streak: cur.k };
      });
      return { ...g, st: "reveal", t, sc, r: results };
    }

    async function tick() {
      if (closed || moving || !room) return;
      const g = room.game;
      if (!dueStep(room, g, now())) return;
      const qs = qsOf(room, g);
      if (!qs && g.st !== "starting") return;
      moving = true;
      try {
        await gameRef.transaction((cur) => {
          if (!cur) return;
          if (cur.n !== g.n || cur.st !== g.st || cur.i !== g.i) return; // boshqasi allaqachon surdi
          const t = now();
          if (!dueStep({ ...room, game: cur }, cur, t)) return;
          return step(room, cur, qsOf(room, cur) || [], t);
        }, undefined, false);
      } catch (e) {} finally { moving = false; }
    }

    // ---------- Bazadagi o'zgarishlarni o'yin hodisalariga aylantirish ----------
    function onRoom(snap) {
      if (closed) return;
      const v = snap.val();
      if (!v || !v.meta) { closed = true; cleanup(); onFail("🚪 Xona yopildi"); return; }
      if (!v.players || !v.players[myId]) {
        if (prev) { closed = true; cleanup(); onFail("🚪 Siz xonadan chiqarildingiz"); return; }
      }
      room = v;
      const g = v.game || { st: "lobby", n: 0 };
      const pg = (prev && prev.game) || { st: "lobby", n: 0 };
      const qs = qsOf(v, g);

      // O'yinchilar kelib-ketishi
      const before = prev ? Object.keys(prev.players || {}) : [];
      const nowIds = Object.keys(v.players || {});
      let lobbyChanged = !prev || before.length !== nowIds.length || before.some((id) => !v.players[id]) ||
        hostOf(prev) !== hostOf(v);
      before.filter((id) => !v.players || !v.players[id]).forEach((id) => fire("left", { id }));

      const inPlay = (st) => st === "starting" || st === "question" || st === "reveal";
      const newRound = g.n !== pg.n;

      if (g.st === "starting" && (newRound || pg.st !== "starting")) {
        fire("starting", { players: present(v, g).map((id) => pub(v, { id, ...v.players[id] })), total: (qs || []).length || COUNTS[v.meta.mode], mode: v.meta.mode });
      }
      if (g.st === "question" && qs && (newRound || pg.st !== "question" || pg.i !== g.i)) {
        const q = qs[g.i];
        const elapsed = Math.max(0, (now() - g.t) / 1000);
        shownAt = Date.now();
        lateBy = elapsed > 1.5 ? elapsed : 0;
        fire("question", { i: g.i, total: qs.length, q: q.q, cat: q.cat, d: q.d, options: q.options, time: Math.max(1, Math.round(QTIME - elapsed)) });
      }
      if (g.st === "question" && g.a) {
        const had = pg.st === "question" && pg.i === g.i && pg.n === g.n ? pg.a || {} : {};
        Object.keys(g.a).forEach((id) => { if (!had[id]) fire("answered", { id }); });
      }
      if (g.st === "reveal" && qs && (newRound || pg.st !== "reveal" || pg.i !== g.i)) {
        const q = qs[g.i];
        fire("reveal", { i: g.i, correct: q.correct, fact: q.f, results: g.r || [] });
      }
      if (g.st === "end" && (newRound || pg.st !== "end")) {
        const ranking = present(v, g)
          .map((id) => {
            const p = v.players[id], s = (g.sc && g.sc[id]) || {};
            return { id, name: p.name, avatar: p.avatar, score: s.s || 0, streak: s.k || 0, isBot: false, correctCount: s.cc || 0, best: s.b || 0 };
          })
          .sort((a, b) => b.score - a.score);
        fire("end", { ranking, mode: v.meta.mode, total: (qs || []).length, hostId: hostOf(v) });
        starting = false;
        lobbyChanged = true;
      }
      if (lobbyChanged && !inPlay(g.st)) fire("lobby", lobbyState(v));
      if (g.st === "lobby" || g.st === "end") starting = false;
      prev = v;
      tick();
    }

    // ---------- Stikerlar ----------
    const emoRef = ref.child("emo");
    const emoQuery = emoRef.orderByKey().startAt(emoRef.push().key);
    const onEmo = (snap) => {
      const v = snap.val() || {};
      if (STICKER_OK.includes(v.e)) fire("emoji", { id: v.id, e: v.e });
    };

    // ---------- Aloqa holati ----------
    let wasConnected = true;
    const onConn = (snap) => {
      if (closed) return;
      if (snap.val() === true) {
        meRef.child("on").onDisconnect().set(false);
        if (room && room.players && room.players[myId]) meRef.child("on").set(true);
        if (!wasConnected) netNotice("✅ Aloqa tiklandi");
        wasConnected = true;
      } else if (wasConnected && room) {
        wasConnected = false;
        netNotice("📡 Internet uzildi, qayta ulanmoqda...");
      }
    };
    const onOffset = (snap) => { offset = snap.val() || 0; };
    const onVisible = () => { if (document.visibilityState === "visible") { db.goOnline(); tick(); } };
    let tickT = null;

    function cleanup() {
      clearInterval(tickT);
      ref.off("value", onRoom);
      emoQuery.off("child_added", onEmo);
      db.ref(".info/connected").off("value", onConn);
      db.ref(".info/serverTimeOffset").off("value", onOffset);
      document.removeEventListener("visibilitychange", onVisible);
      releaseRoom();
    }

    return {
      myId, code,
      on(e, f) { L[e] = f; },
      async go() {
        db.ref(".info/serverTimeOffset").on("value", onOffset);
        db.ref(".info/connected").on("value", onConn);
        if (rejoin) meRef.child("on").set(true);
        ref.on("value", onRoom, () => { if (!closed) { closed = true; cleanup(); onFail("❌ Xonaga ulanib bo'lmadi"); } });
        emoQuery.on("child_added", onEmo);
        document.addEventListener("visibilitychange", onVisible);
        tickT = setInterval(tick, 400);
      },
      emit(e, d) {
        if (closed || !room) return;
        const g = room.game || { st: "lobby", n: 0 };
        if (e === "start") {
          if (starting || hostOf(room) !== myId || g.st === "starting" || g.st === "question" || g.st === "reveal") return;
          const live = playersOf(room).map((p) => p.id);
          if (live.length < 2) return;
          starting = true;
          const n = (g.n || 0) + 1;
          const list = QuizEngine.pickQuestions(QUESTIONS, COUNTS[room.meta.mode]);
          ref.child("qs").transaction((cur) => (cur && cur.n >= n ? undefined : { n, list }), undefined, false)
            .then(() => gameRef.transaction((cur) => {
              cur = cur || { st: "lobby", n: 0 };
              if ((cur.n || 0) !== n - 1 || cur.st === "starting" || cur.st === "question" || cur.st === "reveal") return;
              const sc = {};
              live.forEach((id) => { sc[id] = { s: 0, k: 0, b: 0, cc: 0 }; });
              return { st: "starting", n, i: -1, t: now(), ps: live, sc, a: null, r: null };
            }, undefined, false))
            .catch(() => { starting = false; netNotice("❌ Boshlab bo'lmadi, qayta urinib ko'ring"); });
        } else if (e === "answer") {
          if (g.st !== "question" || g.i !== d.i || typeof d.choice !== "number") return;
          const secs = Math.min(QTIME, (Date.now() - shownAt) / 1000 + lateBy);
          gameRef.transaction((cur) => {
            if (!cur || cur.st !== "question" || cur.i !== d.i || cur.n !== g.n) return;
            if (cur.a && cur.a[myId]) return;
            if (!(cur.ps || []).includes(myId)) return;
            cur.a = { ...(cur.a || {}), [myId]: { c: d.choice, d: Math.round(secs * 100) / 100 } };
            return cur;
          }, undefined, false).then(() => tick()).catch(() => {});
        } else if (e === "emoji" && STICKER_OK.includes(d)) {
          const r = emoRef.push({ id: myId, e: d });
          setTimeout(() => r.remove(), 5000);
        }
      },
      close() {
        if (closed) return;
        closed = true;
        cleanup();
        sessionStorage.removeItem(roomKey(code));
        meRef.child("on").onDisconnect().cancel();
        hold();
        meRef.remove()
          .then(() => ref.child("players").once("value"))
          .then((s) => { if (!s.exists()) return ref.remove(); })
          .catch(() => {})
          .finally(release);
      },
    };
  }

  // Eski, tashlab ketilgan xonalarni tozalash (bazani toza saqlash uchun)
  function cleanupOldRooms() {
    db.ref("rooms").orderByChild("at").endAt(Date.now() - ROOM_TTL).limitToFirst(20).once("value")
      .then((s) => s.forEach((c) => { c.ref.remove(); }))
      .catch(() => {});
  }

  window.Backend = Backend;
})();
