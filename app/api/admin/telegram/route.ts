import { query } from '@/lib/db';
import { adminHandler, fail, readJson } from '@/lib/admin-api';
import { latestBotChat, sendTelegram, telegramChat, telegramTokenSet } from '@/lib/telegram';

/** { action: 'connect' | 'test' | 'disconnect' } */
export async function POST(req: Request) {
  return adminHandler(async () => {
    const b = await readJson<{ action?: string }>(req);
    if (!telegramTokenSet()) return fail('no_token', 400);
    if (b?.action === 'connect') {
      const chat = await latestBotChat();
      if (!chat) return fail('no_chat', 404);
      await query(
        `INSERT INTO site_settings (key, value, updated_at) VALUES ('telegram_chat', $1::jsonb, now())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`, [JSON.stringify(chat)]);
      const ok = await sendTelegram(chat.id, '✅ <b>ParaFluent</b>: Telegram підключено. Сюди будуть приходити нові записи на пробний урок.');
      return Response.json({ ok, chat });
    }
    if (b?.action === 'test') {
      const chat = await telegramChat();
      if (!chat) return fail('no_chat', 404);
      const ok = await sendTelegram(chat.id, '🔔 <b>ParaFluent</b>: тестове повідомлення. Усе працює!');
      return ok ? Response.json({ ok }) : fail('send_failed', 502);
    }
    if (b?.action === 'disconnect') {
      await query(`DELETE FROM site_settings WHERE key = 'telegram_chat'`);
      return Response.json({ ok: true });
    }
    return fail('Unknown action');
  });
}
