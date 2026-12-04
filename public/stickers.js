// O'yinning o'z stikerlari va 3D ikonkalari (SVG + animatsiya)
// Stikerlar duelda raqibga yuboriladi; ikonkalar menyuda ishlatiladi.
let _stkId = 0;
const _u = () => "s" + ++_stkId;
const INK = "#3a2300";

function _face(u) {
  return `<defs>
      <radialGradient id="${u}f" cx="38%" cy="30%" r="75%">
        <stop offset="0" stop-color="#fff7c2"/><stop offset=".5" stop-color="#ffd23a"/><stop offset="1" stop-color="#f09a00"/>
      </radialGradient>
      <clipPath id="${u}c"><circle cx="50" cy="52" r="40"/></clipPath>
    </defs>
    <circle cx="50" cy="52" r="40" fill="url(#${u}f)" stroke="#fff" stroke-width="6"/>
    <ellipse cx="36" cy="30" rx="12" ry="6" fill="#fff" opacity=".55" transform="rotate(-25 36 30)"/>`;
}
const _blush = `<ellipse cx="27" cy="60" rx="7" ry="4" fill="#ff7a6b" opacity=".55"/><ellipse cx="73" cy="60" rx="7" ry="4" fill="#ff7a6b" opacity=".55"/>`;
const _wrap = (anim, body) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="stk ${anim}"><g class="stk-body">${body}</g></svg>`;

const STICKERS = {
  laugh: {
    name: "Kulgi",
    svg() {
      const u = _u();
      return _wrap("a-bounce", `${_face(u)}
        <path d="M28 44 Q35 34 42 44 M58 44 Q65 34 72 44" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path d="M28 56 Q50 88 72 56 Z" fill="#8a1f2f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M36 70 Q50 80 64 70 Q50 64 36 70Z" fill="#ff7b93"/>
        <path d="M33 57 L67 57" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        <path class="drop" d="M18 44 Q12 54 18 58 Q24 54 18 44Z" fill="#6fd0ff" stroke="#fff" stroke-width="1.5"/>
        <path class="drop d2" d="M82 44 Q76 54 82 58 Q88 54 82 44Z" fill="#6fd0ff" stroke="#fff" stroke-width="1.5"/>`);
    },
  },
  smug: {
    name: "Mag'rur",
    svg() {
      const u = _u();
      return _wrap("a-tilt", `${_face(u)}
        <path d="M26 38 L42 41 M58 34 Q66 27 74 33" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M28 48 Q35 44 42 48" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <ellipse cx="35" cy="50" rx="5" ry="3" fill="${INK}"/>
        <path d="M58 48 Q65 44 72 48" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <ellipse cx="65" cy="50" rx="5" ry="3" fill="${INK}"/>
        <path d="M38 68 Q54 74 68 60" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        ${_blush}
        <g class="spark"><path d="M84 18 L86 25 L93 27 L86 29 L84 36 L82 29 L75 27 L82 25Z" fill="#fff"/></g>`);
    },
  },
  fire: {
    name: "Olov",
    svg() {
      const u = _u();
      return _wrap("a-flicker", `<defs>
          <linearGradient id="${u}o" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff2d1e"/><stop offset=".6" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ffb21e"/></linearGradient>
          <linearGradient id="${u}i" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffd23a"/><stop offset="1" stop-color="#fff7c2"/></linearGradient>
        </defs>
        <path d="M50 6 C58 22 76 30 78 54 C80 76 66 92 50 92 C34 92 20 78 22 58 C24 44 32 40 34 28 C42 36 42 44 44 48 C48 36 46 20 50 6Z"
              fill="url(#${u}o)" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>
        <path d="M50 40 C56 50 64 58 62 72 C60 84 54 88 50 88 C42 88 36 80 38 70 C40 62 46 60 46 52 C49 56 50 60 51 62 C53 54 52 48 50 40Z" fill="url(#${u}i)"/>
        <ellipse cx="40" cy="46" rx="4" ry="9" fill="#fff" opacity=".45" transform="rotate(-20 40 46)"/>
        <circle cx="44" cy="74" r="3" fill="${INK}"/><circle cx="56" cy="74" r="3" fill="${INK}"/>
        <path d="M45 81 Q50 85 55 81" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`);
    },
  },
  shock: {
    name: "Hayron",
    svg() {
      const u = _u();
      return _wrap("a-shake", `${_face(u)}
        <rect x="10" y="10" width="80" height="34" fill="#4f7bff" opacity=".45" clip-path="url(#${u}c)"/>
        <path d="M24 40 L22 48 M30 38 L29 46 M76 40 L78 48 M70 38 L71 46" stroke="#4f7bff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
        <circle cx="36" cy="50" r="9" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="36" cy="50" r="2.8" fill="${INK}"/>
        <circle cx="64" cy="50" r="9" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="64" cy="50" r="2.8" fill="${INK}"/>
        <ellipse cx="50" cy="73" rx="7" ry="10" fill="#7a1f2f" stroke="${INK}" stroke-width="3"/>
        <path class="drop" d="M82 30 Q76 40 82 44 Q88 40 82 30Z" fill="#6fd0ff" stroke="#fff" stroke-width="1.5"/>`);
    },
  },
  crown: {
    name: "Toj",
    svg() {
      const u = _u();
      return _wrap("a-bounce", `<defs>
          <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a0"/><stop offset=".45" stop-color="#ffc21e"/><stop offset="1" stop-color="#d98000"/></linearGradient>
        </defs>
        <path d="M14 34 L30 54 L50 22 L70 54 L86 34 L80 80 L20 80 Z" fill="url(#${u}g)" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>
        <rect x="20" y="70" width="60" height="10" fill="#e08a00" opacity=".6"/>
        <circle cx="14" cy="32" r="6" fill="url(#${u}g)" stroke="#fff" stroke-width="3"/>
        <circle cx="50" cy="20" r="6" fill="url(#${u}g)" stroke="#fff" stroke-width="3"/>
        <circle cx="86" cy="32" r="6" fill="url(#${u}g)" stroke="#fff" stroke-width="3"/>
        <circle cx="50" cy="60" r="7" fill="#ff3d6e" stroke="#fff" stroke-width="2"/><circle cx="48" cy="58" r="2" fill="#fff"/>
        <circle cx="32" cy="66" r="5" fill="#3ab8ff" stroke="#fff" stroke-width="2"/>
        <circle cx="68" cy="66" r="5" fill="#22d3a0" stroke="#fff" stroke-width="2"/>
        <path d="M28 44 L36 54" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>
        <g class="spark"><path d="M88 6 L90 13 L97 15 L90 17 L88 24 L86 17 L79 15 L86 13Z" fill="#fff"/></g>
        <g class="spark s2"><path d="M10 62 L11.5 67 L16 68 L11.5 69.5 L10 74 L8.5 69.5 L4 68 L8.5 67Z" fill="#fff"/></g>`);
    },
  },
  strong: {
    name: "Kuch",
    svg() {
      const u = _u();
      return _wrap("a-pump", `${_face(u)}
        <path d="M10 34 Q50 24 90 34 L90 42 Q50 32 10 42Z" fill="#ff3d5a" clip-path="url(#${u}c)"/>
        <path d="M84 36 L96 28 L94 40Z M84 38 L98 44 L88 46Z" fill="#ff3d5a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
        <path d="M26 46 L42 50 M74 46 L58 50" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
        <ellipse cx="36" cy="55" rx="4" ry="5" fill="${INK}"/><ellipse cx="64" cy="55" rx="4" ry="5" fill="${INK}"/>
        <path d="M33 66 L67 66 Q64 80 50 80 Q36 80 33 66Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M42 66 L42 79 M50 66 L50 80 M58 66 L58 79 M34 72 L66 72" stroke="${INK}" stroke-width="1.6"/>`);
    },
  },
  boom: {
    name: "BOOM",
    svg() {
      const u = _u();
      const pts = Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2, r = i % 2 ? 30 : 46;
        return `${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`;
      }).join(" ");
      return _wrap("a-pulse", `<defs>
          <radialGradient id="${u}b" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff59a"/><stop offset=".45" stop-color="#ffb21e"/><stop offset="1" stop-color="#ff3d1e"/></radialGradient>
        </defs>
        <polygon points="${pts}" fill="url(#${u}b)" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
        <text x="50" y="58" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="26" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke" transform="rotate(-10 50 50)">BOOM!</text>`);
    },
  },
  cry: {
    name: "Yig'i",
    svg() {
      const u = _u();
      return _wrap("a-sob", `${_face(u)}
        <path d="M26 40 L40 36 M74 40 L60 36" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M28 48 Q35 54 42 48 M58 48 Q65 54 72 48" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path class="stream" d="M34 52 L34 92" stroke="#6fd0ff" stroke-width="7" stroke-linecap="round" clip-path="url(#${u}c)"/>
        <path class="stream" d="M66 52 L66 92" stroke="#6fd0ff" stroke-width="7" stroke-linecap="round" clip-path="url(#${u}c)"/>
        <path d="M38 76 Q50 62 62 76 Q56 72 50 72 Q44 72 38 76Z" fill="#7a1f2f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    },
  },
};
const STICKER_IDS = Object.keys(STICKERS);
function stickerSVG(id) {
  return (STICKERS[id] || STICKERS.laugh).svg();
}

// ---------------- Menyu uchun 3D ikonkalar ----------------
const ICONS = {
  duel() {
    const u = _u();
    const sword = (rot) => `<g transform="rotate(${rot} 50 50)">
        <path d="M47 8 L53 8 L54 62 L46 62 Z" fill="url(#${u}m)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M50 8 L50 60" stroke="#fff" stroke-width="1.5" opacity=".7"/>
        <rect x="34" y="60" width="32" height="8" rx="4" fill="url(#${u}g)" stroke="#fff" stroke-width="2.5"/>
        <rect x="46" y="68" width="8" height="16" rx="3" fill="#8a3b12" stroke="#fff" stroke-width="2"/>
        <circle cx="50" cy="88" r="5" fill="url(#${u}g)" stroke="#fff" stroke-width="2"/></g>`;
    return `<svg viewBox="0 0 100 100" class="ico3d"><defs>
        <linearGradient id="${u}m" x1="0" x2="1"><stop offset="0" stop-color="#f4f7ff"/><stop offset=".5" stop-color="#b9c4dd"/><stop offset="1" stop-color="#7b86a6"/></linearGradient>
        <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a0"/><stop offset=".5" stop-color="#ffc21e"/><stop offset="1" stop-color="#d98000"/></linearGradient>
      </defs>${sword(-40)}${sword(40)}
      <g class="spark"><path d="M50 30 L54 42 L66 46 L54 50 L50 62 L46 50 L34 46 L46 42Z" fill="#fff59a" stroke="#fff" stroke-width="1.5"/></g></svg>`;
  },
  bot() {
    const u = _u();
    return `<svg viewBox="0 0 100 100" class="ico3d"><defs>
        <linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f5ff"/><stop offset=".55" stop-color="#b8c2e6"/><stop offset="1" stop-color="#7c86b8"/></linearGradient>
      </defs>
      <line x1="50" y1="22" x2="50" y2="10" stroke="#fff" stroke-width="4"/>
      <circle class="blink-led" cx="50" cy="9" r="6" fill="#ff3d6e" stroke="#fff" stroke-width="2.5"/>
      <rect x="12" y="44" width="10" height="20" rx="4" fill="url(#${u}h)" stroke="#fff" stroke-width="2.5"/>
      <rect x="78" y="44" width="10" height="20" rx="4" fill="url(#${u}h)" stroke="#fff" stroke-width="2.5"/>
      <rect x="18" y="22" width="64" height="58" rx="18" fill="url(#${u}h)" stroke="#fff" stroke-width="4"/>
      <rect x="26" y="34" width="48" height="26" rx="10" fill="#1d1640"/>
      <rect class="eye-glow" x="33" y="40" width="10" height="13" rx="4" fill="#4dfcff"/>
      <rect class="eye-glow" x="57" y="40" width="10" height="13" rx="4" fill="#4dfcff"/>
      <path d="M36 68 L64 68" stroke="#5b6595" stroke-width="4" stroke-linecap="round" stroke-dasharray="4 4"/>
      <ellipse cx="32" cy="28" rx="9" ry="3.5" fill="#fff" opacity=".7"/></svg>`;
  },
  group() {
    const u = _u();
    const person = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})">
        <path d="M-20 34 Q-20 12 0 12 Q20 12 20 34 Z" fill="url(#${u}${c1})" stroke="#fff" stroke-width="3"/>
        <circle cx="0" cy="0" r="13" fill="url(#${u}s)" stroke="#fff" stroke-width="3"/>
        <path d="M-13 -2 Q-12 -15 0 -15 Q12 -15 13 -2 Q6 -8 0 -6 Q-6 -8 -13 -2Z" fill="${c2}"/></g>`;
    return `<svg viewBox="0 0 100 100" class="ico3d"><defs>
        <radialGradient id="${u}s" cx="40%" cy="35%"><stop offset="0" stop-color="#fff4ea"/><stop offset="1" stop-color="#f0b48c"/></radialGradient>
        <linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa3d0"/><stop offset="1" stop-color="#d6247a"/></linearGradient>
        <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe0ff"/><stop offset="1" stop-color="#1f86d6"/></linearGradient>
        <linearGradient id="${u}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#e09a00"/></linearGradient>
      </defs>
      ${person(24, 44, 0.85, "b", "#2b3a67")}${person(76, 44, 0.85, "a", "#9b5de5")}${person(50, 52, 1.05, "c", "#ff8a3d")}</svg>`;
  },
  solo() {
    const u = _u();
    let rungs = "";
    for (let i = 0; i < 5; i++) rungs += `<rect x="30" y="${82 - i * 15}" width="40" height="6" rx="3" fill="url(#${u}w)" stroke="#fff" stroke-width="2"/>`;
    return `<svg viewBox="0 0 100 100" class="ico3d"><defs>
        <linearGradient id="${u}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd59a"/><stop offset="1" stop-color="#b86a2a"/></linearGradient>
        <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a0"/><stop offset=".5" stop-color="#ffc21e"/><stop offset="1" stop-color="#e07800"/></linearGradient>
      </defs>
      <rect x="24" y="24" width="9" height="72" rx="4" fill="url(#${u}w)" stroke="#fff" stroke-width="2.5"/>
      <rect x="67" y="24" width="9" height="72" rx="4" fill="url(#${u}w)" stroke="#fff" stroke-width="2.5"/>
      ${rungs}
      <g class="spark big"><path d="M50 2 L56 15 L70 17 L60 27 L63 41 L50 34 L37 41 L40 27 L30 17 L44 15Z" fill="url(#${u}g)" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="46" cy="16" rx="4" ry="2.5" fill="#fff" opacity=".7"/></g></svg>`;
  },
  daily() {
    const u = _u();
    const day = new Date().getDate();
    return `<svg viewBox="0 0 100 100" class="ico3d"><defs>
        <linearGradient id="${u}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dcd6f5"/></linearGradient>
        <linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8fa6"/><stop offset="1" stop-color="#e0244e"/></linearGradient>
      </defs>
      <rect x="14" y="18" width="72" height="72" rx="16" fill="url(#${u}p)" stroke="#fff" stroke-width="4"/>
      <path d="M14 34 Q14 18 30 18 L70 18 Q86 18 86 34 L86 40 L14 40 Z" fill="url(#${u}r)"/>
      <rect x="30" y="10" width="7" height="18" rx="3.5" fill="#6b6f8f" stroke="#fff" stroke-width="2"/>
      <rect x="63" y="10" width="7" height="18" rx="3.5" fill="#6b6f8f" stroke="#fff" stroke-width="2"/>
      <text x="50" y="80" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="36" fill="#3a2a6e">${day}</text>
      <ellipse cx="30" cy="25" rx="9" ry="3" fill="#fff" opacity=".5"/></svg>`;
  },
  trophy() {
    const u = _u();
    return `<svg viewBox="0 0 100 100" class="ico3d"><defs>
        <linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3a0"/><stop offset=".45" stop-color="#ffc21e"/><stop offset="1" stop-color="#c46a00"/></linearGradient>
      </defs>
      <path d="M26 20 Q8 20 10 36 Q12 50 30 52" fill="none" stroke="url(#${u}g)" stroke-width="7"/>
      <path d="M74 20 Q92 20 90 36 Q88 50 70 52" fill="none" stroke="url(#${u}g)" stroke-width="7"/>
      <path d="M24 12 L76 12 L74 40 Q72 62 50 64 Q28 62 26 40 Z" fill="url(#${u}g)" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
      <rect x="44" y="62" width="12" height="14" fill="url(#${u}g)" stroke="#fff" stroke-width="2.5"/>
      <rect x="28" y="76" width="44" height="14" rx="5" fill="#6b3fa0" stroke="#fff" stroke-width="3"/>
      <path d="M50 22 L54 32 L64 33 L56 40 L59 50 L50 44 L41 50 L44 40 L36 33 L46 32Z" fill="#fff" opacity=".9"/>
      <path d="M32 18 Q30 34 36 46" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/></svg>`;
  },
};
