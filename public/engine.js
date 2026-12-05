// O'yin xonasi mantiqi — server (onlayn) va brauzer (botga qarshi) uchun umumiy
(function (root) {
  const QTIME = 12;        // har savolga soniya
  const REVEAL_MS = 4800;  // javob ko'rsatilgandan keyingi pauza
  const START_MS = 2600;   // "Tayyormisan?" pauzasi
  const COUNTS = { duel: 7, group: 10 };

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Savolni tayyorlash: variantlarni aralashtirish
  function prepare(q) {
    const idx = shuffle([0, 1, 2, 3]);
    return { q: q.q, cat: q.cat, d: q.d, f: q.f, options: idx.map((i) => q.a[i]), correct: idx.indexOf(0) };
  }

  // Osondan qiyinga qarab savollar tanlash
  function pickQuestions(all, n) {
    const by = (d) => shuffle(all.filter((q) => q.d === d));
    const n3 = Math.max(1, Math.round(n * 0.25));
    const n1 = Math.round(n * 0.35);
    const n2 = n - n1 - n3;
    const picked = [...by(1).slice(0, n1), ...by(2).slice(0, n2), ...by(3).slice(0, n3)];
    return picked.map(prepare);
  }

  class Room {
    constructor(code, mode, allQuestions, broadcast, onEmpty) {
      this.code = code;
      this.mode = mode === "group" ? "group" : "duel";
      this.max = this.mode === "duel" ? 2 : 8;
      this.players = [];
      this.hostId = null;
      this.state = "lobby";
      this.all = allQuestions;
      this.broadcast = broadcast;
      this.onEmpty = onEmpty || function () {};
      this.timer = null;
      this.answers = {};
    }

    pub(p) {
      return { id: p.id, name: p.name, avatar: p.avatar, score: p.score, streak: p.streak, isBot: !!p.isBot };
    }

    lobbyState() {
      return { code: this.code, mode: this.mode, max: this.max, hostId: this.hostId, state: this.state, players: this.players.map((p) => this.pub(p)) };
    }

    addPlayer(p) {
      if (this.state === "question" || this.state === "reveal") return "O'yin allaqachon boshlangan";
      if (this.players.length >= this.max) return "Xona to'la";
      if (this.players.some((x) => x.id === p.id)) return null;
      this.players.push({ id: p.id, name: p.name, avatar: p.avatar, isBot: !!p.isBot, score: 0, streak: 0, best: 0, correctCount: 0 });
      if (!this.hostId) this.hostId = p.id;
      this.broadcast("lobby", this.lobbyState());
      return null;
    }

    removePlayer(id) {
      const was = this.players.length;
      this.players = this.players.filter((p) => p.id !== id);
      if (this.players.length === was) return;
      if (this.hostId === id) this.hostId = (this.players.find((p) => !p.isBot) || {}).id || null;
      if (!this.players.some((p) => !p.isBot)) {
        this.destroy();
        this.onEmpty();
        return;
      }
      this.broadcast("left", { id });
      if ((this.state === "question" || this.state === "reveal") && this.players.length < 2) {
        this.end();
      } else if (this.state === "question" && this.allAnswered()) {
        this.scheduleReveal(400);
      } else if (this.state === "lobby" || this.state === "end") {
        this.broadcast("lobby", this.lobbyState());
      }
    }

    start(byId) {
      if (byId !== this.hostId) return;
      if (this.players.length < 2) return;
      if (this.state === "question" || this.state === "reveal") return;
      this.players.forEach((p) => Object.assign(p, { score: 0, streak: 0, best: 0, correctCount: 0 }));
      this.qs = pickQuestions(this.all, COUNTS[this.mode]);
      this.i = -1;
      this.broadcast("starting", { players: this.players.map((p) => this.pub(p)), total: this.qs.length, mode: this.mode });
      this.setTimer(() => this.next(), START_MS);
    }

    setTimer(fn, ms) {
      clearTimeout(this.timer);
      this.timer = setTimeout(fn, ms);
    }

    next() {
      this.i++;
      if (this.i >= this.qs.length) return this.end();
      this.state = "question";
      this.answers = {};
      this.qStart = Date.now();
      const q = this.qs[this.i];
      this.broadcast("question", { i: this.i, total: this.qs.length, q: q.q, cat: q.cat, d: q.d, options: q.options, time: QTIME });
      this.setTimer(() => this.reveal(), QTIME * 1000 + 400);
    }

    allAnswered() {
      return this.players.every((p) => this.answers[p.id] !== undefined);
    }

    answer(id, i, choice) {
      if (this.state !== "question" || i !== this.i) return;
      if (this.answers[id] !== undefined || !this.players.some((p) => p.id === id)) return;
      if (typeof choice !== "number" || choice < 0 || choice > 3) return;
      this.answers[id] = { choice, t: (Date.now() - this.qStart) / 1000 };
      this.broadcast("answered", { id });
      if (this.allAnswered()) this.scheduleReveal(500);
    }

    scheduleReveal(ms) {
      this.setTimer(() => this.reveal(), ms);
    }

    reveal() {
      if (this.state !== "question") return;
      this.state = "reveal";
      const q = this.qs[this.i];
      const results = this.players.map((p) => {
        const a = this.answers[p.id];
        const correct = !!a && a.choice === q.correct;
        let gained = 0;
        if (correct) {
          gained = 100 + Math.round(100 * Math.max(0, 1 - a.t / QTIME));
          p.streak++;
          p.correctCount++;
          if (p.streak >= 3) gained += 50; // olov bonusi
        } else {
          p.streak = 0;
        }
        p.best = Math.max(p.best, p.streak);
        p.score += gained;
        return { id: p.id, choice: a ? a.choice : null, t: a ? a.t : null, correct, gained, score: p.score, streak: p.streak };
      });
      this.broadcast("reveal", { i: this.i, correct: q.correct, fact: q.f, results });
      this.setTimer(() => this.next(), REVEAL_MS);
    }

    end() {
      clearTimeout(this.timer);
      this.state = "end";
      const ranking = this.players
        .slice()
        .sort((a, b) => b.score - a.score)
        .map((p) => ({ ...this.pub(p), correctCount: p.correctCount, best: p.best }));
      this.broadcast("end", { ranking, mode: this.mode, total: this.qs ? this.qs.length : 0, hostId: this.hostId });
    }

    destroy() {
      clearTimeout(this.timer);
    }
  }

  // ---------- Kunlik savol (hamma uchun bir xil) ----------
  // Kun Toshkent vaqti (UTC+5) bo'yicha almashadi
  function tashkentDate() {
    return new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  }
  function seeded(str) {
    let h = 2166136261;
    for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }
  function dailyQuestion(all, date) {
    const rnd = seeded("daily-" + date);
    const hard = all.filter((q) => q.d >= 2);
    const q = hard[Math.floor(rnd() * hard.length)];
    const idx = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return { q: q.q, cat: q.cat, f: q.f, options: idx.map((i) => q.a[i]), correct: idx.indexOf(0) };
  }
  // "X% dan aqlliroqsan" uchun boshlang'ich taqsimot (0..15 bosqich)
  const SOLO_SEED = [30, 26, 22, 19, 16, 13, 11, 9, 7, 5, 4, 3, 2, 1, 1, 1];
  function soloPercent(hist, level) {
    const total = hist.reduce((s, x) => s + x, 0);
    const below = hist.slice(0, level).reduce((s, x) => s + x, 0);
    const pct = Math.round(((below + (hist[level] || 0) / 2) / total) * 100);
    return Math.max(1, Math.min(99, pct));
  }

  root.QuizEngine = { Room, shuffle, prepare, pickQuestions, QTIME, REVEAL_MS, START_MS, COUNTS, tashkentDate, dailyQuestion, SOLO_SEED, soloPercent };
})(typeof module !== "undefined" ? module.exports : window);
