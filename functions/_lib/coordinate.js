// 服装コーディネート（オプション）のサーバー側の共通処理。
// コーディネーター（profiles.role = 'coordinator'、coordinators）・予約の担当（bookings.coordinator_id）・
// コーデのチャット（coord_messages）・お知らせ（メール・依頼者にはLINEも）。
// 決まりごと（締切・報酬・返金）は js/data.js の COORDINATE_* を参照。
// notifications.js からも呼ぶので、ここから notifications.js は読み込まない（循環しないように）。
import { hasCoordinate } from '../../js/data.js';
import { getProfile, restSelect, restUpsert } from './supabaseAdmin.js';
import { sendEmail } from './email.js';
import { pushToCustomer, clip } from './line.js';

export const COORD_BUCKET = 'coordinate';
const CONTACT = 'info.photomatch@gmail.com';
const THROTTLE_MS = 10 * 60 * 1000;
const footer = (origin) => `\n\n――――――――――\nPhotoMatch\n${origin}/\nお問い合わせ：${CONTACT}`;
const when = (b) => `${b.booking_date} ${String(b.start_time).slice(0, 5)}〜`;
const order = (b) => (b.order_number ? `注文番号：${b.order_number}\n` : '');

// 有効なコーディネーター（停止中・別の役割なら null）。
export async function getActiveCoordinator(env, userId) {
  const profile = await getProfile(env, userId);
  if (!profile || profile.role !== 'coordinator') return null;
  const [c] = await restSelect(env, 'coordinators', { profile_id: `eq.${userId}`, select: '*' });
  return c && c.active ? c : null;
}

// 予約ごとのチャットの状態（はじめの質問の回答・運営による終了）。まだ何もなければ null。
// テーブル（coord_chats）が未作成のあいだは { missing: true } を返し、チャットは今までどおり使えるようにする。
export async function getCoordChat(env, bookingId) {
  try {
    const [row] = await restSelect(env, 'coord_chats', { booking_id: `eq.${bookingId}`, select: '*' });
    return row || null;
  } catch (err) {
    if (/PGRST205|42P01/.test(String(err && err.message))) return { missing: true };
    throw err;
  }
}

// この予約のコーデのチャットで、このユーザーは誰か：'client' | 'coordinator' | 'ops' | null。
export async function coordRoleFor(env, user, booking) {
  if (!booking || !hasCoordinate(booking)) return null;
  if (booking.client_id === user.id) return 'client';
  if (booking.coordinator_id && booking.coordinator_id === user.id) return (await getActiveCoordinator(env, user.id)) ? 'coordinator' : null;
  const profile = await getProfile(env, user.id);
  return profile && profile.role === 'ops' ? 'ops' : null;
}

async function emailOf(env, profileId) {
  if (!profileId) return null;
  const [p] = await restSelect(env, 'profiles', { id: `eq.${profileId}`, select: 'email' });
  return (p && p.email) || null;
}

async function coordinatorName(env, profileId) {
  if (!profileId) return '';
  const [c] = await restSelect(env, 'coordinators', { profile_id: `eq.${profileId}`, select: 'name' });
  return (c && c.name) || '';
}

// Never throws (the caller's action already succeeded).
async function safely(label, fn) {
  try {
    await fn();
  } catch (err) {
    console.error(`coordinate: ${label} failed`, err);
  }
}

// 申し込み（予約の確定、またはあとから追加）→ 運営に、担当の割り当てを頼む。
export async function notifyOpsCoordinateRequest(env, booking, origin, { viaAddon = false } = {}) {
  await safely('ops request', () => sendEmail(env, {
    to: env.OPS_EMAIL || CONTACT,
    subject: `【PhotoMatch運営】服装コーディネートの申込：担当を割り当ててください（${booking.booking_date.slice(5).replace('-', '/')} 撮影）`,
    text: `服装コーディネートの申し込みがありました${viaAddon ? '（予約後に追加）' : ''}。運営画面の「服装コーディネート」で、担当のコーディネーターを割り当ててください。\n\n${order(booking)}撮影日：${when(booking)}\n依頼者：${booking.customer_name || '-'} 様\nプラン：${booking.plan_name || '-'}\n\n${origin}/ops.html#pm-coord-section\n`,
  }));
}

// 担当を割り当てた（変えた）とき：コーディネーターと依頼者に知らせる。
export async function notifyCoordAssigned(env, booking, coordinator, origin) {
  const toCoordinator = await emailOf(env, coordinator.profile_id);
  if (toCoordinator) {
    await safely('assigned (coordinator)', () => sendEmail(env, {
      to: toCoordinator,
      subject: `【PhotoMatch】服装コーディネートの担当をお願いします（${booking.booking_date.slice(5).replace('-', '/')} 撮影）`,
      text: `${coordinator.name} さん\n\n服装コーディネートの担当をお願いします。コーディネーターの画面からチャットを開き、依頼者の方とやり取りしてください。\n\n${order(booking)}撮影日：${when(booking)}\n依頼者：${booking.customer_name || '-'} 様\nプラン：${booking.plan_name || '-'}\n\n${origin}/coordinator.html\n\n・依頼者の身長やなりたい雰囲気は、チャットの上の「はじめの質問の回答」で見られます（まだ答えていないこともあります）。\n・ご提案は、撮影用のコーデ2案（メイン写真用・サブ写真用）＋修正1回までです。返信は1日1回ほどで大丈夫です。\n・撮影日の2日前までにご提案を終えて、画面の「提案を完了にする」を押してください（報酬はこのときに付きます）。\n・お客様の写真や個人情報は、コーディネートのためだけに使ってください（保存・転送・SNSへの投稿はしないでください）。\n・サイトの外（LINE・SNSなど）での連絡先の交換はしないでください。\n・困ったやり取りがあったときは、無理に返信せず、${CONTACT} までご連絡ください。運営がチャットを終了できます。${footer(origin)}`,
    }));
  }
  const toCustomer = await emailOf(env, booking.client_id);
  const lead = `服装コーディネートの担当コーディネーター（${coordinator.name}）が決まりました。マイページの「コーデの相談」から、チャットでやり取りできます。`;
  let answered = false;
  await safely('intake lookup', async () => { const c = await getCoordChat(env, booking.id); answered = !!(c && c.intake); });
  const ask = answered
    ? 'はじめの質問への回答は、担当のコーディネーターに届いています。ご提案まで、少しお待ちください。'
    : 'はじめに「コーデの相談」を開いて、かんたんな質問（身長・なりたい雰囲気など）に答え、手持ちの服の写真（トップス・ボトムス・アウター・靴など、5〜10点ほど）を送ってください。';
  if (toCustomer) {
    await safely('assigned (customer)', () => sendEmail(env, {
      log: { booking_id: booking.id, kind: 'coordinate_assigned', role: 'customer' },
      to: toCustomer,
      subject: '【PhotoMatch】服装コーディネートの担当が決まりました',
      text: `${booking.customer_name || 'お客'} 様\n\n${lead}\n\n${ask}\n\n${order(booking)}撮影日：${when(booking)}\n\n${origin}/mypage.html${footer(origin)}`,
    }));
  }
  await pushToCustomer(env, booking.client_id, [
    { type: 'text', text: clip(`【服装コーディネートの担当が決まりました】\n${lead}\n\n${ask}`, 4900) },
    { type: 'text', text: `${origin}/mypage.html` },
  ]);
}

// チャットにメッセージが届いた：相手に知らせる（同じ予約・相手には10分に1通まで）。
export async function notifyCoordMessage(env, booking, senderRole, text, hasImage, origin) {
  const recipient = senderRole === 'client' ? 'coordinator' : 'client';
  const recipientId = recipient === 'client' ? booking.client_id : booking.coordinator_id;
  if (!recipientId) return; // 担当が決まる前の、依頼者からのメッセージ（割り当てたときに読める）
  try {
    const [last] = await restSelect(env, 'coord_message_notifications', { booking_id: `eq.${booking.id}`, recipient: `eq.${recipient}`, select: 'last_sent_at' });
    if (last && Date.now() - new Date(last.last_sent_at).getTime() < THROTTLE_MS) return;
    await restUpsert(env, 'coord_message_notifications', { booking_id: booking.id, recipient, last_sent_at: new Date().toISOString() });
  } catch (err) {
    console.error('coordinate: throttle check failed', err);
    return;
  }
  const snippet = clip(text || '', 200) || (hasImage ? '（画像が届いています）' : '');
  const to = await emailOf(env, recipientId);
  if (recipient === 'coordinator') {
    if (to) {
      await safely('message (coordinator)', () => sendEmail(env, {
        to,
        subject: `【PhotoMatch】依頼者（${booking.customer_name || 'お客様'} 様）からコーデの相談が届きました`,
        text: `${when(booking)}撮影の依頼者から、コーデのチャットにメッセージが届きました。\n\n――\n${snippet}${hasImage && text ? '\n（画像つき）' : ''}\n――\n\n返信は、コーディネーターの画面からどうぞ。\n${origin}/coordinator.html\n\n※このお知らせは、同じ予約について10分に1通までお送りします。${footer(origin)}`,
      }));
    }
    return;
  }
  const name = await coordinatorName(env, booking.coordinator_id);
  if (to) {
    await safely('message (customer)', () => sendEmail(env, {
      log: { booking_id: booking.id, kind: 'coordinate_message', role: 'customer' },
      to,
      subject: `【PhotoMatch】コーディネーター（${name}）からメッセージが届きました`,
      text: `${booking.customer_name || 'お客'} 様\n\n服装コーディネートのチャットに、コーディネーター（${name}）からメッセージが届きました。\n\n――\n${snippet}${hasImage && text ? '\n（画像つき）' : ''}\n――\n\n返信は、マイページの「コーデの相談」からどうぞ。\n${origin}/mypage.html\n\n※このお知らせは、同じ予約について10分に1通までお送りします。${footer(origin)}`,
    }));
  }
  await pushToCustomer(env, booking.client_id, [
    { type: 'text', text: clip(`【コーデの相談】コーディネーター（${name}）からメッセージが届きました。\n\n${snippet}`, 4900) },
    { type: 'text', text: `返信はマイページの「コーデの相談」から\n${origin}/mypage.html` },
  ]);
}

// 提案が完了した：依頼者に知らせる。
export async function notifyCoordDone(env, booking, name, origin) {
  const to = await emailOf(env, booking.client_id);
  const body = `服装コーディネートのご提案が完了しました（担当：${name}）。撮影当日は、ご提案したコーデでお越しください。チャットのやり取りは、撮影日までマイページの「コーデの相談」から見られます。`;
  if (to) {
    await safely('done (customer)', () => sendEmail(env, {
      log: { booking_id: booking.id, kind: 'coordinate_done', role: 'customer' },
      to,
      subject: '【PhotoMatch】服装コーディネートのご提案が完了しました',
      text: `${booking.customer_name || 'お客'} 様\n\n${body}\n\n${order(booking)}撮影日：${when(booking)}\n\n${origin}/mypage.html${footer(origin)}`,
    }));
  }
  await pushToCustomer(env, booking.client_id, [{ type: 'text', text: clip(`【服装コーディネートのご提案が完了しました】\n${body}\n${origin}/mypage.html`, 4900) }]);
}

// 運営がチャットを終了した・再開した：依頼者（メール・LINE）と担当のコーディネーター（メール）に知らせる。
// message は運営が依頼者に書いたひとこと（任意）。rewarded は、終了のときに報酬を付けたか。
export async function notifyCoordStopped(env, booking, { stopped, message = '', rewarded = false }, origin) {
  const label = stopped ? '服装コーディネートのチャットを終了しました' : '服装コーディネートのチャットを再開しました';
  const body = stopped
    ? `服装コーディネートのチャットは、運営の判断で終了しました。新しいメッセージは送れませんが、これまでのやり取りはマイページの「コーデの相談」から見られます。撮影のご予約は、そのまま有効です。${message ? `\n\n運営より：\n${message}` : ''}\n\nご不明な点は、${CONTACT} までご連絡ください。`
    : 'マイページの「コーデの相談」から、またメッセージを送れるようになりました。';
  const to = await emailOf(env, booking.client_id).catch(() => null);
  if (to) {
    await safely('stopped (customer)', () => sendEmail(env, {
      log: { booking_id: booking.id, kind: stopped ? 'coordinate_stopped' : 'coordinate_resumed', role: 'customer' },
      to,
      subject: `【PhotoMatch】${label}`,
      text: `${booking.customer_name || 'お客'} 様\n\n${body}\n\n${order(booking)}撮影日：${when(booking)}\n\n${origin}/mypage.html${footer(origin)}`,
    }));
  }
  await safely('stopped (customer LINE)', () => pushToCustomer(env, booking.client_id, [{ type: 'text', text: clip(`【${label}】\n${body}\n${origin}/mypage.html`, 4900) }]));
  if (!booking.coordinator_id) return;
  const toCoordinator = await emailOf(env, booking.coordinator_id).catch(() => null);
  if (!toCoordinator) return;
  const name = await coordinatorName(env, booking.coordinator_id).catch(() => '');
  await safely('stopped (coordinator)', () => sendEmail(env, {
    to: toCoordinator,
    subject: `【PhotoMatch】${label}（${booking.booking_date.slice(5).replace('-', '/')} 撮影）`,
    text: `${name} さん\n\n${stopped
      ? `次の予約のチャットを、運営が終了しました。このあとの返信やご提案は必要ありません。${rewarded ? '\nこの件の報酬は、お支払いします（コーディネーターの画面の「報酬」に出ます）。' : ''}`
      : '次の予約のチャットを、運営が再開しました。コーディネーターの画面から、続きのやり取りをお願いします。'}\n\n${order(booking)}依頼者：${booking.customer_name || '-'} 様\n撮影日：${when(booking)}\n\n${origin}/coordinator.html${footer(origin)}`,
  }));
}

// 予約の日程変更・キャンセル：担当のコーディネーターに知らせる（notifyBooking から）。
export async function notifyCoordinatorOfBookingChange(env, booking, kind, origin) {
  if (!booking.coordinator_id || !hasCoordinate(booking)) return;
  const moved = kind === 'rescheduled' || kind === 'ops_rescheduled';
  const canceled = ['canceled', 'ops_canceled', 'no_show'].includes(kind);
  if (!moved && !canceled) return;
  const to = await emailOf(env, booking.coordinator_id);
  if (!to) return;
  const name = await coordinatorName(env, booking.coordinator_id);
  // 提案の完了前でも、運営がチャットを終了したときに報酬を付けていることがある。
  let rewarded = !!booking.coordinate_done_at;
  if (!rewarded) await safely('reward lookup', async () => { rewarded = !!(await restSelect(env, 'coordinate_rewards', { booking_id: `eq.${booking.id}`, coordinator_profile_id: `eq.${booking.coordinator_id}`, select: 'id' })).length; });
  await safely('booking change (coordinator)', () => sendEmail(env, {
    to,
    subject: moved
      ? `【PhotoMatch】服装コーディネートの撮影日が変わりました（${booking.booking_date.slice(5).replace('-', '/')} 撮影に変更）`
      : '【PhotoMatch】服装コーディネートの予約がキャンセルになりました',
    text: `${name} さん\n\n${moved
      ? `担当している服装コーディネートの撮影日が変わりました。新しい撮影日の2日前までにご提案を終えてください。\n\n${order(booking)}依頼者：${booking.customer_name || '-'} 様\n新しい撮影日：${when(booking)}`
      : `担当している服装コーディネートの予約が、キャンセルになりました。この予約のやり取りは終了です${rewarded ? '（報酬は確定済みのため、そのままお支払いします）' : '（ご提案の完了前のため、報酬は発生しません）'}。\n\n${order(booking)}依頼者：${booking.customer_name || '-'} 様\n撮影日（キャンセル）：${when(booking)}`}\n\n${origin}/coordinator.html${footer(origin)}`,
  }));
}
