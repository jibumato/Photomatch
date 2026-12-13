// POST /api/coordinate/ops  { action, ... }  運営だけ。運営画面の「服装コーディネート」（js/opsCoordinate.js）。
//   list     コーディネーター（振込先を含む）・申し込みのあった予約・報酬
//   create   コーディネーターのログインアカウントを作り、仮パスワードを返す { name, email }
//   update   有効／停止 { profile_id, active }
//   assign   予約の担当を決める（変える） { booking_id, coordinator_id } → コーディネーターと依頼者に知らせる
//   release  ある月に完了した分の報酬を「振込済み」にする { coordinator_id, month: 'YYYY-MM' }（締めた月だけ）
import { COORDINATE_OPTION_KEY, hasCoordinate, jstDateIso, addDaysToIso, coordinateRewardBasisDate } from '../../../js/data.js';
import { verifyUser, getProfile, adminCreateUser, restSelect, restUpdate, restInsert } from '../../_lib/supabaseAdmin.js';
import { generatePassword } from '../../_lib/tempPassword.js';
import { notifyCoordAssigned } from '../../_lib/coordinate.js';

const BOOKING_FIELDS = 'id,order_number,booking_date,start_time,status,customer_name,customer_gender,plan_name,options,photographer_id,coordinator_id,coordinator_assigned_at,coordinate_done_at,created_at';
const ASSIGNABLE = ['paid', 'confirmed', 'requested'];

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
  const profile = await getProfile(env, user.id);
  if (!profile || profile.role !== 'ops') return jsonResponse({ error: '運営権限がありません。' }, 403);
  const action = payload && payload.action;

  try {
    await restSelect(env, 'coordinators', { select: 'profile_id', limit: '1' });
  } catch (err) {
    console.error('coordinate/ops: tables missing', err);
    return jsonResponse({ error: 'データベースの準備ができていません。supabase/schema.sql の「服装コーディネート」の部分を SQL Editor で実行してください。', setup: true }, 409);
  }

  if (action === 'list') {
    const since = addDaysToIso(jstDateIso(), -45);
    const [coordinators, bookings, rewards] = await Promise.all([
      restSelect(env, 'coordinators', { select: '*', order: 'created_at.asc' }),
      restSelect(env, 'bookings', {
        select: BOOKING_FIELDS, options: `cs.${JSON.stringify([{ key: COORDINATE_OPTION_KEY }])}`,
        status: 'not.in.(pending_payment)', booking_date: `gte.${since}`, order: 'booking_date.asc,start_time.asc', limit: '300',
      }),
      restSelect(env, 'coordinate_rewards', { select: '*', order: 'completed_at.desc', limit: '500' }),
    ]);
    return jsonResponse({ coordinators, bookings, rewards });
  }

  if (action === 'create') {
    const name = String(payload.name || '').trim().slice(0, 60);
    const email = String(payload.email || '').trim();
    if (!name) return jsonResponse({ error: '名前が必要です。' }, 400);
    if (!email) return jsonResponse({ error: 'メールアドレスが必要です。' }, 400);
    const password = generatePassword();
    let created;
    try {
      // メタデータの role は 'client' にしておき（トリガーはカメラマンの行を作らない）、すぐ下で coordinator に変える。
      created = await adminCreateUser(env, { email, password, metadata: { role: 'client', name } });
    } catch (err) {
      console.error('coordinate/ops create failed', err);
      const message = /registered|exists/i.test(err.message) ? 'このメールアドレスはすでに登録されています（お客様やカメラマンとして使っているアドレスとは別のアドレスにしてください）。' : (err.message || 'アカウント作成に失敗しました。');
      return jsonResponse({ error: message }, err.status && err.status < 500 ? err.status : 502);
    }
    try {
      await restUpdate(env, 'profiles', { id: `eq.${created.id}` }, { role: 'coordinator', name });
      await restInsert(env, 'coordinators', { profile_id: created.id, name, active: true });
    } catch (err) {
      console.error('coordinate/ops: role/coordinators failed', err);
      return jsonResponse({ error: `ログインアカウント（${email}）は作成しましたが、コーディネーターの設定に失敗しました。supabase/schema.sql の「服装コーディネート」の部分を実行してから、もう一度お試しください。` }, 502);
    }
    return jsonResponse({ id: created.id, email, password });
  }

  if (action === 'update') {
    const [c] = await restSelect(env, 'coordinators', { profile_id: `eq.${payload.profile_id}`, select: 'profile_id' });
    if (!c) return jsonResponse({ error: 'コーディネーターが見つかりません。' }, 404);
    await restUpdate(env, 'coordinators', { profile_id: `eq.${c.profile_id}` }, { active: !!payload.active });
    return jsonResponse({ ok: true });
  }

  if (action === 'assign') {
    const [b] = await restSelect(env, 'bookings', { id: `eq.${payload.booking_id}`, select: '*' });
    if (!b || !hasCoordinate(b)) return jsonResponse({ error: '服装コーディネートの申し込みがある予約が見つかりません。' }, 404);
    if (!ASSIGNABLE.includes(b.status)) return jsonResponse({ error: 'この予約は割り当てられません（キャンセル・撮影済みなど）。' }, 409);
    if (b.coordinate_done_at) return jsonResponse({ error: 'ご提案が完了しているため、担当は変えられません。' }, 409);
    const [c] = await restSelect(env, 'coordinators', { profile_id: `eq.${payload.coordinator_id}`, select: '*' });
    if (!c || !c.active) return jsonResponse({ error: 'コーディネーターが見つからないか、停止中です。' }, 400);
    if (b.coordinator_id === c.profile_id) return jsonResponse({ ok: true, unchanged: true });
    const [updated] = await restUpdate(env, 'bookings', { id: `eq.${b.id}` }, { coordinator_id: c.profile_id, coordinator_assigned_at: new Date().toISOString() });
    await notifyCoordAssigned(env, updated || b, c, new URL(request.url).origin);
    return jsonResponse({ ok: true });
  }

  if (action === 'release') {
    const month = String(payload.month || '');
    if (!/^\d{4}-\d{2}$/.test(month)) return jsonResponse({ error: '月の指定が正しくありません。' }, 400);
    if (month >= jstDateIso().slice(0, 7)) return jsonResponse({ error: 'まだ締めていない月です（完了した月の翌月から振り込めます）。' }, 409);
    const rows = await restSelect(env, 'coordinate_rewards', { coordinator_profile_id: `eq.${payload.coordinator_id}`, payout_status: 'eq.pending', select: 'id,completed_at' });
    const ids = rows.filter((r) => coordinateRewardBasisDate(r).slice(0, 7) === month).map((r) => r.id);
    if (!ids.length) return jsonResponse({ ok: true, count: 0 });
    await restUpdate(env, 'coordinate_rewards', { id: `in.(${ids.join(',')})` }, { payout_status: 'released', payout_released_at: new Date().toISOString() });
    return jsonResponse({ ok: true, count: ids.length });
  }

  return jsonResponse({ error: '不正なリクエストです。' }, 400);
}
