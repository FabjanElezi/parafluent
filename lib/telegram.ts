import 'server-only';
import { hasDb, query } from './db';

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function telegramTokenSet(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

/** Chat to notify: TELEGRAM_CHAT_ID if set, otherwise the chat connected in /admin → Telegram. */
export async function telegramChat(): Promise<{ id: string; name: string } | null> {
  if (process.env.TELEGRAM_CHAT_ID) return { id: process.env.TELEGRAM_CHAT_ID, name: '' };
  if (!hasDb()) return null;
  try {
    const rows = await query<{ value: { id?: string; name?: string } }>(`SELECT value FROM site_settings WHERE key = 'telegram_chat'`);
    const v = rows[0]?.value;
    return v?.id ? { id: String(v.id), name: v.name ?? '' } : null;
  } catch { return null; }
}

async function tg(method: string, body: Record<string, unknown>) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal,
    });
    const data = await r.json().catch(() => null);
    if (!r.ok) console.error('[telegram]', method, 'failed with status', r.status);
    return data as { ok: boolean; result?: unknown } | null;
  } catch (e) {
    console.error('[telegram]', method, 'error:', e instanceof Error ? e.message : e);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function sendTelegram(chatId: string, html: string): Promise<boolean> {
  const r = await tg('sendMessage', { chat_id: chatId, text: html, parse_mode: 'HTML', disable_web_page_preview: true });
  return Boolean(r?.ok);
}

/** The most recent chat that wrote to the bot (Viktoriia presses Start, then "Connect" in the admin). */
export async function latestBotChat(): Promise<{ id: string; name: string } | null> {
  const r = await tg('getUpdates', { limit: 50, allowed_updates: ['message'] });
  const updates = (r?.ok && Array.isArray(r.result) ? r.result : []) as { message?: { chat?: { id: number; type: string; first_name?: string; last_name?: string; username?: string; title?: string } } }[];
  for (let i = updates.length - 1; i >= 0; i--) {
    const c = updates[i].message?.chat;
    if (c) return { id: String(c.id), name: c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || (c.username ? '@' + c.username : '') };
  }
  return null;
}

/**
 * New-booking message to Viktoriia. Optional: does nothing when there is no bot token or no
 * connected chat, and never throws, so it can't break a booking.
 */
export async function notifyTelegram(html: string): Promise<boolean> {
  if (!telegramTokenSet()) return false;
  const chat = await telegramChat();
  if (!chat) return false;
  return sendTelegram(chat.id, html);
}
