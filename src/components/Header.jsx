import { useEffect, useState } from 'react';
import { menu, site } from '../data.js';
import { Bolt } from './Decor.jsx';
import Icon from './Icons.jsx';

export default function Header({ onBook }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`header ${scrolled ? 'header--scrolled' : ''} ${open ? 'header--open' : ''}`}>
      <div className="container header__inner">
        <a href="#top" className="logo" onClick={close} aria-label="Зимняя сказка в Хогвартсе — наверх">
          <Bolt className="logo__bolt" />
          <span className="logo__text">
            Зимняя сказка
            <small>в Хогвартсе</small>
          </span>
        </a>

        <nav className="nav" aria-label="Разделы сайта">
          {menu.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={close}>
              {n.label}
            </a>
          ))}
          <div className="nav__mobile-extra">
            {site.phones.map((p) => (
              <a key={p.raw} href={`tel:${p.raw}`} className="nav__phone">
                <Icon name="phone" /> {p.label}
              </a>
            ))}
            <button
              type="button"
              className="btn btn--violet btn--block"
              onClick={() => {
                close();
                onBook();
              }}
            >
              Забронировать место
            </button>
          </div>
        </nav>

        <a className="header__phone" href={`tel:${site.phones[0].raw}`}>
          <Icon name="phone" />
          {site.phones[0].label}
        </a>
        <button
          type="button"
          className="btn btn--violet btn--sm header__cta"
          onClick={() => {
            close();
            onBook();
          }}
        >
          Забронировать
        </button>
        <button type="button" className="burger" aria-label="Меню" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
