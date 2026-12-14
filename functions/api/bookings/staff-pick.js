// POST /api/bookings/staff-pick  { booking_id, pick: { picks: [{ file, note }×3], best, comment } }
// 運営、またはセレクト専用のスタッフ（staff.html）が送る。「異性スタッフ写真セレクト」: after delivery, a staff member of the
// opposite gender to the customer picks 3 photos they'd recommend for dating
// apps and writes a comment on the best one (format: normalizeStaffPick in
// js/data.js, stored as JSON in staff_pick_note). The customer is emailed and
// sees it as a card on マイページ / staff-pick.html. Sending again updates it.
// スタッフは、自分と異性のお客様の予約で、まだ誰も送っていないもの（または自分が送ったもの）だけ
// 送れる。スタッフが初めて送ったときは、報酬（STAFF_PICK_REWARD）を staff_pick_rewards に記録し、
// 受取先のカメラマンの月次の報酬と一緒に振り込む（運営画面「カメラマンへの送金」）。
import { OPPOSITE_SEX_OPTION_KEY, normalizeStaffPick, staffPickStaffLabel, staffCanPick, STAFF_PICK_REWARD } from '../../../js/data.js';
import { verifyUser, getProfile, restSelect, restUpdate, restInsert } from '../../_lib/supabaseAdmin.js';
import { sendEmail } from '../../_lib/email.js';
import { pushToCustomer } from '../../_lib/line.js';
import { getActiveStaff } from '../../_lib/staff.js';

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
  const staff = profile && profile.role === 'staff' ? await getActiveStaff(env, user.id) : null;
  if (!profile || (profile.role !== 'ops' && !staff)) return jsonResponse({ error: '運営権限がありません。' }, 403);

  const [booking] = await restSelect(env, 'bookings', { id: `eq.${bookingId}`, select: '*' });
  if (!booking) return jsonResponse({ error: '予約が見つかりません。' }, 404);
  if (!(booking.options || []).some((o) => o.key === OPPOSITE_SEX_OPTION_KEY)) return jsonResponse({ error: 'この予約には「異性スタッフ写真セレクト」が付いていません。' }, 409);
  if (booking.status === 'canceled') return jsonResponse({ error: 'キャンセルされた予約です。' }, 409);
  if (!booking.delivered_at) return jsonResponse({ error: 'まだ納品されていません。カメラマンの納品後に送ってください。' }, 409);

  if (staff) {
    if (!staffCanPick(staff.gender, booking.customer_gender)) return jsonResponse({ error: 'お客様と異性のスタッフだけが選べます。' }, 403);
    if (booking.staff_pick_at && booking.staff_pick_by !== user.id) return jsonResponse({ error: 'この予約のおすすめは、ほかのスタッフ（または運営）が送り済みです。' }, 409);
  }

  const first = !booking.staff_pick_at;
  const pickedAt = new Date().toISOString();
  // スタッフが初めて送るときは「まだ誰も送っていない」ことを条件に書き込む（2人が同時に送っても1人だけ）。
  const match = staff && first ? { id: `eq.${bookingId}`, staff_pick_at: 'is.null' } : { id: `eq.${bookingId}` };
  const updated = await restUpdate(env, 'bookings', match, { staff_pick_note: value, staff_pick_at: pickedAt, ...(staff ? { staff_pick_by: user.id } : {}) });
  if (!updated.length) return jsonResponse({ error: 'この予約のおすすめは、ほかのスタッフ（または運営）が送り済みです。' }, 409);

  // 報酬はスタッフが初めて送ったときだけ（送り直しでは増えない。booking_id は unique なので二重にもならない）。
  if (staff && first && staff.payee_photographer_id) {
    try {
      await restInsert(env, 'staff_pick_rewards', {
        booking_id: booking.id, order_number: booking.order_number || null, staff_profile_id: user.id,
        payee_photographer_id: staff.payee_photographer_id, amount: STAFF_PICK_REWARD, picked_at: pickedAt,
      });
    } catch (err) {
      console.error('staff-pick: reward insert failed', err);
    }
  }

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
  await pushToCustomer(env, booking.client_id, [
    { type: 'text', text: `${first ? '【異性スタッフが選んだ「おすすめの3枚」が届きました】' : '【「おすすめの3枚」を更新しました】'}\n${staffPickStaffLabel(booking.customer_gender)}の目線で選んだ写真とコメントを、マイページでご覧いただけます。\n${origin}/mypage.html` },
  ]);
  return jsonResponse({ ok: true, first });
}
