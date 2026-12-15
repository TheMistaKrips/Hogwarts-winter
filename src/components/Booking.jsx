import { useState } from 'react';
import { site, isEarly, TARIFFS } from '../data.js';
import { Owl, Bolt } from './Decor.jsx';

function getUtm() {
  const p = new URLSearchParams(window.location.search);
  return ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
    .filter((k) => p.get(k))
    .map((k) => `${k}=${p.get(k)}`)
    .join('&');
}

// Маска +7 (XXX) XXX-XX-XX
function formatPhone(digits) {
  if (!digits) return '';
  const d = digits.slice(1);
  let out = '+7';
  if (d.length) out += ` (${d.slice(0, 3)}`;
  if (d.length >= 3) out += ')';
  if (d.length > 3) out += ` ${d.slice(3, 6)}`;
  if (d.length > 6) out += `-${d.slice(6, 8)}`;
  if (d.length > 8) out += `-${d.slice(8, 10)}`;
  return out;
}

function normalizeDigits(value, prevValue) {
  let d = value.replace(/\D/g, '');
  // стёрли скобку/дефис — удаляем и цифру перед ней, иначе маска вернёт символ обратно
  if (value.length < prevValue.length && d === prevValue.replace(/\D/g, '')) d = d.slice(0, -1);
  if (!d) return '';
  if (d[0] === '8') d = '7' + d.slice(1);
  if (d[0] !== '7') d = '7' + d;
  return d.slice(0, 11);
}

export function BookingForm({ initialTariff, onPolicy }) {
  const options = isEarly() ? [TARIFFS.early, TARIFFS.full] : [TARIFFS.full];
  const [form, setForm] = useState({
    parentName: '',
    phone: '',
    childName: '',
    childAge: '',
    tariff: options.includes(initialTariff) ? initialTariff : options[0],
    comment: '',
    consent: false,
    website: '', // honeypot
  });
  const [status, setStatus] = useState('idle'); // idle | sending | success | error
  const [error, setError] = useState('');

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const onPhone = (e) => {
    const v = e.target.value;
    setForm((f) => ({ ...f, phone: formatPhone(normalizeDigits(v, f.phone)) }));
  };

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (form.parentName.trim().length < 2) return setError('Как к вам обращаться?');
    if (form.phone.replace(/\D/g, '').length < 11) return setError('Проверьте номер телефона');
    if (!form.consent) return setError('Нужно согласие на обработку персональных данных');

    setStatus('sending');
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, utm: getUtm() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось отправить заявку');
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setError(
        err instanceof TypeError
          ? 'Нет соединения с сервером. Попробуйте ещё раз или позвоните нам.'
          : err.message
      );
    }
  }

  if (status === 'success') {
    return (
      <div className="letter">
        <div className="letter__owl" aria-hidden="true">
          <Owl flying />
        </div>
        <h3>Сова уже в пути!</h3>
        <p>
          {form.parentName.trim()}, спасибо за заявку. Мы свяжемся с вами в ближайшее время, чтобы подтвердить
          бронь и рассказать об оплате.
        </p>
        <p className="letter__sign">Ваша команда волшебников</p>
      </div>
    );
  }

  return (
    <form className="booking" onSubmit={submit} noValidate>
      <p className="booking__kicker">
        <Bolt /> {site.dates}
      </p>
      <h3 className="booking__title">Заявка на «Зимнюю сказку»</h3>
      <p className="booking__sub">Оставьте контакты — перезвоним и ответим на все вопросы.</p>

      <div className="field">
        <label htmlFor="f-parent">Ваше имя *</label>
        <input id="f-parent" autoComplete="name" value={form.parentName} onChange={set('parentName')} maxLength={80} placeholder="Мария" />
      </div>
      <div className="field">
        <label htmlFor="f-phone">Телефон *</label>
        <input id="f-phone" type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={onPhone} placeholder="+7 (___) ___-__-__" />
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="f-child">Имя ребёнка</label>
          <input id="f-child" value={form.childName} onChange={set('childName')} maxLength={80} placeholder="Гарри" />
        </div>
        <div className="field field--short">
          <label htmlFor="f-age">Возраст</label>
          <input id="f-age" inputMode="numeric" value={form.childAge} onChange={set('childAge')} maxLength={20} placeholder="11" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="f-tariff">Тариф</label>
        <select id="f-tariff" value={form.tariff} onChange={set('tariff')}>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="f-comment">Комментарий</label>
        <textarea id="f-comment" rows={2} value={form.comment} onChange={set('comment')} maxLength={1000} placeholder="Вопросы, пожелания, сколько детей едет" />
      </div>

      {/* скрытое поле-ловушка для ботов */}
      <input className="hp" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} aria-hidden="true" />

      <label className="consent">
        <input type="checkbox" checked={form.consent} onChange={set('consent')} />
        <span>
          Согласен(на) на обработку персональных данных в соответствии с{' '}
          <button type="button" className="link" onClick={onPolicy}>
            политикой
          </button>
        </span>
      </label>

      {error && (
        <div className="form-error" role="alert">
          {error}
          {status === 'error' && (
            <span className="form-error__phones">
              {site.phones.map((p) => (
                <a key={p.raw} href={`tel:${p.raw}`}>
                  {p.label}
                </a>
              ))}
            </span>
          )}
        </div>
      )}

      <button type="submit" className="btn btn--burgundy btn--block" disabled={status === 'sending'}>
        {status === 'sending' ? 'Отправляем сову…' : 'Отправить заявку'}
      </button>
    </form>
  );
}

export function Policy() {
  return (
    <div className="policy">
      <h3>Политика обработки персональных данных</h3>
      <p>
        Оператор персональных данных: {site.operator}. Оставляя заявку на сайте, вы даёте согласие на обработку
        указанных вами данных (имя, телефон, имя и возраст ребёнка, комментарий) в соответствии с Федеральным
        законом № 152-ФЗ «О персональных данных».
      </p>
      <p>
        Цель обработки — связаться с вами по заявке, проконсультировать и оформить участие ребёнка в смене. Данные
        не передаются третьим лицам, кроме случаев, предусмотренных законом.
      </p>
      <p>
        Согласие действует до достижения цели обработки или до его отзыва. Отозвать согласие можно, позвонив по
        телефону {site.phones[0].label}.
      </p>
    </div>
  );
}
