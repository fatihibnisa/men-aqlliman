// 3D uslubidagi chibi personajlar (SVG gradient va yorug'lik bilan)
// mood: normal | happy | sad | shock | sleep | hit | cool
const CHARACTERS = {
  hana:  { name: "Hana",  hair: "#ff6fb0", shirt: "#ffcf3a", eye: "#d63384", style: "long" },
  ren:   { name: "Ren",   hair: "#3b4a8c", shirt: "#3ab8ff", eye: "#2b6cb0", style: "short" },
  yuki:  { name: "Yuki",  hair: "#bfe3ff", shirt: "#a78bfa", eye: "#4a90d9", style: "bob" },
  kenta: { name: "Kenta", hair: "#ff8a3d", shirt: "#22d3a0", eye: "#c25e00", style: "spiky" },
  mira:  { name: "Mira",  hair: "#9b6bff", shirt: "#ff5470", eye: "#7c3aed", style: "twin" },
  taro:  { name: "Taro",  hair: "#35b56a", shirt: "#ff4fa3", eye: "#1f8a4c", style: "spiky" },
};

function _mix(hex, to, t) {
  const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  const ch = (x, s) => (x >> s) & 255;
  const m = (s) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * t);
  return "#" + ((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1);
}
let _avId = 0;

function avatarSVG(id, mood = "normal") {
  const c = CHARACTERS[id] || CHARACTERS.hana;
  const u = "av" + ++_avId; // har bir rasm uchun alohida gradient id
  const ink = "#2a1a3e";
  const hairL = _mix(c.hair, "#ffffff", 0.45), hairD = _mix(c.hair, "#000000", 0.35);
  const shirtL = _mix(c.shirt, "#ffffff", 0.4), shirtD = _mix(c.shirt, "#000000", 0.3);
  const H = `url(#${u}h)`;

  const defs = `<defs>
    <radialGradient id="${u}s" cx="40%" cy="32%" r="75%">
      <stop offset="0" stop-color="#fff4ea"/><stop offset=".55" stop-color="#ffd9bd"/><stop offset="1" stop-color="#eba77f"/>
    </radialGradient>
    <linearGradient id="${u}h" x1="0" y1="0" x2=".3" y2="1">
      <stop offset="0" stop-color="${hairL}"/><stop offset=".45" stop-color="${c.hair}"/><stop offset="1" stop-color="${hairD}"/>
    </linearGradient>
    <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${shirtL}"/><stop offset=".5" stop-color="${c.shirt}"/><stop offset="1" stop-color="${shirtD}"/>
    </linearGradient>
    <radialGradient id="${u}e" cx="50%" cy="70%" r="65%">
      <stop offset="0" stop-color="${_mix(c.eye, "#ffffff", 0.35)}"/><stop offset=".6" stop-color="${c.eye}"/><stop offset="1" stop-color="${ink}"/>
    </radialGradient>
    <filter id="${u}f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter>
  </defs>`;

  let back = "", front = "";
  const st = `stroke="${hairD}" stroke-width="2"`;
  if (c.style === "long") back = `<path d="M17 60 Q12 122 32 130 L88 130 Q108 122 103 60 Z" fill="${H}" ${st}/>`;
  else if (c.style === "twin")
    back = `<circle cx="14" cy="56" r="16" fill="${H}" ${st}/><circle cx="106" cy="56" r="16" fill="${H}" ${st}/>
      <path d="M7 68 Q-1 102 14 116 Q21 94 23 72Z" fill="${H}" ${st}/><path d="M113 68 Q121 102 106 116 Q99 94 97 72Z" fill="${H}" ${st}/>
      <circle cx="10" cy="50" r="4" fill="#fff" opacity=".45"/><circle cx="102" cy="50" r="4" fill="#fff" opacity=".45"/>`;
  else if (c.style === "bob") back = `<path d="M15 62 Q13 106 32 108 L88 108 Q107 106 105 62 Z" fill="${H}" ${st}/>`;

  if (c.style === "spiky")
    front = `<path d="M18 62 L11 30 L32 40 L36 9 L52 31 L62 5 L72 31 L88 11 L90 40 L111 30 L102 62 Q96 42 84 44 Q72 34 60 44 Q48 34 36 44 Q24 42 18 62Z" fill="${H}" ${st} stroke-linejoin="round"/>
      <path d="M40 30 L50 36 M58 16 L62 30" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/>`;
  else
    front = `<path d="M18 64 Q16 17 60 15 Q104 17 102 64 Q96 42 84 46 Q76 32 64 44 Q56 32 44 46 Q30 40 18 64Z" fill="${H}" ${st} stroke-linejoin="round"/>
      <path d="M34 30 Q50 18 70 21" stroke="#fff" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/>
      <path d="M76 22 Q82 24 86 28" stroke="#fff" stroke-width="4" fill="none" opacity=".35" stroke-linecap="round"/>`;

  const eyeL = 45, eyeR = 75, ey = 70;
  const bigEye = (x) => `<ellipse cx="${x}" cy="${ey}" rx="7.5" ry="10" fill="url(#${u}e)"/>
    <ellipse cx="${x}" cy="${ey - 6}" rx="7" ry="3.5" fill="${ink}" opacity=".55"/>
    <circle cx="${x + 2.6}" cy="${ey - 3.5}" r="3" fill="#fff"/><circle cx="${x - 2.4}" cy="${ey + 4.5}" r="1.5" fill="#fff" opacity=".9"/>`;
  let eyes = "", mouth = "", extra = "";
  switch (mood) {
    case "happy":
      eyes = `<path d="M${eyeL - 7} ${ey + 2} Q${eyeL} ${ey - 9} ${eyeL + 7} ${ey + 2}" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
              <path d="M${eyeR - 7} ${ey + 2} Q${eyeR} ${ey - 9} ${eyeR + 7} ${ey + 2}" stroke="${ink}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
      mouth = `<path d="M49 85 Q60 102 71 85 Z" fill="#b3263e" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/><path d="M53 92 Q60 97 67 92 Q60 89 53 92Z" fill="#ff8fa3"/>`;
      break;
    case "cool":
      eyes = `<path d="M33 63 L87 63 L85 74 Q73 81 64 72 L56 72 Q47 81 35 74 Z" fill="${ink}"/>
              <path d="M38 66 L50 66 M68 66 L78 66" stroke="#fff" stroke-width="2.5" opacity=".7" stroke-linecap="round"/>`;
      mouth = `<path d="M51 88 Q62 95 71 85" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      break;
    case "sad":
      eyes = bigEye(eyeL) + bigEye(eyeR) +
        `<path d="M35 57 L52 62 M85 57 L68 62" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
      mouth = `<path d="M50 93 Q60 82 70 93" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      extra = `<path class="tear" d="M38 80 Q33 91 38 95 Q43 91 38 80Z" fill="#7dd3fc"/><path class="tear t2" d="M82 80 Q77 91 82 95 Q87 91 82 80Z" fill="#7dd3fc"/>`;
      break;
    case "shock":
      eyes = `<circle cx="${eyeL}" cy="${ey}" r="9.5" fill="#fff" stroke="${ink}" stroke-width="2.5"/><circle cx="${eyeL}" cy="${ey}" r="2.8" fill="${ink}"/>
              <circle cx="${eyeR}" cy="${ey}" r="9.5" fill="#fff" stroke="${ink}" stroke-width="2.5"/><circle cx="${eyeR}" cy="${ey}" r="2.8" fill="${ink}"/>`;
      mouth = `<ellipse cx="60" cy="92" rx="6.5" ry="8.5" fill="#7a1f2f" stroke="${ink}" stroke-width="2"/>`;
      extra = `<path d="M97 38 Q102 49 97 54 Q92 49 97 38Z" fill="#7dd3fc"/>`;
      break;
    case "sleep":
      eyes = `<path d="M${eyeL - 7} ${ey} Q${eyeL} ${ey + 5} ${eyeL + 7} ${ey}" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>
              <path d="M${eyeR - 7} ${ey} Q${eyeR} ${ey + 5} ${eyeR + 7} ${ey}" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      mouth = `<ellipse cx="60" cy="90" rx="3.5" ry="4" fill="${ink}"/><circle class="bubble" cx="68" cy="92" r="5" fill="#bde3ff" opacity=".85"/>`;
      break;
    case "hit":
      eyes = `<g stroke="${ink}" stroke-width="3.5" stroke-linecap="round">
        <path d="M${eyeL - 6} ${ey - 6} L${eyeL + 6} ${ey + 6} M${eyeL + 6} ${ey - 6} L${eyeL - 6} ${ey + 6}"/>
        <path d="M${eyeR - 6} ${ey - 6} L${eyeR + 6} ${ey + 6} M${eyeR + 6} ${ey - 6} L${eyeR - 6} ${ey + 6}"/></g>`;
      mouth = `<path d="M48 90 L53 86 L58 92 L63 86 L68 92 L72 88" stroke="${ink}" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
      break;
    default:
      eyes = bigEye(eyeL) + bigEye(eyeR);
      mouth = `<path d="M54 88 Q60 93 66 88" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  const blush = mood === "hit" || mood === "sleep" ? "" :
    `<g filter="url(#${u}f)"><ellipse cx="33" cy="83" rx="8" ry="4.5" fill="#ff7a9c" opacity=".75"/><ellipse cx="87" cy="83" rx="8" ry="4.5" fill="#ff7a9c" opacity=".75"/></g>`;

  return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" class="chibi">
    ${defs}
    ${back}
    <path d="M27 140 Q29 110 60 108 Q91 110 93 140Z" fill="url(#${u}b)" stroke="${shirtD}" stroke-width="2"/>
    <path d="M36 122 Q44 114 52 116" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>
    <path d="M52 110 L60 121 L68 110" fill="#fff" stroke="${shirtD}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="60" cy="66" r="42" fill="url(#${u}s)" stroke="#d98f68" stroke-width="2"/>
    ${front}
    ${blush}
    ${eyes}
    ${mouth}
    ${extra}
  </svg>`;
}
