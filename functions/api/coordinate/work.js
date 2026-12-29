// POST /api/coordinate/work  { action: 'list' | 'bank_save' | 'complete', ... }
// コーディネーター（profiles.role = 'coordinator'、有効な coordinators の行がある人）用。coordinator.html
//   list       自分が担当の予約（お客様の連絡先は返さない）・最後のメッセージ・自分の報酬・振込先
//   bank_save  報酬の振込先を保存する { bank_name, branch_name, account_type, account_number, account_holder_name }
//   complete   提案を「完了」にする { booking_id } → 報酬（COORDINATE_REWARD）を記録し、依頼者に知らせる。
//              完了後は、撮影日の3日前までのキャンセルでもこのオプションは返金しない（js/data.js の cancellationQuote）。
import { COORDINATE_REWARD, hasCoordinate, jstDateIso, addDaysToIso } from '../../../js/data.js';
import { verifyUser, restSelect, restUpdate, restInsert } from '../../_lib/supabaseAdmin.js';
import { getActiveCoordinator, getCoordChat, notifyCoordDone } from '../../_lib/coordinate.js';

const FIELDS = 'id,order_number,booking_date,start_time,status,customer_name,customer_gender,plan_name,options,coordinator_assigned_at,coordinate_done_at';
const BANK_FIELDS = ['bank_name', 'branch_name', 'account_type', 'account_number', 'account_holder_name'];

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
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
  const me = await getActiveCoordinator(env, user.id);
  if (!me) return jsonResponse({ error: 'コーディネーターのアカウントではないか、停止中です。運営にお問い合わせください。' }, 403);
  const action = payload && payload.action;

  if (action === 'bank_save') {
    const f = {};
    for (const k of BANK_FIELDS) f[k] = String((payload && payload[k]) || '').trim();
    f.account_number = f.account_number.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
    if (BANK_FIELDS.some((k) => !f[k])) return jsonResponse({ error: 'すべての項目をご入力ください。' }, 400);
    if (!['ordinary', 'checking'].includes(f.account_type)) return jsonResponse({ error: '口座種別を選んでください。' }, 400);
    if (!/^\d{7}$/.test(f.account_number)) return jsonResponse({ error: '口座番号は7桁の数字で入力してください（7桁未満の場合は、先頭に0を付けてください）。' }, 400);
    if (!/^[ァ-ヶー　 （）()．.・ヴ]+$/.test(f.account_holder_name)) return jsonResponse({ error: '口座名義は、通帳の表記どおりカタカナで入力してください（例：ヤマダ タロウ）。' }, 400);
    if (f.bank_name.length > 60 || f.branch_name.length > 60 || f.account_holder_name.length > 60) return jsonResponse({ error: '入力が長すぎます。' }, 400);
    await restUpdate(env, 'coordinators', { profile_id: `eq.${user.id}` }, { ...f, bank_updated_at: new Date().toISOString() });
    return jsonResponse({ ok: true });
  }

  if (action === 'complete') {
    const [b] = await restSelect(env, 'bookings', { id: `eq.${payload.booking_id}`, select: '*' });
    if (!b || b.coordinator_id !== user.id || !hasCoordinate(b)) return jsonResponse({ error: '予約が見つかりません。' }, 404);
    if (b.status === 'canceled') return jsonResponse({ error: 'この予約はキャンセルされています。' }, 409);
    if (b.coordinate_done_at) return jsonResponse({ ok: true, already: true });
    const chat = await getCoordChat(env, b.id);
    if (chat && chat.stopped_at) return jsonResponse({ error: 'このチャットは運営が終了しています。報酬については運営にお問い合わせください。' }, 409);
    const [msg] = await restSelect(env, 'coord_messages', { booking_id: `eq.${b.id}`, sender_role: 'eq.coordinator', select: 'id', limit: '1' });
    if (!msg) return jsonResponse({ error: 'チャットでご提案を送ってから、完了にしてください。' }, 409);
    const now = new Date().toISOString();
    const [updated] = await restUpdate(env, 'bookings', { id: `eq.${b.id}`, coordinate_done_at: 'is.null' }, { coordinate_done_at: now });
    if (!updated) return jsonResponse({ ok: true, already: true });
    try {
      await restInsert(env, 'coordinate_rewards', { booking_id: b.id, order_number: b.order_number || null, coordinator_profile_id: user.id, amount: COORDINATE_REWARD, completed_at: now, payout_status: 'pending' });
    } catch (err) {
      console.error('coordinate/work: reward insert failed', err);
    }
    await notifyCoordDone(env, updated, me.name, new URL(request.url).origin);
    return jsonResponse({ ok: true });
  }

  if (action !== 'list') return jsonResponse({ error: '不正なリクエストです。' }, 400);
  const since = addDaysToIso(jstDateIso(), -60);
  const bookings = (await restSelect(env, 'bookings', {
    coordinator_id: `eq.${user.id}`, booking_date: `gte.${since}`, status: 'neq.pending_payment', select: FIELDS, order: 'booking_date.asc,start_time.asc', limit: '200',
  })).filter(hasCoordinate);
  const ids = bookings.map((b) => b.id);
  const last = {};
  if (ids.length) {
    const msgs = await restSelect(env, 'coord_messages', { booking_id: `in.(${ids.join(',')})`, select: 'booking_id,sender_role,created_at', order: 'created_at.desc', limit: '1000' });
    msgs.forEach((m) => { if (!last[m.booking_id]) last[m.booking_id] = { sender_role: m.sender_role, created_at: m.created_at }; });
  }
  const stopped = {};
  if (ids.length) {
    try {
      (await restSelect(env, 'coord_chats', { booking_id: `in.(${ids.join(',')})`, stopped_at: 'not.is.null', select: 'booking_id' })).forEach((c) => { stopped[c.booking_id] = true; });
    } catch (err) {
      console.error('coordinate/work: coord_chats read failed (has schema.sql been re-run?)', err);
    }
  }
  const rewards = await restSelect(env, 'coordinate_rewards', { coordinator_profile_id: `eq.${user.id}`, select: 'booking_id,order_number,amount,completed_at,payout_status,payout_released_at', order: 'completed_at.desc', limit: '300' });
  const bank = BANK_FIELDS.every((k) => me[k]) ? Object.fromEntries(BANK_FIELDS.map((k) => [k, me[k]])) : null;
  return jsonResponse({
    coordinator: { name: me.name, bank },
    bookings: bookings.map((b) => ({ ...b, last_message: last[b.id] || null, chat_stopped: !!stopped[b.id] })),
    rewards,
  });
}
