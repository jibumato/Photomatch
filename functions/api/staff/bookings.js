// POST /api/staff/bookings  {}
// 異性セレクトのスタッフ（profiles.role = 'staff'、有効な staff_pickers の行がある人）用。
// スタッフはデータベースの予約を直接読めない（bookings の RLS）ので、ここで必要な分だけ返す：
// 「異性スタッフ写真セレクト」付き・納品済み・キャンセルでない予約のうち、お客様が自分と異性のもの
// （js/data.js の staffCanPick）で、まだ誰も送っていない予約と、自分が送った予約（送り直し用）。
// お客様の連絡先（メール・電話）は返さない。あわせて自分の報酬（staff_pick_rewards）も返す。
import { OPPOSITE_SEX_OPTION_KEY, staffCanPick } from '../../../js/data.js';
import { verifyUser, restSelect } from '../../_lib/supabaseAdmin.js';
import { getActiveStaff } from '../../_lib/staff.js';

const FIELDS = 'id,order_number,booking_date,start_time,status,customer_name,customer_gender,plan_name,options,delivery_url,delivered_at,staff_pick_note,staff_pick_at,staff_pick_by';
const DAYS_BACK = 120;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

export async function onRequestPost({ request, env }) {
  const user = await verifyUser(request);
  if (!user) return jsonResponse({ error: 'ログインが必要です。' }, 401);
  const staff = await getActiveStaff(env, user.id);
  if (!staff) return jsonResponse({ error: 'セレクト担当スタッフのアカウントではないか、停止中です。運営にお問い合わせください。' }, 403);

  const since = new Date(Date.now() - DAYS_BACK * 86400000).toISOString();
  const rows = await restSelect(env, 'bookings', {
    select: FIELDS,
    options: `cs.${JSON.stringify([{ key: OPPOSITE_SEX_OPTION_KEY }])}`,
    status: 'neq.canceled',
    delivered_at: `gte.${since}`,
    order: 'delivered_at.asc',
    limit: '300',
  });
  const bookings = rows.filter((b) => staffCanPick(staff.gender, b.customer_gender) && (!b.staff_pick_at || b.staff_pick_by === user.id));
  let rewards = [];
  try {
    rewards = await restSelect(env, 'staff_pick_rewards', { staff_profile_id: `eq.${user.id}`, select: 'booking_id,order_number,amount,picked_at,payout_status,payout_released_at', order: 'picked_at.desc', limit: '200' });
  } catch (err) {
    console.error('staff/bookings: rewards', err);
  }
  return jsonResponse({ staff: { name: staff.name, gender: staff.gender, has_payee: !!staff.payee_photographer_id }, bookings, rewards });
}
