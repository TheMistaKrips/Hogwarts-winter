import { useEffect, useRef } from 'react';
import { getImage } from '../images.js';
import { site, isEarly, formatPrice } from '../data.js';
import { CastleScene, FirBranch, Owl, Bolt } from './Decor.jsx';
import Icon from './Icons.jsx';

// Небо на canvas: мерцающие звёзды, снег и золотая пыль. Засыпает, когда hero не виден.
function Sky() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, stars = [], snow = [], dust = [], raf = 0, inView = true, t = 0;

    const mkSnow = (any) => ({
      x: Math.random() * w,
      y: any ? Math.random() * h : -6,
      r: Math.random() * 2.2 + 0.6,
      s: Math.random() * 0.5 + 0.3,
      d: Math.random() * 6.28,
      o: Math.random() * 0.5 + 0.4,
    });
    const mkDust = (any) => ({
      x: w * (0.05 + Math.random() * 0.5),
      y: any ? Math.random() * h : h * (0.6 + Math.random() * 0.3),
      r: Math.random() * 1.6 + 0.4,
      s: Math.random() * 0.35 + 0.1,
      d: Math.random() * 6.28,
      life: Math.random(),
    });
    const resize = () => {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const area = (w * h) / 10000;
      stars = Array.from({ length: Math.round(area * 1.1) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.7,
        r: Math.random() * 1.3 + 0.3,
        p: Math.random() * 6.28,
        sp: Math.random() * 0.03 + 0.008,
      }));
      snow = Array.from({ length: Math.round(Math.min(140, w / 9)) }, () => mkSnow(true));
      dust = Array.from({ length: Math.round(Math.min(70, w / 18)) }, () => mkDust(true));
    };
    const draw = () => {
      t++;
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(s.p + t * s.sp));
        ctx.globalAlpha = a;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, 6.28);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd45e';
      for (const d of dust) {
        d.d += 0.02;
        d.y -= d.s;
        d.x += Math.sin(d.d) * 0.3;
        d.life += 0.004;
        if (d.y < h * 0.15 || d.life > 1) Object.assign(d, mkDust(false), { life: 0 });
        ctx.globalAlpha = Math.sin(d.life * Math.PI) * 0.9;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, 6.28);
        ctx.fill();
      }
      ctx.fillStyle = '#fff';
      for (const f of snow) {
        f.d += 0.012;
        f.y += f.s + f.r * 0.12;
        f.x += Math.sin(f.d) * 0.35;
        if (f.y > h + 6) Object.assign(f, mkSnow(false));
        ctx.globalAlpha = f.o;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.28);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!still) raf = requestAnimationFrame(draw);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (inView && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      start();
    });

    resize();
    io.observe(canvas);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', start);
    start();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', start);
    };
  }, []);

  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}

export default function Hero({ onBook }) {
  const bg = getImage('hero');
  const early = isEarly();

  return (
    <section className="hero" id="top">
      {bg && <img className="hero__bg" src={bg} alt="" fetchPriority="high" />}
      <div className="hero__aurora" />
      <Sky />
      <CastleScene />

      <div className="candles" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className={`candle candle--${i + 1}`} />
        ))}
      </div>

      <div className="owl-flyer" aria-hidden="true">
        <Owl flying />
      </div>

      <FirBranch className="hero__fir hero__fir--l" />
      <FirBranch className="hero__fir hero__fir--r" flip />

      <div className="container hero__content">
        <p className="hero__kicker">
          <span className="hero__kicker-line" />
          Большие выездные каникулы
          <span className="hero__kicker-line" />
        </p>
        <h1 className="hero__title">
          <span className="hero__title-top">Зимняя сказка</span>
          <span className="hero__title-bottom">
            в Хогвартсе
            <Bolt className="hero__bolt" />
          </span>
        </h1>
        <div className="hero__meta">
          <span>
            <Icon name="calendar" /> {site.dates}
          </span>
          <span>
            <Icon name="pin" /> {site.place}
          </span>
        </div>
        <p className="hero__lead">
          Настоящая неделя вне города: камин и костры, квиддич, Рождественский бал, тайны древнего леса и та
          самая атмосфера Хогвартса, ради которой дети хотят возвращаться снова.
        </p>
        <div className="hero__actions">
          <button type="button" className="btn btn--violet btn--lg" onClick={() => onBook()}>
            Забронировать место
          </button>
          <a className="btn btn--yellow btn--lg" href="#price">
            {early ? `Спеццена ${formatPrice(site.priceEarly)}` : 'Узнать стоимость'}
          </a>
        </div>
        {early && (
          <p className="hero__price">
            при оплате {site.earlyDeadlineText} · <s>{formatPrice(site.priceFull)}</s> · проживание, питание и трансфер включены
          </p>
        )}
      </div>

      <a href="#about" className="hero__scroll" aria-label="Листать вниз">
        <span />
      </a>
    </section>
  );
}
