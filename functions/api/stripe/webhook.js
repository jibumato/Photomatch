// POST /api/stripe/webhook
// Registered in the Stripe dashboard against this URL, subscribed to
// checkout.session.completed, checkout.session.async_payment_succeeded,
// checkout.session.async_payment_failed, checkout.session.expired,
// charge.refunded, charge.dispute.created and charge.dispute.closed.
// 支払いがその場で終わらない支払い方法（PayPay など、Stripe が「後で結果を知らせる」もの）は、
// completed の時点では payment_status が 'unpaid' のことがある。そのときは
// async_payment_succeeded（＝支払い完了）で同じ処理をし、async_payment_failed は期限切れと同じに扱う。
// Finalizing the booking here — rather than trusting the browser's redirect
// back to success_url — is what actually confirms payment; a customer
// closing the tab after paying must not leave the booking unpaid.
import { verifyStripeSignature, stripe } from '../../_lib/stripe.js';
import { restSelect, restUpdate } from '../../_lib/supabaseAdmin.js';
import { notifyBooking, notifyOps, notifyAddon } from '../../_lib/notifications.js';
import { refundBooking, refundAddon } from '../../_lib/refund.js';
import { applyPaidAddon } from '../../_lib/addons.js';

export async function onRequestPost({ request, env }) {
  const payload = await request.text();
  const signature = request.headers.get('Stripe-Signature');

  try {
    await verifyStripeSignature(payload, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Stripe webhook signature verification failed', err);
    return new Response('invalid signature', { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(payload);
  } catch (err) {
    return new Response('invalid payload', { status: 400 });
  }

  try {
    const paidEvent = event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded';
    if (paidEvent && event.data.object.metadata && event.data.object.metadata.addon_id) {
      // 当日・撮影後のオプション追加（booking_addons）の支払い。
      const session = event.data.object;
      if (session.payment_status === 'paid') await handleAddonPaid(env, session, new URL(request.url).origin);
    } else if (paidEvent) {
      const session = event.data.object;
      const bookingId = session.metadata && session.metadata.booking_id;
      if (bookingId && session.payment_status === 'paid') {
        let chargeId = null;
        let paymentMethod = null; // 'card' | 'paypay'（確定メールの「お支払い方法」に出す）
        if (session.payment_intent) {
          const paymentIntent = await stripe.paymentIntents.retrieve(env, session.payment_intent, {
            expand: ['latest_charge'],
          });
          chargeId = typeof paymentIntent.latest_charge === 'string'
            ? paymentIntent.latest_charge
            : (paymentIntent.latest_charge && paymentIntent.latest_charge.id) || null;
          const details = paymentIntent.latest_charge && typeof paymentIntent.latest_charge === 'object' && paymentIntent.latest_charge.payment_method_details;
          paymentMethod = (details && details.type) || null;
        }
        const origin = new URL(request.url).origin;
        const [booking] = await restSelect(env, 'bookings', { id: `eq.${bookingId}`, select: '*' });
        if (!booking) {
          console.error('Stripe webhook: paid session for an unknown booking', bookingId);
        } else if (booking.status === 'pending_payment') {
          // Normal case — unless the slot was taken by someone else in the
          // meantime (checkout pages are closed after CHECKOUT_EXPIRES_MIN and the
          // slot is only given back later, so this is rare). Then the late
          // payer gets everything back instead of a double-booked slot.
          const clash = await findClash(env, booking);
          if (clash) {
            await cancelAndRefundInFull(env, booking, { paymentIntent: session.payment_intent, chargeId, reason: `同じ枠（${clash.start_time.slice(0, 5)}〜${clash.end_time.slice(0, 5)}）がすでに埋まっていたため`, origin });
          } else {
            // Conditional on pending_payment: Stripe may deliver this event more
            // than once, and only the delivery that actually flips the booking
            // to paid should send the confirmation emails.
            const updated = await restUpdate(env, 'bookings', { id: `eq.${bookingId}`, status: 'eq.pending_payment' }, {
              status: 'paid',
              stripe_payment_intent_id: session.payment_intent || null,
              stripe_charge_id: chargeId,
            });
            if (updated.length) {
              await notifyBooking(env, bookingId, 'confirmed', origin, { paymentMethod });
            }
          }
        } else if (booking.status === 'canceled' && !booking.stripe_payment_intent_id) {
          // Paid after the booking was canceled (e.g. the customer canceled
          // while paying). No payment id on record yet = not refunded yet.
          await cancelAndRefundInFull(env, booking, { paymentIntent: session.payment_intent, chargeId, reason: 'キャンセル済みの予約に対して決済が完了したため', origin });
        }
        // Otherwise: a repeated delivery for a booking already handled.
      }
    } else if (event.type === 'charge.refunded') {
      await handleRefunded(env, event.data.object, new URL(request.url).origin);
    } else if (event.type === 'charge.dispute.created' || event.type === 'charge.dispute.closed') {
      await handleDispute(env, event.type, event.data.object, new URL(request.url).origin);
    } else if (event.type === 'checkout.session.expired' || event.type === 'checkout.session.async_payment_failed') {
      // Free the slot immediately instead of waiting for the 20-minute
      // pending_payment staleness window in the booking_slots view.
      const session = event.data.object;
      const bookingId = session.metadata && session.metadata.booking_id;
      const addonId = session.metadata && session.metadata.addon_id;
      if (bookingId) {
        await restUpdate(env, 'bookings', { id: `eq.${bookingId}`, status: 'eq.pending_payment' }, { status: 'canceled' });
      } else if (addonId) {
        await restUpdate(env, 'booking_addons', { id: `eq.${addonId}`, status: 'eq.pending_payment' }, { status: 'canceled' });
      }
    }
  } catch (err) {
    console.error('Stripe webhook handling failed', err);
    // Returning 500 makes Stripe retry the webhook later.
    return new Response('internal error', { status: 500 });
  }

  return new Response(JSON.stringify({ received: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

const timeToMinutes = (t) => { const [h, m] = t.slice(0, 5).split(':').map(Number); return h * 60 + m; };

// Another confirmed booking of the same photographer overlapping this one.
async function findClash(env, booking) {
  const others = await restSelect(env, 'bookings', {
    photographer_id: `eq.${booking.photographer_id}`,
    booking_date: `eq.${booking.booking_date}`,
    status: 'in.(paid,confirmed,requested,completed)',
    select: 'id,start_time,end_time',
  });
  const start = timeToMinutes(booking.start_time);
  const end = timeToMinutes(booking.end_time);
  return others.find((o) => o.id !== booking.id && start < timeToMinutes(o.end_time) && end > timeToMinutes(o.start_time)) || null;
}

// The payment can't become a (valid) booking: record it, refund all of it, tell ops.
async function cancelAndRefundInFull(env, booking, { paymentIntent, chargeId, reason, origin }) {
  const patch = {
    status: 'canceled',
    cancel_reason: 'system',
    canceled_at: new Date().toISOString(),
    cancel_fee: 0,
    refund_amount: booking.total_price,
    refund_status: 'pending',
    photographer_cancel_comp: 0,
    stripe_payment_intent_id: paymentIntent || null,
    stripe_charge_id: chargeId,
  };
  // Conditional on the state we read, so a repeated delivery does nothing twice.
  const updated = await restUpdate(env, 'bookings', { id: `eq.${booking.id}`, status: `eq.${booking.status}` }, patch);
  if (!updated.length) return;
  const refundStatus = await refundBooking(env, { ...booking, ...patch }, booking.total_price);
  await notifyOps(
    env,
    `決済を取り消して全額返金しました${refundStatus === 'failed' ? '・要返金対応' : ''}`,
    `予約ID：${booking.id}\n依頼者：${booking.customer_name || '-'}（${booking.customer_contact || '-'}）\n日時：${booking.booking_date} ${booking.start_time.slice(0, 5)}〜\n金額：¥${booking.total_price.toLocaleString()}\n理由：${reason}\n返金：${refundStatus === 'succeeded' ? '自動返金済み' : refundStatus === 'failed' ? '自動返金に失敗しました。Stripeの管理画面から手動で返金してください' : '処理中'}\n\nお客様には、お手数ですがメールなどでご連絡ください。`,
    origin,
  );
}

async function chargeIdOf(env, paymentIntentId) {
  if (!paymentIntentId) return null;
  const paymentIntent = await stripe.paymentIntents.retrieve(env, paymentIntentId, { expand: ['latest_charge'] });
  return typeof paymentIntent.latest_charge === 'string'
    ? paymentIntent.latest_charge
    : (paymentIntent.latest_charge && paymentIntent.latest_charge.id) || null;
}

// オプション追加の支払いが済んだ：記録して、予約に反映し、関係者に知らせる。
// 予約がキャンセル済みなどで反映できないときは、追加分を全額返金して運営に知らせる。
async function handleAddonPaid(env, session, origin) {
  const addonId = session.metadata.addon_id;
  const [addon] = await restSelect(env, 'booking_addons', { id: `eq.${addonId}`, select: '*' });
  if (!addon) { console.error('Stripe webhook: paid session for an unknown add-on', addonId); return; }
  const paid = {
    status: 'paid',
    stripe_payment_intent_id: session.payment_intent || null,
    stripe_charge_id: await chargeIdOf(env, session.payment_intent),
    paid_at: addon.paid_at || new Date().toISOString(),
  };
  // 期限切れ（canceled）にした後に支払いが完了することもあるので、どちらからでも paid にする。
  if (addon.status !== 'paid') {
    await restUpdate(env, 'booking_addons', { id: `eq.${addon.id}`, status: `eq.${addon.status}` }, paid);
  }
  const current = { ...addon, ...paid };
  const [booking] = await restSelect(env, 'bookings', { id: `eq.${addon.booking_id}`, select: '*' });
  const result = booking ? await applyPaidAddon(env, current, booking) : { refund: true };
  if (result.refund) {
    let refunded = 0;
    try { refunded = await refundAddon(env, current, current.amount, 'addon-void'); } catch (err) { console.error('addon refund failed', addon.id, err); }
    await notifyOps(
      env,
      `オプション追加の決済を全額返金しました${refunded < current.amount ? '・要返金対応' : ''}`,
      `追加ID：${addon.id}\n予約ID：${addon.booking_id}\n金額：¥${current.amount.toLocaleString()}\n理由：予約がキャンセル済みのため、追加を反映できませんでした\n返金：${refunded >= current.amount ? '自動返金済み' : '自動返金に失敗しました。Stripeの管理画面から手動で返金してください'}`,
      origin,
    );
    return;
  }
  if (result.applied) await notifyAddon(env, result.booking, current, origin, { clash: result.clash });
}

// The booking a payment belongs to: the booking's own payment, or an add-on payment (booking_addons).
async function bookingForPayment(env, paymentIntent) {
  if (!paymentIntent) return null;
  const [booking] = await restSelect(env, 'bookings', { stripe_payment_intent_id: `eq.${paymentIntent}`, select: '*' });
  if (booking) return booking;
  let addon = null;
  try {
    [addon] = await restSelect(env, 'booking_addons', { stripe_payment_intent_id: `eq.${paymentIntent}`, select: '*' });
  } catch (err) { /* booking_addons not created yet */ }
  if (!addon) return null;
  const [parent] = await restSelect(env, 'bookings', { id: `eq.${addon.booking_id}`, select: '*' });
  return parent ? { ...parent, _addon: addon } : null;
}

// A refund happened — through the app (already recorded) or by hand in the
// Stripe dashboard. Keep the DB in step with Stripe: record the refunded
// total, and if money went back on a booking that is still active, hold the
// photographer payout until ops has looked at it.
async function handleRefunded(env, charge, origin) {
  const found = await bookingForPayment(env, charge.payment_intent);
  if (!found) return;
  const { _addon: addon, ...booking } = found;
  // 予約の決済の返金額は bookings.stripe_refunded_total、追加分の決済は booking_addons.refunded_amount
  // に記録し、判断には全部の合計を使う。
  const patch = {};
  if (addon) {
    await restUpdate(env, 'booking_addons', { id: `eq.${addon.id}` }, { refunded_amount: charge.amount_refunded || 0 });
  } else {
    patch.stripe_refunded_total = charge.amount_refunded || 0;
  }
  let addonRefunds = 0;
  try {
    const rows = await restSelect(env, 'booking_addons', { booking_id: `eq.${booking.id}`, select: 'refunded_amount' });
    addonRefunds = rows.reduce((n, r) => n + (r.refunded_amount || 0), 0);
  } catch (err) { /* booking_addons not created yet */ }
  const refunded = (addon ? booking.stripe_refunded_total || 0 : patch.stripe_refunded_total) + addonRefunds;
  // A refund that failed in the app and was then done by hand in Stripe.
  if (booking.status === 'canceled' && ['failed', 'pending'].includes(booking.refund_status) && refunded >= (booking.refund_amount || 0)) {
    patch.refund_status = 'succeeded';
  }
  const activeRefund = booking.status !== 'canceled' && refunded > 0 && booking.payout_status !== 'released';
  if (activeRefund && !booking.payout_hold) {
    patch.payout_hold = true;
    patch.payout_hold_reason = `Stripeで返金（¥${refunded.toLocaleString()}）があったため`;
  }
  if (Object.keys(patch).length) await restUpdate(env, 'bookings', { id: `eq.${booking.id}` }, patch);
  if (activeRefund) {
    await notifyOps(
      env,
      '【要確認】Stripeで返金がありました（予約は有効のまま）',
      `予約ID：${booking.id}\n日時：${booking.booking_date} ${booking.start_time.slice(0, 5)}〜\n依頼者：${booking.customer_name || '-'}\n返金済み合計：¥${refunded.toLocaleString()}（支払い ¥${booking.total_price.toLocaleString()}）\n\nこの予約のカメラマンへの送金を保留にしました。予約をキャンセルするか、送金額を確認してから、運営画面「予約の管理」で保留を解除してください。`,
      origin,
    );
  }
}

// Chargebacks: hold the payout while a dispute is open; tell ops either way.
async function handleDispute(env, type, dispute, origin) {
  const booking = await bookingForPayment(env, dispute.payment_intent);
  if (!booking) return;
  if (type === 'charge.dispute.created') {
    if (booking.payout_status !== 'released') {
      await restUpdate(env, 'bookings', { id: `eq.${booking.id}` }, { payout_hold: true, payout_hold_reason: 'チャージバック（不審請求の申し立て）が発生したため' });
    }
    await notifyOps(
      env,
      '【要対応】チャージバック（不審請求の申し立て）が発生しました',
      `予約ID：${booking.id}\n日時：${booking.booking_date} ${booking.start_time.slice(0, 5)}〜\n依頼者：${booking.customer_name || '-'}（${booking.customer_contact || '-'}）\n金額：¥${(dispute.amount || 0).toLocaleString()}\n理由：${dispute.reason || '-'}\n\n${booking.payout_status === 'released' ? 'この予約のカメラマンへの送金は、すでに済んでいます。' : 'カメラマンへの送金を保留にしました。'}Stripeの管理画面で、期限までに証拠を提出してください。`,
      origin,
    );
  } else {
    await notifyOps(
      env,
      `チャージバックが終了しました（${dispute.status === 'won' ? '勝訴：売上は戻りました' : '敗訴：返金扱い'}）`,
      `予約ID：${booking.id}\n日時：${booking.booking_date} ${booking.start_time.slice(0, 5)}〜\n\n${dispute.status === 'won' ? '運営画面「予約の管理」で、送金の保留を解除できます。' : '送金の保留は解除されていません。カメラマンへの支払いの扱いを決めてください。'}`,
      origin,
    );
  }
}
