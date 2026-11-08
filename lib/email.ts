import 'server-only';

/**
 * Sends Viktoriia an email about a new booking through Resend (free plan: 3,000 emails/month).
 * Optional: does nothing when RESEND_API_KEY or BOOKING_EMAIL_TO is missing, and never throws,
 * so it can't break a booking.
 */
export async function notifyEmail(opts: { subject: string; html: string; replyTo?: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.BOOKING_EMAIL_TO;
  if (!key || !to) return false;
  // Until parafluent.me is verified in Resend, only onboarding@resend.dev works as sender
  // (and it can only send to the email the Resend account was created with).
  const from = process.env.BOOKING_EMAIL_FROM || 'ParaFluent <onboarding@resend.dev>';
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: to.split(',').map((s) => s.trim()).filter(Boolean),
        subject: opts.subject,
        html: opts.html,
        ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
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
