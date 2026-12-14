// POST /api/addons/create-session  { booking_id, option_keys, extend_count }
// 当日・撮影後のオプション追加（納品前まで）。予約したお客様本人が、マイページから
// 追加分だけをカードで支払う。ここでは booking_addons に「決済待ち」の行を作り、
// Stripe Checkout のURLを返すだけ。予約への反映は、支払いが済んでから Stripe の
// webhook（functions/_lib/addons.js の applyPaidAddon）が行う。
// 追加できるもの・期間は js/data.js の addonOptionsFor（画面と同じ判定）。
import {
  EXTRA_OPTIONS, EXTEND_OPTION_KEY, CHECKOUT_EXPIRES_MIN, addonOptionsFor, extendLabel,
} from '../../../js/data.js';
import { verifyUser, restSelect, restInsert, restUpdate } from '../../_lib/supabaseAdmin.js';
import { extensionClash } from '../../_lib/addons.js';
import { stripe, checkoutPaymentMethodTypes } from '../../_lib/stripe.js';
import { optionsTotalFor } from '../../_lib/pricing.js';

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

export async function onRequestPost({ request, env }) {
  let payload;
  try {
    payload = await request.json();
  } catch (e) {
    return jsonResponse({ error: '不正なリクエストです。' }, 400);
  }
  const user = await verifyUser(request);
  if (!user) return jsonResponse({ error: 'ログインが必要です。' }, 401);

  const bookingId = payload && payload.booking_id;
  if (!bookingId) return jsonResponse({ error: 'booking_idが必要です。' }, 400);
  const [booking] = await restSelect(env, 'bookings', { id: `eq.${bookingId}`, select: '*' });
  // 「存在しない」と「本人の予約ではない」は同じ答えにする。
  if (!booking || booking.client_id !== user.id) return jsonResponse({ error: '予約が見つかりません。' }, 404);

  const available = addonOptionsFor(booking);
  if (!available.length) {
    return jsonResponse({ error: 'このご予約には、いまオプションを追加できません（追加できるのは撮影日から納品前までです。服装コーディネートは撮影日の5日前まで）。' }, 409);
  }
  const requested = Array.isArray(payload.option_keys) ? payload.option_keys : [];
  const keys = available.filter((o) => !o.perUnit && requested.includes(o.key)).map((o) => o.key);
  const extendDef = available.find((o) => o.key === EXTEND_OPTION_KEY);
  const extendCount = payload.extend_count == null ? 0 : Number(payload.extend_count);
  if (!Number.isInteger(extendCount) || extendCount < 0 || extendCount > (extendDef ? extendDef.maxQty : 0)) {
    return jsonResponse({ error: '撮影延長の時間を選び直してください。' }, 400);
  }
  if (!keys.length && !extendCount) return jsonResponse({ error: '追加するオプションを選んでください。' }, 400);

  if (extendCount && await extensionClash(env, booking, extendCount)) {
    return jsonResponse({ error: 'この後に別の予約があるため、その時間まで延長できません。延長の時間を短くしてください。' }, 409);
  }

  const options = keys.map((key) => { const o = EXTRA_OPTIONS.find((x) => x.key === key); return { key, label: o.label, price: o.price }; });
  if (extendCount) {
    const o = EXTRA_OPTIONS.find((x) => x.key === EXTEND_OPTION_KEY);
    options.unshift({ key: EXTEND_OPTION_KEY, qty: extendCount, label: extendLabel(extendCount), price: o.price * extendCount });
  }
  const amount = optionsTotalFor(keys, extendCount);

  let addon;
  try {
    addon = await restInsert(env, 'booking_addons', {
      booking_id: booking.id, client_id: user.id, options, extend_count: extendCount, amount, status: 'pending_payment',
    });
  } catch (err) {
    console.error('addons: insert failed (has supabase/schema.sql been run?)', err);
    return jsonResponse({ error: 'ただいまオプションを追加できません。お手数ですが、運営までお問い合わせください。' }, 503);
  }

  const origin = new URL(request.url).origin;
  const names = options.map((o) => o.label).join('・');
  try {
    const session = await stripe.checkoutSessions.create(env, {
      mode: 'payment',
      payment_method_types: checkoutPaymentMethodTypes(env),
      customer_email: user.email,
      line_items: [{
        quantity: 1,
        price_data: {
          currency: 'jpy',
          unit_amount: amount,
          product_data: { name: `追加オプション：${names}${booking.order_number ? `（注文番号 ${booking.order_number}）` : ''}` },
        },
      }],
      expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_EXPIRES_MIN * 60,
      // booking_id は入れない（webhook が予約の決済と取り違えないように addon_id で見分ける）。
      metadata: { addon_id: addon.id, addon_booking_id: booking.id, order_number: booking.order_number || '' },
      payment_intent_data: {
        metadata: { addon_id: addon.id, addon_booking_id: booking.id, order_number: booking.order_number || '' },
        // Stripe の領収書メール・管理画面にも、追加したオプションの名前が出るように。
        description: `PhotoMatch${booking.order_number ? ` 注文番号 ${booking.order_number}` : ''} 追加オプション：${names}`.slice(0, 1000),
      },
      success_url: `${origin}/mypage.html?addon_paid=${addon.id}`,
      cancel_url: `${origin}/mypage.html?addon=${booking.id}&addon_canceled=1`,
    });
    await restUpdate(env, 'booking_addons', { id: `eq.${addon.id}` }, { stripe_checkout_session_id: session.id });
    return jsonResponse({ url: session.url });
  } catch (err) {
    await restUpdate(env, 'booking_addons', { id: `eq.${addon.id}` }, { status: 'canceled' }).catch(() => {});
    console.error('addons/create-session failed', err);
    return jsonResponse({ error: '決済ページの作成に失敗しました。時間をおいて再度お試しください。' }, 502);
  }
}
