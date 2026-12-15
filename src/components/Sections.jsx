import { useCallback, useEffect, useState } from 'react';
import Reveal, { SectionTitle } from './Reveal.jsx';
import Photo from './Photo.jsx';
import Modal from './Modal.jsx';
import Icon from './Icons.jsx';
import { Bolt, FirBranch, Owl } from './Decor.jsx';
import { galleryImages } from '../images.js';
import { site, isEarly, formatPrice, TARIFFS, features, events, living, food, included, faq } from '../data.js';

/* ---------- О смене ---------- */
export function About() {
  return (
    <section className="section section--white" id="about">
      <div className="container about">
        <div className="about__text">
          <SectionTitle kicker="О смене" align="left">
            Настоящая неделя <em>вне города</em>
          </SectionTitle>
          <Reveal as="p" className="lead">
            Камин и костры, лес и приключения, горячее зельеварение, игры и конкурсы, вечерние разговоры по душам
            и та самая атмосфера Хогвартса, ради которой дети хотят возвращаться снова.
          </Reveal>
          <Reveal as="blockquote" className="quote" delay={100}>
            <Bolt className="quote__bolt" />
            Никакой скучной «программы по расписанию». Каждый день — новая глава одной большой истории.
          </Reveal>
          <Reveal className="about__facts" delay={180}>
            <div>
              <b>6</b>
              <span>дней волшебства</span>
            </div>
            <div>
              <b>4</b>
              <span>приёма пищи в день</span>
            </div>
            <div>
              <b>2</b>
              <span>места в номере</span>
            </div>
          </Reveal>
        </div>
        <Reveal className="about__photos" delay={150}>
          <div className="frame frame--a">
            <Photo name="fireplace" alt="Посиделки у камина" />
          </div>
          <div className="frame frame--b">
            <Photo name="bonfire" alt="Вечер у костра" />
          </div>
          <span className="about__spark about__spark--1">✦</span>
          <span className="about__spark about__spark--2">✦</span>
        </Reveal>
      </div>

      <div className="container features">
        {features.map((f, i) => (
          <Reveal key={f.title} className="feature" delay={i * 70}>
            <span className="feature__icon">
              <Icon name={f.icon} />
            </span>
            <h3>{f.title}</h3>
            <p>{f.text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- Ключевые события (тёмная секция) ---------- */
export function Events() {
  return (
    <section className="section section--night" id="events">
      <div className="stars-bg" aria-hidden="true" />
      <div className="container">
        <SectionTitle kicker="Ключевые события" light>
          Шесть дней <em>волшебства</em>
        </SectionTitle>
        <div className="events">
          {events.map((e, i) => (
            <Reveal key={e.title} className="event" delay={i * 90}>
              <div className="event__media">
                <Photo name={e.photo} alt={e.title} />
                <span className="event__num">0{i + 1}</span>
              </div>
              <div className="event__body">
                <span className="event__icon">
                  <Icon name={e.icon} />
                </span>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Дом лесника ---------- */
export function Venue() {
  return (
    <section className="section section--lavender" id="venue">
      <div className="container">
        <SectionTitle kicker="Где живём">
          «Дом лесника» — место, где <em>магия леса</em> оживает
        </SectionTitle>
        <div className="venue">
          <Reveal className="venue__gallery">
            <Photo name="lodge" alt="Отель «Дом лесника»" className="venue__main" />
            <Photo name="forest" alt="Зимний лес" />
            <Photo name="room" alt="Номер" />
            <Photo name="dining" alt="Столовая" />
          </Reveal>
          <Reveal className="venue__text" delay={120}>
            <p className="lead">
              На окраине Полесска, в сердце древнего леса, скрыт уютный отель, словно вырезанный из сказок
              Хогвартса. Здесь царит тишина, шепчет ветер, а поблизости свободно гуляют грациозные олени — верные
              хранители спокойствия.
            </p>
            <div className="venue__lists">
              <div className="venue__card">
                <h3>
                  <Icon name="home" /> Проживание
                </h3>
                <ul className="list-bolt">
                  {living.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <div className="venue__card">
                <h3>
                  <Icon name="food" /> Питание
                </h3>
                <ul className="list-bolt">
                  {food.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
            <a className="btn btn--outline" href={site.hotelUrl} target="_blank" rel="noopener noreferrer">
              Портал Дома лесника ↗
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- Таймер спеццены ---------- */
function Countdown({ to }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, target - now);
  const parts = [
    [Math.floor(diff / 864e5), 'дней'],
    [Math.floor((diff / 36e5) % 24), 'часов'],
    [Math.floor((diff / 6e4) % 60), 'минут'],
    [Math.floor((diff / 1e3) % 60), 'секунд'],
  ];
  return (
    <div className="countdown" aria-label="До конца спеццены">
      {parts.map(([v, l]) => (
        <span key={l} className="countdown__cell">
          <b>{String(v).padStart(2, '0')}</b>
          <small>{l}</small>
        </span>
      ))}
    </div>
  );
}

/* ---------- Стоимость ---------- */
export function Pricing({ onBook }) {
  const early = isEarly();
  return (
    <section className="section section--white section--pricing" id="price">
      <FirBranch className="section-fir section-fir--l" />
      <FirBranch className="section-fir section-fir--r" flip />
      <div className="container">
        <SectionTitle kicker="Стоимость">
          Волшебная <em>цена</em>
        </SectionTitle>
        <div className="prices">
          <Reveal className={`price-card price-card--featured ${early ? '' : 'price-card--off'}`}>
            {early && <span className="price-card__badge">Выгода {formatPrice(site.priceFull - site.priceEarly)}</span>}
            <p className="price-card__name">Спеццена</p>
            <p className="price-card__value">{formatPrice(site.priceEarly)}</p>
            <p className="price-card__note">при оплате {site.earlyDeadlineText}</p>
            {early ? (
              <>
                <p className="price-card__timer-label">До конца спеццены осталось</p>
                <Countdown to={site.earlyDeadline} />
              </>
            ) : (
              <p className="price-card__ended">Срок спеццены истёк</p>
            )}
            <button type="button" className="btn btn--yellow btn--block" disabled={!early} onClick={() => onBook(TARIFFS.early)}>
              Забронировать по спеццене
            </button>
          </Reveal>

          <Reveal className="price-card" delay={120}>
            <p className="price-card__name">Для новых волшебников</p>
            <p className="price-card__value">{formatPrice(site.priceFull)}</p>
            <p className="price-card__note">стоимость смены «всё включено»</p>
            <ul className="price-card__list">
              {included.map((t) => (
                <li key={t}>
                  <Icon name="check" /> {t}
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn--violet btn--block" onClick={() => onBook(TARIFFS.full)}>
              Оставить заявку
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- Трансфер: волшебный билет ---------- */
export function Transfer() {
  const d = site.departure;
  return (
    <section className="section section--lavender" id="transfer">
      <div className="container">
        <SectionTitle kicker="Трансфер">
          Туда и обратно — <em>уже включено</em>
        </SectionTitle>
        <Reveal className="ticket">
          <div className="ticket__main">
            <div className="ticket__head">
              <span className="ticket__brand">
                <Bolt /> Волшебный экспресс
              </span>
              <span className="ticket__type">Билет волшебника</span>
            </div>
            <div className="ticket__route">
              <div>
                <small>Отправление</small>
                <b>{d.name}</b>
                <span>{d.address}</span>
                <span className="ticket__muted">{d.note}</span>
              </div>
              <div className="ticket__arrow" aria-hidden="true">
                <Icon name="bus" />
                <span />
              </div>
              <div>
                <small>Прибытие</small>
                <b>«Дом лесника»</b>
                <span>Полесск, Калининградская обл.</span>
              </div>
            </div>
            <div className="ticket__row">
              <div>
                <small>Даты</small>
                <b>{site.dates}</b>
              </div>
              <div>
                <small>Стоимость</small>
                <b>Включено</b>
              </div>
              <div>
                <small>Направление</small>
                <b>Туда и обратно</b>
              </div>
            </div>
          </div>
          <div className="ticket__stub">
            <div className="ticket__barcode" aria-hidden="true" />
            <a className="btn btn--yellow btn--sm" href={d.mapUrl} target="_blank" rel="noopener noreferrer">
              <Icon name="pin" /> На карте
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Галерея + лайтбокс ---------- */
export function Gallery() {
  const items = galleryImages.length
    ? galleryImages
    : Array.from({ length: 6 }, (_, i) => ({ name: `gallery${i + 1}`, url: null }));
  const [index, setIndex] = useState(-1);
  const close = useCallback(() => setIndex(-1), []);
  const real = galleryImages.length > 0;

  useEffect(() => {
    if (index < 0) return;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % items.length);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + items.length) % items.length);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [index, items.length]);

  return (
    <section className="section section--night" id="gallery">
      <div className="stars-bg" aria-hidden="true" />
      <div className="container">
        <SectionTitle kicker="Колдографии" light>
          Как это <em>было</em>
        </SectionTitle>
        <div className="gallery">
          {items.map((img, i) => (
            <Reveal key={img.name} className="gallery__item" delay={(i % 3) * 80}>
              <button type="button" className="gallery__btn" onClick={() => real && setIndex(i)} aria-label={`Открыть фото ${i + 1}`} disabled={!real}>
                <Photo name={img.name} alt={`Фото ${i + 1}`} />
              </button>
            </Reveal>
          ))}
        </div>
      </div>
      <Modal open={index >= 0} onClose={close} className="modal--lightbox" label="Просмотр фото">
        {index >= 0 && (
          <div className="lightbox">
            <img src={items[index].url} alt={`Фото ${index + 1}`} />
            {items.length > 1 && (
              <>
                <button type="button" className="lightbox__nav lightbox__nav--prev" onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)} aria-label="Предыдущее">
                  ‹
                </button>
                <button type="button" className="lightbox__nav lightbox__nav--next" onClick={() => setIndex((i) => (i + 1) % items.length)} aria-label="Следующее">
                  ›
                </button>
              </>
            )}
            <span className="lightbox__count">
              {index + 1} / {items.length}
            </span>
          </div>
        )}
      </Modal>
    </section>
  );
}

/* ---------- FAQ ---------- */
export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="section section--white" id="faq">
      <div className="container container--narrow">
        <SectionTitle kicker="Вопросы родителей">
          Частые <em>вопросы</em>
        </SectionTitle>
        <div className="faq">
          {faq.map((item, i) => (
            <Reveal key={item.q} className={`faq__item ${open === i ? 'is-open' : ''}`} delay={i * 50}>
              <button type="button" className="faq__q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{item.q}</span>
                <span className="faq__sign" aria-hidden="true" />
              </button>
              <div className="faq__a">
                <div>
                  <p>{item.a}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Финальный призыв ---------- */
export function Contacts({ onBook }) {
  return (
    <section className="section section--night section--cta" id="contacts">
      <div className="stars-bg" aria-hidden="true" />
      <div className="cta__moon" aria-hidden="true" />
      <FirBranch className="section-fir section-fir--l" />
      <FirBranch className="section-fir section-fir--r" flip />
      <div className="container">
        <Reveal className="cta">
          <div className="cta__owl" aria-hidden="true">
            <Owl />
          </div>
          <p className="cta__kicker">Приготовьтесь</p>
          <h2>
            Вас ждут тайны леса, запах хвои и атмосфера, где каждый день <em>наполнен чудесами</em>
          </h2>
          <p className="cta__sub">
            <span>
              <Icon name="calendar" /> {site.dates}
            </span>
            <span>
              <Icon name="pin" /> {site.place}
            </span>
          </p>
          <button type="button" className="btn btn--yellow btn--lg" onClick={() => onBook()}>
            Забронировать место
          </button>
          <div className="cta__phones">
            {site.phones.map((p) => (
              <a key={p.raw} href={`tel:${p.raw}`}>
                <Icon name="phone" /> {p.label}
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer({ onPolicy }) {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <p className="footer__brand">
            <Bolt /> {site.brand}
          </p>
          <p className="footer__muted">{site.operator}</p>
        </div>
        <div className="footer__links">
          {site.phones.map((p) => (
            <a key={p.raw} href={`tel:${p.raw}`}>
              {p.label}
            </a>
          ))}
          <button type="button" className="link" onClick={onPolicy}>
            Политика обработки персональных данных
          </button>
        </div>
        <p className="footer__muted footer__copy">© {new Date().getFullYear()} · Зимняя сказка в Хогвартсе</p>
      </div>
    </footer>
  );
}

/* ---------- Плашка «Забронировать» на мобильных ---------- */
export function MobileCta({ onBook }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const early = isEarly();
  return (
    <div className={`mobile-cta ${show ? 'is-shown' : ''}`}>
      <div>
        <b>{formatPrice(early ? site.priceEarly : site.priceFull)}</b>
        <small>{early ? `при оплате ${site.earlyDeadlineText}` : 'всё включено'}</small>
      </div>
      <button type="button" className="btn btn--violet btn--sm" onClick={() => onBook()}>
        Забронировать
      </button>
    </div>
  );
}
