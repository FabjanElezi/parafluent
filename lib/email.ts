import 'server-only';

type Attachment = { filename: string; content: string /* base64 */; contentType?: string };
type SendOpts = { to: string[]; subject: string; html: string; text?: string; replyTo?: string; attachments?: Attachment[] };

/**
 * Sends one email through Resend (free plan). Optional: does nothing without RESEND_API_KEY,
 * and never throws, so it can't break a booking.
 */
export async function sendEmail(o: SendOpts): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key || o.to.length === 0) return false;
  // Until parafluent.me is verified in Resend, only onboarding@resend.dev works as sender.
  const from = process.env.BOOKING_EMAIL_FROM || 'ParaFluent <onboarding@resend.dev>';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from, to: o.to, subject: o.subject, html: o.html,
        ...(o.text ? { text: o.text } : {}),
        ...(o.replyTo ? { reply_to: o.replyTo } : {}),
        ...(o.attachments?.length ? { attachments: o.attachments.map((a) => ({ filename: a.filename, content: a.content, content_type: a.contentType })) } : {}),
      }),
      signal: ctrl.signal,
    });
    if (!r.ok) console.error('[email] send failed with status', r.status, await r.text().catch(() => ''));
    return r.ok;
  } catch (e) {
    console.error('[email] send error:', e instanceof Error ? e.message : e);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/** Viktoriia's address(es) for booking notices (BOOKING_EMAIL_TO, comma-separated). */
export function ownerEmails(): string[] {
  return (process.env.BOOKING_EMAIL_TO || '').split(',').map((s) => s.trim()).filter(Boolean);
}

/** Notice to Viktoriia about a new booking. */
export async function notifyEmail(opts: { subject: string; html: string; replyTo?: string }): Promise<boolean> {
  return sendEmail({ to: ownerEmails(), ...opts });
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Plain text → simple, safe email HTML (paragraphs, line breaks, clickable links). */
export function textToEmailHtml(text: string, heading: string): string {
  const paras = text.split(/\n{2,}/).map((p) =>
    `<p style="margin:0 0 14px">${esc(p).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" style="color:#2F5E9E">${u}</a>`).replace(/\n/g, '<br>')}</p>`).join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#1B2A3A;max-width:560px">`
    + `<p style="margin:0 0 18px;font-size:22px;font-weight:bold;color:#1F3A5F">Para<span style="color:#2F5E9E">Fluent</span></p>`
    + `<p style="margin:0 0 16px;font-weight:bold;color:#2F5E9E">${esc(heading)}</p>${paras}</div>`;
}
