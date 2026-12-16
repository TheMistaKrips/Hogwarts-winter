// Декоративные иллюстрации — всё нарисовано кодом (SVG), без чужих картинок.

// детерминированный генератор случайных чисел, чтобы рисунок был одинаковым при каждой загрузке
function rng(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Молния ---------- */
export function Bolt({ className = '', title }) {
  return (
    <svg className={`bolt ${className}`} viewBox="0 0 24 32" aria-hidden={!title} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <path d="M14.5 0L2 18h8.2L7.5 32 22 12h-8.4L17 0z" />
    </svg>
  );
}

export function Divider() {
  return (
    <div className="divider" aria-hidden="true">
      <span />
      <Bolt />
      <span />
    </div>
  );
}

/* ---------- Еловая ветка с игрушками ---------- */
const BRANCH = (() => {
  const r = rng(7);
  const P0 = [-20, 26], P1 = [190, 34], P2 = [400, 150];
  const pt = (t) => [
    (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0],
    (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1],
  ];
  const tan = (t) => {
    const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
    const dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
    const l = Math.hypot(dx, dy);
    return [dx / l, dy / l];
  };
  const colors = ['#163d2c', '#1f5139', '#2b6a4a', '#37805a', '#245c41'];
  const needles = [];
  const N = 90;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = pt(t);
    const [tx, ty] = tan(t);
    const base = Math.atan2(ty, tx);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const ang = base + side * (0.55 + r() * 0.6);
        const len = (56 - t * 30) * (0.6 + r() * 0.55);
        needles.push({
          x1: x.toFixed(1),
          y1: y.toFixed(1),
          x2: (x + Math.cos(ang) * len).toFixed(1),
          y2: (y + Math.sin(ang) * len).toFixed(1),
          c: colors[Math.floor(r() * colors.length)],
        });
      }
    }
  }
  const snow = [];
  for (let t = 0.04; t < 0.98; t += 0.055) {
    const [x, y] = pt(t);
    const [tx, ty] = tan(t);
    snow.push({ x: x + ty * 9, y: y - tx * 9 - 2, rx: 16 - t * 7, ry: 5.5 - t * 2, rot: (Math.atan2(ty, tx) * 180) / Math.PI });
  }
  const at = (t, drop) => {
    const [x, y] = pt(t);
    return { x, y, y2: y + drop };
  };
  const baubles = [
    { ...at(0.3, 56), r: 15, c: 'gold' },
    { ...at(0.52, 34), r: 12, c: 'violet' },
    { ...at(0.74, 50), r: 13, c: 'white' },
    { ...at(0.9, 28), r: 9, c: 'gold' },
  ];
  const lights = [];
  for (let t = 0.08; t < 0.95; t += 0.09) {
    const [x, y] = pt(t);
    lights.push({ x: x + (r() - 0.5) * 30, y: y + (r() - 0.3) * 22, d: (r() * 2).toFixed(2) });
  }
  const stem = `M${P0[0]},${P0[1]} Q${P1[0]},${P1[1]} ${P2[0]},${P2[1]}`;
  return { needles, snow, baubles, lights, stem };
})();

export function FirBranch({ className = '', flip = false }) {
  const id = flip ? 'r' : 'l';
  return (
    <svg className={`fir ${flip ? 'fir--flip' : ''} ${className}`} viewBox="-10 -10 440 300" aria-hidden="true">
      <defs>
        <radialGradient id={`bg-gold-${id}`} cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#fff6c9" />
          <stop offset=".45" stopColor="#f5c542" />
          <stop offset="1" stopColor="#a8741a" />
        </radialGradient>
        <radialGradient id={`bg-violet-${id}`} cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#e3d2ff" />
          <stop offset=".45" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#3b1680" />
        </radialGradient>
        <radialGradient id={`bg-white-${id}`} cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#eae4f7" />
          <stop offset="1" stopColor="#a99cc4" />
        </radialGradient>
        <radialGradient id={`glow-${id}`}>
          <stop offset="0" stopColor="#fff7c2" />
          <stop offset=".35" stopColor="#ffd45e" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffd45e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="fir__sway">
        <path d={BRANCH.stem} stroke="#4a3322" strokeWidth="5" fill="none" strokeLinecap="round" />
        <g strokeWidth="2.2" strokeLinecap="round" transform="translate(30 34) rotate(16) scale(.82)" opacity=".9">
          {BRANCH.needles.map((n, i) => (
            <line key={i} x1={n.x1} y1={n.y1} x2={n.x2} y2={n.y2} stroke={n.c} />
          ))}
        </g>
        <g strokeWidth="2.5" strokeLinecap="round">
          {BRANCH.needles.map((n, i) => (
            <line key={i} x1={n.x1} y1={n.y1} x2={n.x2} y2={n.y2} stroke={n.c} />
          ))}
        </g>
        <g fill="#fff" opacity=".92">
          {BRANCH.snow.map((s, i) => (
            <ellipse key={i} cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} transform={`rotate(${s.rot} ${s.x} ${s.y})`} />
          ))}
        </g>
        {BRANCH.lights.map((l, i) => (
          <circle key={i} className="fir__light" style={{ animationDelay: `${l.d}s` }} cx={l.x} cy={l.y} r="7" fill={`url(#glow-${id})`} />
        ))}
        {BRANCH.baubles.map((b, i) => (
          <g key={i} className="fir__bauble" style={{ transformOrigin: `${b.x}px ${b.y}px`, animationDelay: `${i * 0.7}s` }}>
            <line x1={b.x} y1={b.y} x2={b.x} y2={b.y2 - b.r} stroke="#d9b75a" strokeWidth="1.2" />
            <rect x={b.x - 4} y={b.y2 - b.r - 5} width="8" height="6" rx="1.5" fill="#c9a24a" />
            <circle cx={b.x} cy={b.y2} r={b.r} fill={`url(#bg-${b.c}-${id})`} />
            <ellipse cx={b.x - b.r * 0.35} cy={b.y2 - b.r * 0.4} rx={b.r * 0.28} ry={b.r * 0.16} fill="#fff" opacity=".75" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/* ---------- Сова (полярная) с письмом ---------- */
export function Owl({ className = '', flying = false }) {
  return (
    <svg className={`owl ${flying ? 'owl--flying' : 'owl--perched'} ${className}`} viewBox="0 0 160 140" aria-hidden="true">
      <defs>
        <radialGradient id="owlBody" cx="45%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".7" stopColor="#f1ecf8" />
          <stop offset="1" stopColor="#cfc4e2" />
        </radialGradient>
      </defs>
      {flying ? (
        <>
          <path className="owl__wing owl__wing--l" d="M66 62 C40 30 14 30 2 40 C18 44 22 52 26 58 C16 58 10 64 8 70 C24 66 40 70 66 76z" fill="#ece6f5" stroke="#b7a9d0" strokeWidth="1.5" />
          <path className="owl__wing owl__wing--r" d="M94 62 C120 30 146 30 158 40 C142 44 138 52 134 58 C144 58 150 64 152 70 C136 66 120 70 94 76z" fill="#ece6f5" stroke="#b7a9d0" strokeWidth="1.5" />
        </>
      ) : (
        <>
          <path d="M58 64 C46 80 48 104 62 118 L70 84z" fill="#e4ddef" stroke="#b7a9d0" strokeWidth="1.5" />
          <path d="M102 64 C114 80 112 104 98 118 L90 84z" fill="#e4ddef" stroke="#b7a9d0" strokeWidth="1.5" />
        </>
      )}
      <ellipse cx="80" cy="84" rx="26" ry="34" fill="url(#owlBody)" stroke="#b7a9d0" strokeWidth="1.5" />
      <g fill="#6b5a86" opacity=".55">
        <path d="M70 84l4 3 4-3M82 92l4 3 4-3M68 100l4 3 4-3M86 106l4 3 4-3M76 76l4 3 4-3" stroke="#6b5a86" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      </g>
      <circle cx="80" cy="52" r="22" fill="url(#owlBody)" stroke="#b7a9d0" strokeWidth="1.5" />
      <g className="owl__eyes">
        <circle cx="71" cy="50" r="8" fill="#ffd34a" stroke="#8a6a12" strokeWidth="1" />
        <circle cx="89" cy="50" r="8" fill="#ffd34a" stroke="#8a6a12" strokeWidth="1" />
        <circle cx="71" cy="50" r="3.6" fill="#1a0b2e" />
        <circle cx="89" cy="50" r="3.6" fill="#1a0b2e" />
        <circle cx="72.3" cy="48.6" r="1.2" fill="#fff" />
        <circle cx="90.3" cy="48.6" r="1.2" fill="#fff" />
      </g>
      <path d="M80 55 l-3.5 4 3.5 5 3.5-5z" fill="#3a2a1a" />
      {/* письмо в лапах */}
      <g className="owl__letter" transform="rotate(-8 80 122)">
        <rect x="62" y="112" width="36" height="24" rx="2" fill="#fbf3dc" stroke="#c9a24a" strokeWidth="1.2" />
        <path d="M62 113 L80 126 L98 113" fill="none" stroke="#c9a24a" strokeWidth="1.2" />
        <circle cx="80" cy="126" r="5" fill="#6d28d9" />
      </g>
      <path d="M72 116 v-4 M88 116 v-4" stroke="#3a2a1a" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Ночной замок на скале ---------- */
// Замок собирается слоями: дальние башни → стена → главный зал → передние башни.
// Каждый элемент рисуется вместе со своими окнами, поэтому передние части
// честно закрывают задние, а окна стоят ровными рядами и не налезают друг на друга.
const CASTLE = (() => {
  const r = rng(42);
  const G = 480; // линия основания замка (верх скалы)
  const CX = 1170; // ось симметрии
  const els = [];

  // окна башни: ровная сетка в видимой части
  const towerWindows = (cx, w, top, from, to, cols) => {
    const ww = Math.max(6, Math.min(10, Math.round(w * 0.2)));
    const wh = Math.round(ww * 1.9);
    const step = wh + 16;
    const start = from ?? top + 24;
    const end = to ?? G - 24;
    const rows = Math.max(0, Math.floor((end - start - wh) / step) + 1);
    const c = cols ?? (w >= 48 ? 2 : 1);
    const gap = w / (c + 1);
    const m = Math.abs(cx - CX); // зеркальный ключ — узор окон симметричен
    const out = [];
    for (let row = 0; row < rows; row++) {
      for (let k = 0; k < c; k++) {
        const kk = cx < CX ? k : c - 1 - k;
        const x = cx - w / 2 + gap * (k + 1);
        const lit = (row * 7 + kk * 3 + m) % 5 !== 0;
        out.push({ x, y: start + row * step, w: ww, h: wh, lit, flick: (row + kk + m) % 4 === 0, d: ((row * 1.3 + m * 0.01) % 4).toFixed(2) });
      }
    }
    return out;
  };

  const tower = ({ cx, w, h, depth = 'front', roof = 'cone', flag = false, winFrom, winTo, cols }) => {
    const x = cx - w / 2;
    const top = G - h;
    const shapes = [
      { t: 'rect', x, y: top, w, h: h + 40 },
      { t: 'rect', x: x - 4, y: top - 4, w: w + 8, h: 8 }, // карниз
    ];
    const caps = [];
    let flagAt = null;
    if (roof === 'cone') {
      const rh = Math.min(w * 2.3, 140);
      shapes.push({ t: 'poly', pts: `${x - 6},${top - 3} ${cx},${top - rh} ${x + w + 6},${top - 3}` });
      caps.push(`${cx - w * 0.16},${top - rh * 0.72} ${cx},${top - rh} ${cx + w * 0.16},${top - rh * 0.72}`);
      if (flag) flagAt = { x: cx, y: top - rh };
    } else {
      const n = Math.max(3, Math.round((w + 8) / 13));
      const mw = 8;
      const span = w + 8 - mw;
      for (let k = 0; k < n; k++) shapes.push({ t: 'rect', x: x - 4 + (span * k) / (n - 1), y: top - 15, w: mw, h: 12 });
    }
    els.push({ depth, shapes, caps, flagAt, windows: towerWindows(cx, w, top, winFrom, winTo, cols) });
  };

  const hall = { x: 1040, w: 260, top: 360, roofTop: 318 };

  // 1. дальние башни (видны только над крышей зала)
  tower({ cx: 1090, w: 34, h: 250, depth: 'back', winTo: hall.roofTop - 14 });
  tower({ cx: 1250, w: 34, h: 250, depth: 'back', winTo: hall.roofTop - 14 });
  // 2. центральная главная башня
  tower({ cx: CX, w: 66, h: 305, depth: 'mid', flag: true, winTo: hall.roofTop - 14 });

  // 3. крепостная стена с зубцами
  {
    const wx = 862, ww = 616, wt = G - 70;
    const shapes = [{ t: 'rect', x: wx, y: wt, w: ww, h: 110 }];
    for (let k = 0; k * 18 < ww; k++) shapes.push({ t: 'rect', x: wx + k * 18, y: wt - 10, w: 9, h: 10 });
    els.push({ depth: 'mid', shapes, caps: [], windows: [] });
  }

  // 4. главный зал: крыша, два ряда стрельчатых окон и ворота
  {
    const { x, w, top, roofTop } = hall;
    const shapes = [
      { t: 'rect', x, y: top, w, h: 160 },
      { t: 'poly', pts: `${x - 8},${top + 2} ${x + 22},${roofTop} ${x + w - 22},${roofTop} ${x + w + 8},${top + 2}` },
      { t: 'rect', x: x - 8, y: top - 2, w: w + 16, h: 7 },
    ];
    const caps = [`${x + 22},${roofTop} ${x + w - 22},${roofTop} ${x + w - 30},${roofTop + 6} ${x + 30},${roofTop + 6}`];
    const windows = [];
    const cols = 6;
    for (let i = 0; i < cols; i++) {
      const wx = x + (w * (i + 1)) / (cols + 1);
      windows.push({ x: wx, y: top + 20, w: 11, h: 28, lit: true, flick: i % 3 === 1, d: (i * 0.7).toFixed(2) });
      if (i !== 2 && i !== 3) windows.push({ x: wx, y: top + 66, w: 9, h: 18, lit: i % 5 !== 0, flick: false, d: '0' });
    }
    // ворота
    windows.push({ x: x + w / 2, y: G - 44, w: 34, h: 44, lit: true, gate: true, flick: false, d: '0' });
    els.push({ depth: 'front', shapes, caps, windows });
  }

  // 5. передние башни — симметричные пары
  for (const [off, w, h, flag, roof] of [
    [158, 50, 230, true, 'cone'],
    [230, 40, 175, false, 'cone'],
    [292, 30, 125, false, 'cone'],
  ]) {
    tower({ cx: CX - off, w, h, flag, roof });
    tower({ cx: CX + off, w, h, flag, roof });
  }
  // приземистые зубчатые башенки у стены
  tower({ cx: CX - 194, w: 24, h: 98, roof: 'battle' });
  tower({ cx: CX + 194, w: 24, h: 98, roof: 'battle' });

  // деревья на переднем плане
  const firs = [];
  const addFirs = (from, to, baseY, scale, color) => {
    for (let x = from; x < to; x += 18 + r() * 26) {
      const h = (60 + r() * 70) * scale;
      const w = h * 0.42;
      firs.push({ x, y: baseY + r() * 14, h, w, color });
    }
  };
  addFirs(-20, 600, 600, 0.9, '#170a2c');
  addFirs(1180, 1640, 610, 1, '#170a2c');
  addFirs(-30, 420, 650, 1.25, '#10061f');
  addFirs(1350, 1650, 655, 1.2, '#10061f');

  return { els, firs, G };
})();

const winPath = (w) =>
  `M${w.x - w.w / 2} ${w.y + w.h} v${-(w.h - w.w / 2)} a${w.w / 2} ${w.w / 2} 0 0 1 ${w.w} 0 v${w.h - w.w / 2}z`;

function CastleElement({ el, i }) {
  const fill = el.depth === 'back' ? 'url(#castleBack)' : 'url(#castleFill)';
  const lit = el.windows.filter((w) => w.lit);
  const dark = el.windows.filter((w) => !w.lit);
  return (
    <g>
      <g fill={fill}>
        {el.shapes.map((sh, k) =>
          sh.t === 'rect' ? (
            <rect key={k} x={sh.x} y={sh.y} width={sh.w} height={sh.h} />
          ) : (
            <polygon key={k} points={sh.pts} />
          )
        )}
      </g>
      {el.caps.length > 0 && (
        <g fill="#f3ecff" opacity=".85">
          {el.caps.map((pts, k) => (
            <polygon key={k} points={pts} />
          ))}
        </g>
      )}
      {el.flagAt && (
        <g>
          <line x1={el.flagAt.x} y1={el.flagAt.y} x2={el.flagAt.x} y2={el.flagAt.y - 26} stroke="#2b1453" strokeWidth="2" />
          <path
            className="scene__flag"
            style={{ animationDelay: `${(i % 4) * 0.4}s`, transformOrigin: `${el.flagAt.x}px ${el.flagAt.y - 22}px` }}
            d={`M${el.flagAt.x} ${el.flagAt.y - 26} l20 5 -20 6z`}
            fill="#f5c542"
          />
        </g>
      )}
      {dark.length > 0 && (
        <g fill="#3a2270">
          {dark.map((w, k) => (
            <path key={k} d={winPath(w)} />
          ))}
        </g>
      )}
      {lit.length > 0 && (
        <g fill="#ffd45e" filter="url(#winGlow)">
          {lit.map((w, k) => (
            <path
              key={k}
              d={winPath(w)}
              opacity={w.gate ? 0.85 : 1}
              className={w.flick ? 'scene__win' : undefined}
              style={w.flick ? { animationDelay: `${w.d}s` } : undefined}
            />
          ))}
        </g>
      )}
    </g>
  );
}

export function CastleScene() {
  const { els, firs } = CASTLE;
  return (
    <svg className="scene" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <radialGradient id="moonGlow">
          <stop offset="0" stopColor="#fff8dc" stopOpacity=".95" />
          <stop offset=".25" stopColor="#ffe9a8" stopOpacity=".55" />
          <stop offset="1" stopColor="#c9a0ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="moon" cx="40%" cy="38%" r="65%">
          <stop offset="0" stopColor="#fffdf2" />
          <stop offset=".7" stopColor="#fff1c4" />
          <stop offset="1" stopColor="#f1d88a" />
        </radialGradient>
        <linearGradient id="castleFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b1453" />
          <stop offset="1" stopColor="#150928" />
        </linearGradient>
        <linearGradient id="castleBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b1d72" />
          <stop offset="1" stopColor="#241049" />
        </linearGradient>
        <linearGradient id="mountain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a33a3" stopOpacity=".75" />
          <stop offset="1" stopColor="#2a1456" stopOpacity=".9" />
        </linearGradient>
        <linearGradient id="snowGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe8ff" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <filter id="winGlow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="3.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* луна */}
      <circle cx="1270" cy="140" r="210" fill="url(#moonGlow)" className="scene__moonglow" />
      <circle cx="1270" cy="140" r="78" fill="url(#moon)" />
      <g fill="#e9cf86" opacity=".35">
        <circle cx="1245" cy="120" r="13" />
        <circle cx="1295" cy="165" r="9" />
        <circle cx="1285" cy="110" r="6" />
      </g>

      {/* горы */}
      <path d="M0 470 L120 400 L230 440 L360 360 L470 430 L600 380 L720 450 L860 400 L1000 455 L1120 410 L1260 460 L1400 390 L1520 440 L1600 410 L1600 700 L0 700z" fill="url(#mountain)" />

      {/* замок: слои от дальних к ближним */}
      {els.map((el, i) => (
        <CastleElement key={i} el={el} i={i} />
      ))}

      {/* скала — поверх оснований башен */}
      <path d="M760 700 L790 560 L820 505 L850 484 L1500 482 L1540 522 L1560 600 L1580 700z" fill="#1d0d38" />

      {/* снег у подножия */}
      <path d="M846 483 Q1170 474 1504 481 L1498 492 Q1170 486 852 494z" fill="#e8defa" opacity=".7" />

      {/* ели */}
      {firs.map((f, i) => (
        <path
          key={i}
          fill={f.color}
          d={`M${f.x} ${f.y - f.h} L${f.x + f.w * 0.35} ${f.y - f.h * 0.62} L${f.x + f.w * 0.2} ${f.y - f.h * 0.62} L${f.x + f.w * 0.5} ${f.y - f.h * 0.3} L${f.x + f.w * 0.28} ${f.y - f.h * 0.3} L${f.x + f.w * 0.6} ${f.y} L${f.x - f.w * 0.6} ${f.y} L${f.x - f.w * 0.28} ${f.y - f.h * 0.3} L${f.x - f.w * 0.5} ${f.y - f.h * 0.3} L${f.x - f.w * 0.2} ${f.y - f.h * 0.62} L${f.x - f.w * 0.35} ${f.y - f.h * 0.62}z`}
        />
      ))}

      {/* снежный склон, переходит в белую секцию */}
      <path d="M0 640 C260 600 520 630 800 618 C1080 606 1340 640 1600 612 L1600 700 L0 700z" fill="url(#snowGround)" />
    </svg>
  );
}
