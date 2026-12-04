// Refunds part of a booking's card payment through Stripe and records the
// outcome on the booking. Shared by the customer cancel and the ops no-show
// cancel. Never throws: a failed refund leaves refund_status = 'failed',
// which the ops notification email flags for a manual refund.
//
// A booking can have more than one card payment: the booking itself, plus
// options added on/after the shoot day (booking_addons, each its own
// PaymentIntent). The amount is refunded from the add-on payments first
// (they are option money only), then from the booking's own payment.
import { stripe } from './stripe.js';
import { restSelect, restUpdate } from './supabaseAdmin.js';
import { alreadyRefundedTotal } from '../../js/data.js';

async function paidAddonsOf(env, bookingId) {
  try {
    return await restSelect(env, 'booking_addons', { booking_id: `eq.${bookingId}`, status: 'eq.paid', select: '*', order: 'paid_at.desc' });
  } catch (err) {
    // booking_addons not created yet (supabase/schema.sql not run): no add-ons.
    return [];
  }
}

// How much of this booking's payments was already refunded before the cancel
// (e.g. a partial refund made in the Stripe dashboard). Cancel refunds subtract it.
export async function priorRefunded(env, booking) {
  return alreadyRefundedTotal(booking, await paidAddonsOf(env, booking.id));
}

// Refunds up to `amount` of one add-on payment. Returns the amount refunded (0 on failure).
export async function refundAddon(env, addon, amount, key = 'refund') {
  const left = Math.min(amount, (addon.amount || 0) - (addon.refunded_amount || 0));
  if (!(left > 0) || !addon.stripe_payment_intent_id) return 0;
  const refund = await stripe.refunds.create(
    env,
    { payment_intent: addon.stripe_payment_intent_id, amount: left, metadata: { booking_id: addon.booking_id, addon_id: addon.id } },
    { idempotencyKey: `${key}-${addon.id}` },
  );
  await restUpdate(env, 'booking_addons', { id: `eq.${addon.id}` }, { refunded_amount: (addon.refunded_amount || 0) + left, stripe_refund_id: refund.id })
    .catch((err) => console.error('addon refund ok but failed to record it', addon.id, refund.id, err));
  return left;
}

export async function refundBooking(env, booking, amount) {
  if (!(amount > 0)) return 'none';
  try {
    let rest = amount;
    const addons = await paidAddonsOf(env, booking.id);
    for (const addon of addons) {
      if (!(rest > 0)) break;
      rest -= await refundAddon(env, addon, rest, 'cancel-refund');
    }
    let refundId = null;
    if (rest > 0) {
      if (!booking.stripe_payment_intent_id) throw new Error('no payment intent on booking');
      const refund = await stripe.refunds.create(
        env,
        { payment_intent: booking.stripe_payment_intent_id, amount: rest, metadata: { booking_id: booking.id } },
        // One refund per booking, so a retried request can't refund twice.
        { idempotencyKey: `cancel-refund-${booking.id}` },
      );
      refundId = refund.id;
    }
    await restUpdate(env, 'bookings', { id: `eq.${booking.id}` }, { refund_status: 'succeeded', ...(refundId ? { stripe_refund_id: refundId } : {}) })
      .catch((err) => console.error('refund ok but failed to record it', booking.id, refundId, err));
    return 'succeeded';
  } catch (err) {
    console.error('refund failed', booking.id, err);
    await restUpdate(env, 'bookings', { id: `eq.${booking.id}` }, { refund_status: 'failed' }).catch(() => {});
    return 'failed';
  }
}
