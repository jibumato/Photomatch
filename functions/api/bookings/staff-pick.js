// POST /api/bookings/staff-pick  { booking_id, pick: { picks: [{ file, note }×3], best, comment } }
// ops-only. 「異性スタッフ写真セレクト」: after delivery, a staff member of the
// opposite gender to the customer picks 3 photos they'd recommend for dating
// apps and writes a comment on the best one (format: normalizeStaffPick in
// js/data.js, stored as JSON in staff_pick_note). The customer is emailed and
// sees it as a card on マイページ / staff-pick.html. Sending again updates it.
import { OPPOSITE_SEX_OPTION_KEY, normalizeStaffPick, staffPickStaffLabel } from '../../../js/data.js';
import { verifyUser, getProfile, restSelect, restUpdate } from '../../_lib/supabaseAdmin.js';
import { sendEmail } from '../../_lib/email.js';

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
  const bookingId = payload && payload.booking_id;
  if (!bookingId) return jsonResponse({ error: 'booking_idが必要です。' }, 400);
  const normalized = normalizeStaffPick(payload && payload.pick);
  if (normalized.error) return jsonResponse({ error: normalized.error }, 400);
  const { pick, value } = normalized;

  const user = await verifyUser(request);
  if (!user) return jsonResponse({ error: 'ログインが必要です。' }, 401);
  const profile = await getProfile(env, user.id);
  if (!profile || profile.role !== 'ops') return jsonResponse({ error: '運営権限がありません。' }, 403);

  const [booking] = await restSelect(env, 'bookings', { id: `eq.${bookingId}`, select: '*' });
  if (!booking) return jsonResponse({ error: '予約が見つかりません。' }, 404);
  if (!(booking.options || []).some((o) => o.key === OPPOSITE_SEX_OPTION_KEY)) return jsonResponse({ error: 'この予約には「異性スタッフ写真セレクト」が付いていません。' }, 409);
  if (booking.status === 'canceled') return jsonResponse({ error: 'キャンセルされた予約です。' }, 409);
  if (!booking.delivered_at) return jsonResponse({ error: 'まだ納品されていません。カメラマンの納品後に送ってください。' }, 409);

  const first = !booking.staff_pick_at;
  await restUpdate(env, 'bookings', { id: `eq.${bookingId}` }, { staff_pick_note: value, staff_pick_at: new Date().toISOString() });

  const origin = new URL(request.url).origin;
  const best = pick.picks[pick.best];
  const others = pick.picks.filter((_, i) => i !== pick.best);
  const [customer] = await restSelect(env, 'profiles', { id: `eq.${booking.client_id}`, select: 'email' });
  if (customer && customer.email) {
    try {
      await sendEmail(env, {
        log: { booking_id: booking.id, kind: 'staff_pick', role: 'customer' },
        to: customer.email,
        subject: first ? '【PhotoMatch】異性スタッフが選んだ「おすすめの3枚」をお届けします' : '【PhotoMatch】「おすすめの3枚」を更新しました',
        text: `${booking.customer_name || 'お客'} 様\n\nオプション「異性スタッフ写真セレクト」のご利用ありがとうございます。${staffPickStaffLabel(booking.customer_gender)}の目線で、マッチングアプリで好印象につながりそうな写真を3枚選びました。\n\n■いちばんのおすすめ\n★ ${best.file}${best.note ? `（${best.note}）` : ''}${best.url ? `\n${best.url}` : ''}\n${pick.comment}\n\n■ほかのおすすめ\n${others.map((x, i) => `${i + 2}. ${x.file}${x.note ? `　${x.note}` : ''}${x.url ? `\n   ${x.url}` : ''}`).join('\n')}\n\nいちばんのおすすめをプロフィールのメイン写真に、ほかの2枚をサブ写真に使うのがおすすめです。\n\n■おすすめのカード（印刷・PDF保存もできます）\n${origin}/staff-pick.html?id=${booking.id}${booking.order_number ? `\n\n注文番号：${booking.order_number}` : ''}\n\n■撮影データ\n${booking.delivery_url || '（マイページをご覧ください）'}\n\nマイページでもご確認いただけます。\n${origin}/mypage.html\n\n――――――――――\nPhotoMatch\n${origin}/\nお問い合わせ：info.photomatch@gmail.com`,
      });
    } catch (err) {
      console.error('staff-pick: email failed', err);
    }
  }
  return jsonResponse({ ok: true, first });
}
