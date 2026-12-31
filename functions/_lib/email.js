// Transactional email via Resend's HTTP API (plain fetch, works on the
// Workers runtime). Kept to one function so the provider is easy to swap.
//
// Booking emails to the customer / photographer pass `log`, and the outcome is
// recorded in email_log (shown on the ops booking card). When an email to the
// customer can't be sent, ops is told by email too. Recording never breaks the
// send itself (e.g. before supabase/schema.sql's email_log part has been run).
import { restInsert } from './supabaseAdmin.js';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const DEFAULT_FROM = 'PhotoMatch <no-reply@photo-match.jp>';
const REPLY_TO = 'info.photomatch@gmail.com';
const OPS_CONTACT = 'info.photomatch@gmail.com';

async function resendSend(env, { to, subject, text, attachments, replyTo, idempotencyKey }) {
  if (!env.RESEND_API_KEY) {
    // Lets the site deploy before email is configured without breaking the
    // payment/cancel flows that call this.
    console.warn('RESEND_API_KEY is not set; skipping email:', subject);
    return { skipped: true };
  }
  const res = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
    body: JSON.stringify({
      from: env.EMAIL_FROM || DEFAULT_FROM, to: [to], reply_to: replyTo || REPLY_TO, subject, text,
      ...(attachments && attachments.length ? { attachments } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return res.json();
}

async function recordEmail(env, log, subject, status, { error = null, providerId = null } = {}) {
  try {
    await restInsert(env, 'email_log', {
      booking_id: log.booking_id || null,
      kind: log.kind,
      recipient_role: log.role,
      status,
      subject: String(subject || '').slice(0, 300),
      error: error ? String(error).slice(0, 500) : null,
      provider_id: providerId,
    });
  } catch (err) {
    console.error('email_log insert failed (has the email_log part of supabase/schema.sql been run?)', err);
  }
}

async function alertOpsCustomerEmailFailed(env, log, subject, err) {
  try {
    await resendSend(env, {
      to: env.OPS_EMAIL || OPS_CONTACT,
      subject: '【PhotoMatch運営】お客様へのメールが送れませんでした',
      text: `お客様へのメールの送信に失敗しました。必要に応じて、メッセージや電話でお客様に連絡してください。\n\n予約ID：${log.booking_id || '-'}\n種類：${log.kind}\n件名：${subject}\nエラー：${String((err && err.message) || err).slice(0, 300)}\n`,
    });
  } catch (e) {
    console.error('ops alert for a failed customer email also failed', e);
  }
}

// attachments: optional [{ filename, content (base64), content_type }].
// replyTo: optional reply-to address (default: the ops inbox).
// idempotencyKey: optional — Resend sends one email per key within 24 hours, however often it's asked.
// log: optional { booking_id, kind, role: 'customer' | 'photographer' } — record the outcome in email_log.
export async function sendEmail(env, { log, ...message }) {
  try {
    const result = await resendSend(env, message);
    if (log) await recordEmail(env, log, message.subject, result && result.skipped ? 'skipped' : 'sent', { providerId: (result && result.id) || null });
    return result;
  } catch (err) {
    if (log) {
      await recordEmail(env, log, message.subject, 'failed', { error: err && err.message });
      if (log.role === 'customer') await alertOpsCustomerEmailFailed(env, log, message.subject, err);
    }
    throw err;
  }
}
