// Магические эффекты:
//  - SparkleLayer: общий canvas для искр (след курсора, вспышки у кнопок, искры палочки)
//  - ScrollWand: золотая полоса прогресса сверху + палочка на её конце (сыплет искры при прокрутке)
//  - SideNav: точки-разделы справа, к активной точке «летит» палочка и оставляет след
import { useEffect, useRef, useState } from 'react';

const particles = [];
let wake = null;
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COLORS = ['#ffd45e', '#fff3b0', '#ffffff', '#c4a5ff', '#f5c542'];

export function emit(x, y, n = 6, spread = 1.6) {
  if (reduced()) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = Math.random() * spread;
    particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 0.3,
      life: 0,
      max: 40 + Math.random() * 40,
      size: 1.5 + Math.random() * 3,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      star: Math.random() < 0.45,
      rot: Math.random() * Math.PI,
    });
  }
  if (particles.length > 500) particles.splice(0, particles.length - 500);
  wake?.();
}

function drawStar(ctx, x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    ctx.lineTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.fill();
  ctx.restore();
}

export function SparkleLayer() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0, running = false;

    const resize = () => {
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const frame = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.vx *= 0.985;
        p.rot += 0.05;
        const k = 1 - p.life / p.max;
        if (k <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = k;
        ctx.fillStyle = p.c;
        ctx.shadowColor = p.c;
        ctx.shadowBlur = 8;
        if (p.star) drawStar(ctx, p.x, p.y, p.size * 1.6 * (0.5 + k * 0.5), p.rot);
        else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.6 * k + 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      if (particles.length) raf = requestAnimationFrame(frame);
      else running = false;
    };
    wake = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    // след за курсором (только мышь)
    let last = 0;
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const now = performance.now();
      if (now - last < 28) return;
      last = now;
      emit(e.clientX, e.clientY, 1, 0.6);
    };
    // вспышка при клике по кнопкам
    const onClick = (e) => {
      const btn = e.target.closest('.btn, .dot-nav__dot');
      if (btn) emit(e.clientX || btn.getBoundingClientRect().left, e.clientY || btn.getBoundingClientRect().top, 26, 3.2);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('click', onClick);
    return () => {
      cancelAnimationFrame(raf);
      wake = null;
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return <canvas ref={ref} className="sparkle-layer" aria-hidden="true" />;
}

/* ---------- Палочка (SVG) ---------- */
export function Wand({ className = '' }) {
  return (
    <svg className={`wand ${className}`} viewBox="0 0 120 20" aria-hidden="true">
      <defs>
        <linearGradient id="wandWood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a160c" />
          <stop offset=".35" stopColor="#5b3518" />
          <stop offset="1" stopColor="#8a5a2b" />
        </linearGradient>
      </defs>
      <path d="M2 7.5 Q10 5 26 6.4 L116 9.2 Q118.5 10 116 10.8 L26 13.6 Q10 15 2 12.5 Q0 10 2 7.5z" fill="url(#wandWood)" />
      <path d="M8 6.3v7.4M14 6v8M20 6.1v7.8" stroke="#c9a24a" strokeWidth="1.3" />
      <circle cx="116" cy="10" r="2.2" fill="#fff6c9" className="wand__tip" />
    </svg>
  );
}

/* ---------- Прогресс прокрутки с палочкой ---------- */
export function ScrollWand() {
  const barRef = useRef(null);
  const wandRef = useRef(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const x = p * innerWidth;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
      if (wandRef.current) wandRef.current.style.transform = `translateX(${x}px)`;
      const dy = Math.abs(scrollY - lastY);
      lastY = scrollY;
      if (dy > 2 && innerWidth < 1100) emit(Math.min(x, innerWidth - 6), 4, Math.min(6, 1 + dy / 25), 1.4);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="scroll-wand" aria-hidden="true">
      <div ref={barRef} className="scroll-wand__bar" />
      <div ref={wandRef} className="scroll-wand__holder">
        <Wand />
      </div>
    </div>
  );
}

/* ---------- Боковая навигация с палочкой (ПК) ---------- */
export function SideNav({ items }) {
  const [active, setActive] = useState(0);
  const wandRef = useRef(null);
  const prev = useRef(0);

  useEffect(() => {
    const els = items.map((it) => document.getElementById(it.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const i = items.findIndex((it) => it.id === e.target.id);
            if (i !== -1) setActive(i);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  // пока палочка летит к новой точке — сыплем искры с её кончика
  useEffect(() => {
    if (prev.current === active) return;
    prev.current = active;
    const start = performance.now();
    let raf;
    const trail = (t) => {
      const el = wandRef.current?.querySelector('.wand__tip');
      if (el) {
        const r = el.getBoundingClientRect();
        emit(r.left + r.width / 2, r.top + r.height / 2, 3, 1.2);
      }
      if (t - start < 750) raf = requestAnimationFrame(trail);
    };
    raf = requestAnimationFrame(trail);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  return (
    <nav className="dot-nav" aria-label="Быстрая навигация">
      <div ref={wandRef} className="dot-nav__wand" style={{ transform: `translateY(${active * 38}px)` }}>
        <Wand />
      </div>
      <ul>
        {items.map((it, i) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className={`dot-nav__dot ${i === active ? 'is-active' : ''}`} aria-label={it.label}>
              <span className="dot-nav__label">{it.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
