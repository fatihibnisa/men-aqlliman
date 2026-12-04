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

  const Backend = { mode: "offline", canOnline: false, uid: null };
  let db = null, socket = null;

  // ---------------- Ishga tushirish ----------------
  Backend.ready = (async () => {
    const cfg = window.FIREBASE_CONFIG;
    if (cfg && cfg.apiKey && cfg.databaseURL) {
      try {
        const base = `https://www.gstatic.com/firebasejs/${FB_VERSION}/`;
        await loadScript(base + "firebase-app-compat.js");
        await Promise.all([loadScript(base + "firebase-auth-compat.js"), loadScript(base + "firebase-database-compat.js")]);
        firebase.initializeApp(cfg);
        const cred = await firebase.auth().signInAnonymously();
        Backend.uid = cred.user.uid;
        db = firebase.database();
        Backend.mode = "firebase";
        Backend.canOnline = true;
        return;
      } catch (e) {
        console.error("Firebase ulanmadi:", e);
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

  // Reytingda "men" qaysi kalit bilan saqlanaman
  Backend.profileKey = (P) => (Backend.mode === "firebase" ? Backend.uid : P.id);

  const post = (url, body) =>
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());

  // ---------------- Profil va reyting ----------------
  Backend.saveProfile = async (P) => {
    if (Backend.mode === "server") return post("api/profile", { id: P.id, name: P.name, avatar: P.avatar, xp: P.xp, wins: P.wins });
    if (Backend.mode !== "firebase") return {};
    await db.ref("players/" + Backend.uid).set({
      name: P.name, avatar: P.avatar, xp: P.xp, wins: P.wins || 0, at: firebase.database.ServerValue.TIMESTAMP,
    });
    const above = await db.ref("players").orderByChild("xp").startAt(P.xp + 0.5).once("value");
    return { rank: above.numChildren() + 1 };
  };

  Backend.leaderboard = async () => {
    if (Backend.mode === "server") return fetch("api/leaderboard").then((r) => r.json());
    if (Backend.mode !== "firebase") throw new Error("offline");
    const snap = await db.ref("players").orderByChild("xp").limitToLast(50).once("value");
    const list = [];
    snap.forEach((c) => { list.push({ id: c.key, ...c.val() }); });
    list.sort((a, b) => b.xp - a.xp);
    return { list, total: null };
  };

  // ---------------- Solo: "X% dan aqlliroqsan" ----------------
  Backend.soloPercent = async (level) => {
    if (Backend.mode === "server") return (await post("api/solo", { level })).percent;
    if (Backend.mode !== "firebase") throw new Error("offline");
    const snap = await db.ref("solo/hist").once("value");
    const v = snap.val() || {};
    const hist = QuizEngine.SOLO_SEED.map((x, i) => x + (Number(v[i]) || 0));
    const percent = QuizEngine.soloPercent(hist, level);
    db.ref("solo/hist/" + level).transaction((c) => (Number(c) || 0) + 1);
    return percent;
  };

  // ---------------- Kunlik savol ----------------
  Backend.getDaily = async (P) => {
    if (Backend.mode === "server") return fetch("api/daily?id=" + encodeURIComponent(P.id)).then((r) => r.json());
    if (Backend.mode !== "firebase") throw new Error("offline");
    const date = QuizEngine.tashkentDate();
    const q = QuizEngine.dailyQuestion(QUESTIONS, date);
    const [st, mine] = await Promise.all([
      db.ref(`daily/${date}/stats`).once("value"),
      db.ref(`daily/${date}/answers/${Backend.uid}`).once("value"),
    ]);
    const stats = { total: 0, correct: 0, ...(st.val() || {}) };
    const m = mine.val();
    return { date, q: q.q, cat: q.cat, options: q.options, stats, answered: m ? { choice: m.choice, ok: m.ok, correct: q.correct, fact: q.f } : null };
  };

  Backend.answerDaily = async (P, choice) => {
    if (Backend.mode === "server") return post("api/daily", { id: P.id, choice });
    if (Backend.mode !== "firebase") throw new Error("offline");
    const date = QuizEngine.tashkentDate();
    const q = QuizEngine.dailyQuestion(QUESTIONS, date);
    const ref = db.ref(`daily/${date}/answers/${Backend.uid}`);
    const prev = (await ref.once("value")).val();
    const ok = choice === q.correct;
    let first = false;
    if (!prev) {
      await ref.set({ choice, ok });
      await db.ref(`daily/${date}/stats`).transaction((s) => {
        s = s || { total: 0, correct: 0 };
        return { total: (s.total || 0) + 1, correct: (s.correct || 0) + (ok ? 1 : 0) };
      });
      first = true;
    }
    const stats = { total: 0, correct: 0, ...((await db.ref(`daily/${date}/stats`).once("value")).val() || {}) };
    const mine = prev || { choice, ok };
    return { choice: mine.choice, ok: mine.ok, correct: q.correct, fact: q.f, stats, first };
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
    if (Backend.mode === "firebase") return action === "create" ? fbHost(payload.mode, me, onFail) : fbGuest(payload.code, me, onFail);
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

  // ---------- Firebase: xona egasi (o'yin mantiqi shu brauzerda ishlaydi) ----------
  async function fbHost(mode, me, onFail) {
    let code = null, ref = null;
    for (let i = 0; i < 6 && !code; i++) {
      const c = newCode();
      const r = await db.ref(`rooms/${c}/meta`).transaction((cur) => (cur ? undefined : { mode, at: firebase.database.ServerValue.TIMESTAMP }));
      if (r.committed) { code = c; ref = db.ref("rooms/" + c); }
    }
    if (!code) throw new Error("Xona yaratib bo'lmadi, qayta urinib ko'ring");
    ref.onDisconnect().remove();

    const myId = sid();
    const L = {};
    let closed = false;
    const evRef = ref.child("events"), actRef = ref.child("actions"), presRef = ref.child("presence");
    const fire = (ev, data) => setTimeout(() => !closed && L[ev] && L[ev](data), 0);
    const room = new QuizEngine.Room(code, mode, QUESTIONS, (ev, data) => {
      fire(ev, data);
      evRef.push({ ev, d: JSON.stringify(data) });
    });

    const onAction = (snap) => {
      const a = snap.val() || {};
      snap.ref.remove();
      if (closed || !a.from) return;
      if (a.type === "join") {
        const err = room.addPlayer({ id: a.from, name: String(a.name || "O'yinchi").slice(0, 16), avatar: a.avatar });
        if (err) evRef.push({ ev: "joinError", d: JSON.stringify({ to: a.from, error: err }) });
      } else if (a.type === "answer") room.answer(a.from, a.i, a.choice);
      else if (a.type === "emoji" && STICKER_OK.includes(a.e)) room.broadcast("emoji", { id: a.from, e: a.e });
      else if (a.type === "leave") room.removePlayer(a.from);
    };
    const onGone = (snap) => room.removePlayer(snap.key);

    return {
      myId, code,
      on(e, f) { L[e] = f; },
      go() {
        actRef.on("child_added", onAction);
        presRef.on("child_removed", onGone);
        room.addPlayer({ id: myId, name: me.name, avatar: me.avatar });
      },
      emit(e, d) {
        if (e === "start") room.start(myId);
        else if (e === "answer") room.answer(myId, d.i, d.choice);
        else if (e === "emoji" && STICKER_OK.includes(d)) room.broadcast("emoji", { id: myId, e: d });
      },
      close() {
        if (closed) return;
        closed = true;
        actRef.off("child_added", onAction);
        presRef.off("child_removed", onGone);
        room.destroy();
        ref.onDisconnect().cancel();
        ref.remove();
      },
    };
  }

  // ---------- Firebase: mehmon (do'st kodi orqali kiradi) ----------
  async function fbGuest(code, me, onFail) {
    const ref = db.ref("rooms/" + code);
    const meta = await ref.child("meta").once("value");
    if (!meta.exists()) throw new Error("Xona topilmadi. Kodni tekshiring.");

    const myId = sid();
    const L = {};
    let closed = false;
    const evRef = ref.child("events");
    const presRef = ref.child("presence/" + myId);
    const startKey = evRef.push().key; // faqat shu paytdan keyingi hodisalar
    const evQuery = evRef.orderByKey().startAt(startKey);

    const onEvent = (snap) => {
      if (closed) return;
      const v = snap.val() || {};
      let data;
      try { data = JSON.parse(v.d); } catch (e) { return; }
      if (v.ev === "joinError") {
        if (data.to === myId) onFail("❌ " + data.error);
        return;
      }
      L[v.ev] && L[v.ev](data);
    };
    const onMeta = (snap) => { if (!snap.exists() && !closed) onFail("🚪 Xona egasi chiqib ketdi, xona yopildi"); };

    return {
      myId, code,
      on(e, f) { L[e] = f; },
      async go() {
        evQuery.on("child_added", onEvent);
        ref.child("meta").on("value", onMeta);
        await presRef.set(true);
        presRef.onDisconnect().remove();
        ref.child("actions").push({ from: myId, type: "join", name: me.name, avatar: me.avatar });
      },
      emit(e, d) {
        if (e === "answer") ref.child("actions").push({ from: myId, type: "answer", i: d.i, choice: d.choice });
        else if (e === "emoji") ref.child("actions").push({ from: myId, type: "emoji", e: d });
      },
      close() {
        if (closed) return;
        closed = true;
        evQuery.off("child_added", onEvent);
        ref.child("meta").off("value", onMeta);
        presRef.onDisconnect().cancel();
        presRef.remove(); // xona egasi buni ko'rib, o'yinchini chiqaradi
      },
    };
  }

  window.Backend = Backend;
})();
