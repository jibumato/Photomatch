// POST /api/bookings/deliver  { booking_id, delivery_url }
// The photographer (or ops) records that the photos were delivered, with the
// Google Drive folder link. The customer gets the link by email and on マイページ. Sending it
// again with a new link updates it (and tells the customer). Payouts are only
// confirmed for delivered bookings (functions/api/payouts/release.js).
import { isValidDeliveryUrl, deliveryDueDate, OPPOSITE_SEX_OPTION_KEY, jstDateIso, staffCanPick, GOOGLE_REVIEW_URL } from '../../../js/data.js';
import { verifyUser, getProfile, restSelect, restUpdate } from '../../_lib/supabaseAdmin.js';
import { sendEmail } from '../../_lib/email.js';
import { pushToCustomer, clip } from '../../_lib/line.js';
import { notifyOps } from '../../_lib/notifications.js';

const DELIVERABLE = ['paid', 'confirmed', 'requested', 'completed'];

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
  const url = String((payload && payload.delivery_url) || '').trim();
  if (!bookingId) return jsonResponse({ error: 'booking_idが必要です。' }, 400);
  if (!isValidDeliveryUrl(url)) return jsonResponse({ error: '納品リンクは「https://」から始まるURLを入力してください。' }, 400);

  const user = await verifyUser(request);
  if (!user) return jsonResponse({ error: 'ログインが必要です。' }, 401);

  const [booking] = await restSelect(env, 'bookings', { id: `eq.${bookingId}`, select: '*' });
  if (!booking) return jsonResponse({ error: '予約が見つかりません。' }, 404);
  const [photographer] = await restSelect(env, 'photographers', { id: `eq.${booking.photographer_id}`, select: 'id,name,profile_id' });
  const isOwner = photographer && photographer.profile_id === user.id;
  if (!isOwner) {
    const profile = await getProfile(env, user.id);
    if (!profile || profile.role !== 'ops') return jsonResponse({ error: '予約が見つかりません。' }, 404);
  }
  if (!DELIVERABLE.includes(booking.status)) return jsonResponse({ error: 'この予約は納品できません（キャンセル済みなど）。' }, 409);
  const start = new Date(`${booking.booking_date}T${booking.start_time.slice(0, 5)}:00+09:00`);
  if (new Date() < start) return jsonResponse({ error: '撮影の開始前は、納品済みにできません。' }, 409);

  const first = !booking.delivered_at;
  await restUpdate(env, 'bookings', { id: `eq.${bookingId}` }, {
    delivery_url: url,
    ...(first ? { delivered_at: new Date().toISOString() } : {}),
  });

  const origin = new URL(request.url).origin;
  const [customer] = await restSelect(env, 'profiles', { id: `eq.${booking.client_id}`, select: 'email' });
  if (customer && customer.email) {
    try {
      await sendEmail(env, {
        log: { booking_id: booking.id, kind: first ? 'delivered' : 'delivery_updated', role: 'customer' },
        to: customer.email,
        subject: first ? '【PhotoMatch】撮影データをお届けします' : '【PhotoMatch】撮影データのリンクを更新しました',
        text: `${booking.customer_name || 'お客'} 様\n\n${first ? 'PhotoMatchをご利用いただき、ありがとうございました。\n撮影データの準備ができましたので、下記のリンクからご覧ください。' : '撮影データのリンクが新しくなりました。下記のリンクからご覧ください。'}\n\n■撮影データ（Googleドライブ）\n${url}\n\nリンクを開くと、写真をご覧いただけます。右上の「すべてダウンロード」または各写真のメニューから保存できます（Googleアカウントがなくてもご利用いただけます）。\n\n${booking.order_number ? `注文番号：${booking.order_number}\n` : ''}撮影日：${booking.booking_date} ${booking.start_time.slice(0, 5)}〜\nカメラマン：${(photographer && photographer.name) || '-'}\n\nリンクはマイページからもご確認いただけます。データの保存期間は撮影月の翌々月末日までです。お早めに保存してください。\n${origin}/mypage.html\n\n撮影の感想を、かんたんなアンケート（数問・任意）でお聞かせください。\n${origin}/mypage.html?survey=${booking.id}&kind=delivery\n\nマイページの「レビューを書く」からも、感想をお寄せいただけると励みになります。${GOOGLE_REVIEW_URL ? `\nGoogleマップへの口コミも、ご協力いただけるとうれしいです。\n${GOOGLE_REVIEW_URL}` : ''}\n\n――――――――――\nPhotoMatch\n${origin}/\nお問い合わせ：info.photomatch@gmail.com`,
      });
    } catch (err) {
      console.error('deliver: customer email failed', err);
    }
  }
  // Also on the customer's LINE, if linked from マイページ.
  await pushToCustomer(env, booking.client_id, [
    { type: 'text', text: clip(`${first ? '【撮影データをお届けします】\nPhotoMatchをご利用いただき、ありがとうございました。' : '【撮影データのリンクを更新しました】'}\n\n■撮影データ（Googleドライブ）\n${url}\n\n撮影日：${booking.booking_date} ${booking.start_time.slice(0, 5)}〜\nカメラマン：${(photographer && photographer.name) || '-'}\n\nデータの保存期間は撮影月の翌々月末日までです。お早めに保存してください。`, 4900) },
    { type: 'text', text: `リンクはマイページからも確認できます。撮影の感想を、かんたんなアンケートでお聞かせください（数問・任意）。\n${origin}/mypage.html?survey=${booking.id}&kind=delivery` },
  ]);
  if (first) {
    const due = deliveryDueDate(booking);
    // 期限は日本時間の日付で比べる（UTC だと 0〜9時の納品が前日扱いになり、期限超過を見逃す）。
    const late = jstDateIso() > due.date;
    const pick = (booking.options || []).some((o) => o.key === OPPOSITE_SEX_OPTION_KEY);
    const staff = { male: '女性', female: '男性' }[booking.customer_gender];
    const pickLine = pick ? `\n\n【要対応】異性スタッフ写真セレクトあり：依頼者は${{ male: '男性', female: '女性' }[booking.customer_gender] || '性別不明'}のため、${staff || '（性別を確認して）'}スタッフがおすすめの3枚（うち1枚はいちばんのおすすめとコメント）を選んで送ってください（セレクト担当スタッフにもメールで知らせています。スタッフの画面 staff.html から送るか、運営画面「予約の管理」の「おすすめを送る」から送れます）。` : '';
    if (pick) await notifyStaffPickers(env, booking, origin);
    await notifyOps(env, `納品がありました${late ? '（期限超過）' : ''}${pick ? '・異性スタッフセレクト要' : ''}`, `予約ID：${booking.id}\n撮影日：${booking.booking_date} ${booking.start_time.slice(0, 5)}〜\nカメラマン：${(photographer && photographer.name) || '-'}\n依頼者：${booking.customer_name || '-'}\n納品期限：${due.date}${due.speed ? '（スピード納品）' : ''}\nリンク：${url}${pickLine}`, origin);
  }
  return jsonResponse({ ok: true, first });
}

// 「異性スタッフ写真セレクト」付きの納品：お客様と異性の、有効なセレクト担当スタッフに知らせる。
// お客様の連絡先は書かない（スタッフは staff.html で写真フォルダを開いて選ぶ）。
async function notifyStaffPickers(env, booking, origin) {
  try {
    const pickers = (await restSelect(env, 'staff_pickers', { active: 'eq.true', select: 'profile_id,name,gender' }))
      .filter((s) => staffCanPick(s.gender, booking.customer_gender));
    for (const s of pickers) {
      const [pro] = await restSelect(env, 'profiles', { id: `eq.${s.profile_id}`, select: 'email' });
      if (!pro || !pro.email) continue;
      await sendEmail(env, {
        to: pro.email,
        subject: '【PhotoMatch】異性スタッフ写真セレクトの依頼が届きました',
        text: `${s.name} さん\n\n「異性スタッフ写真セレクト」付きの撮影の写真が納品されました。スタッフ画面から写真フォルダを開き、おすすめの3枚を選んで、なるべく早めに送ってください。\n\n${booking.order_number ? `注文番号：${booking.order_number}\n` : ''}撮影日：${booking.booking_date}\n\n${origin}/staff.html\n\n※ほかのスタッフが先に送った場合は、一覧から消えます。\n\n――――――――――\nPhotoMatch\nお問い合わせ：info.photomatch@gmail.com`,
      });
    }
  } catch (err) {
    console.error('deliver: staff picker notice failed (has the staff part of schema.sql been run?)', err);
  }
}
