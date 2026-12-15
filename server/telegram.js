// Общая логика заявок: валидация + отправка в Telegram.
// Используется и Node-сервером (server/index.js), и функцией Vercel (api/lead.js).

const LIMITS = {
  parentName: 80,
  phone: 30,
  childName: 80,
  childAge: 20,
  tariff: 80,
  comment: 1000,
  utm: 300,
};

const esc = (s) =>
  String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// убираем управляющие символы (кроме перевода строки) и обрезаем длину
const clean = (v, max) =>
  String(v ?? '')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max);

export function validateLead(body) {
  if (!body || typeof body !== 'object') return { error: 'Некорректный запрос' };
  if (body.website) return { spam: true }; // honeypot: поле скрыто от людей, его заполняют только боты

  const lead = {};
  for (const [key, max] of Object.entries(LIMITS)) lead[key] = clean(body[key], max);

  if (lead.parentName.length < 2) return { error: 'Укажите, как к вам обращаться' };
  const digits = lead.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return { error: 'Проверьте номер телефона' };
  if (body.consent !== true) return { error: 'Нужно согласие на обработку персональных данных' };

  return { lead };
}

export function formatLead(lead) {
  const lines = [
    '🦉 <b>Новая заявка — Зимняя сказка в Хогвартсе</b>',
    '',
    `👤 Родитель: ${esc(lead.parentName)}`,
    `📞 Телефон: ${esc(lead.phone)}`,
  ];
  if (lead.childName) lines.push(`🧙 Ребёнок: ${esc(lead.childName)}`);
  if (lead.childAge) lines.push(`🎂 Возраст: ${esc(lead.childAge)}`);
  if (lead.tariff) lines.push(`💰 Тариф: ${esc(lead.tariff)}`);
  if (lead.comment) lines.push('', `💬 ${esc(lead.comment)}`);
  if (lead.utm) lines.push('', `🔗 ${esc(lead.utm)}`);
  lines.push('', `🕐 ${new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Kaliningrad' })}`);
  return lines.join('\n');
}

export async function sendToTelegram(text, env = process.env) {
  const token = env.TELEGRAM_BOT_TOKEN;
  const chatIds = String(env.TELEGRAM_CHAT_ID || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!token || chatIds.length === 0) {
    throw new Error('TELEGRAM_BOT_TOKEN или TELEGRAM_CHAT_ID не заданы в .env');
  }

  const results = await Promise.allSettled(
    chatIds.map(async (chatId) => {
      const payload = { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true };
      if (env.TELEGRAM_THREAD_ID) payload.message_thread_id = Number(env.TELEGRAM_THREAD_ID);
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(`Telegram (${chatId}): ${data.description || res.status}`);
    })
  );

  const failed = results.filter((r) => r.status === 'rejected');
  failed.forEach((r) => console.error(r.reason?.message || r.reason));
  // успех, если заявка дошла хотя бы в одну группу
  if (failed.length === results.length) throw new Error('Не удалось отправить ни в одну группу');
}

export async function processLead(body, env = process.env) {
  const v = validateLead(body);
  if (v.spam) return { status: 200, json: { ok: true } };
  if (v.error) return { status: 400, json: { ok: false, error: v.error } };
  try {
    await sendToTelegram(formatLead(v.lead), env);
    return { status: 200, json: { ok: true } };
  } catch (e) {
    console.error('[lead]', e.message);
    return {
      status: 502,
      json: { ok: false, error: 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.' },
    };
  }
}
