// 当日・撮影後のオプション追加（booking_addons）の共通処理。
// /api/addons/create-session（決済前の確認）と Stripe の webhook（支払い後の反映）で使う。
import { EXTEND_UNIT_MIN, PENDING_PAYMENT_HOLD_MIN, addMinutes } from '../../js/data.js';
import { restSelect, restUpdate } from './supabaseAdmin.js';

const toMin = (t) => { const [h, m] = String(t).slice(0, 5).split(':').map(Number); return h * 60 + m; };

// 撮影延長で終了時刻を延ばしたとき、同じカメラマンの別の予約と重ならないか。
export async function extensionClash(env, booking, extendCount) {
  if (!extendCount) return null;
  const from = toMin(booking.end_time);
  const to = from + EXTEND_UNIT_MIN * extendCount;
  if (to > 24 * 60) return { start_time: '24:00', end_time: '24:00' };
  const others = await restSelect(env, 'bookings', {
    photographer_id: `eq.${booking.photographer_id}`,
    booking_date: `eq.${booking.booking_date}`,
    status: 'neq.canceled',
    select: 'id,start_time,end_time,status,created_at',
  });
  const staleCutoff = Date.now() - PENDING_PAYMENT_HOLD_MIN * 60 * 1000;
  return others.find((o) => o.id !== booking.id
    && !(o.status === 'pending_payment' && new Date(o.created_at).getTime() < staleCutoff)
    && from < toMin(o.end_time) && to > toMin(o.start_time)) || null;
}

// webhook から使う：支払い済みの追加分を予約に反映する（同じ追加を二度反映しない）。
// 返り値：{ booking, applied（今回反映したか）, clash（延長が別の予約と重なったか） }。
// 予約がキャンセル済みで反映できないときは { refund: true }（納品済みでも反映し、運営に知らせる）。
export async function applyPaidAddon(env, addon, booking) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const [b] = attempt === 0 ? [booking] : await restSelect(env, 'bookings', { id: `eq.${booking.id}`, select: '*' });
    if (!b || b.status === 'canceled') return { refund: true, booking: b };
    if ((b.options || []).some((o) => o.addon_id === addon.id)) return { booking: b }; // 反映済み
    // paid_at：カメラマンの管理画面に「支払い済み 14:05」と出すため（反映した時刻＝支払いが確認できた時刻）。
    const paidAt = new Date().toISOString();
    const added = (addon.options || []).map((o) => ({ ...o, addon_id: addon.id, paid_at: paidAt }));
    const patch = {
      options: [...(b.options || []), ...added],
      options_total: (b.options_total || 0) + addon.amount,
      total_price: (b.total_price || 0) + addon.amount,
    };
    if (addon.extend_count) {
      patch.duration_min = (b.duration_min || 45) + EXTEND_UNIT_MIN * addon.extend_count;
      patch.end_time = addMinutes(String(b.end_time).slice(0, 5), EXTEND_UNIT_MIN * addon.extend_count);
    }
    // 同時に2件の追加が支払われても、片方を上書きしないように、読んだときの金額を条件にする。
    const updated = await restUpdate(env, 'bookings', { id: `eq.${b.id}`, total_price: `eq.${b.total_price}` }, patch);
    if (updated.length) return { booking: updated[0], applied: true, clash: await extensionClash(env, b, addon.extend_count) };
  }
  throw new Error(`addon ${addon.id}: could not apply to booking ${booking.id}`);
}
