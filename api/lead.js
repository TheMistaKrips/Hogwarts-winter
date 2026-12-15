// Serverless-функция для деплоя на Vercel (вместо server/index.js).
// Переменные TELEGRAM_BOT_TOKEN и TELEGRAM_CHAT_ID задаются в настройках проекта Vercel.
import { processLead } from '../server/telegram.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  const r = await processLead(body, process.env);
  res.status(r.status).json(r.json);
}
