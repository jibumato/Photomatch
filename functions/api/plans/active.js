// POST /api/plans/active  { photographer_id, plan_name, active }
// ops-only. カメラマンごとに、受け付けるプランを表示・非表示にする（plans.is_active）。
// 例：スマホプランだけを受け付けるカメラマンは、一眼のプランを非表示にする。
// 非表示にしたプランは、プロフィール・予約画面・空き枠一覧（プランを選んで来たとき）に出ず、
// 決済（/api/checkout/create-session）でも断る。すでに入っている予約には影響しない。
// プランの価格・内容は今までどおり SQL でだけ変える（ここで変えられるのは表示・非表示だけ）。
import { verifyUser, getProfile, restSelect, restUpdate } from '../../_lib/supabaseAdmin.js';
import { isActivePlan } from '../../../js/data.js';

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

const SETUP_MESSAGE = 'データベースの更新が必要です。Supabase の SQL Editor で、supabase/schema.sql の「受け付けるプランの表示・非表示」の部分を実行してから、もう一度お試しください。';

export async function onRequestPost({ request, env }) {
  let payload;
  try {
    payload = await request.json();
  } catch (e) {
    return jsonResponse({ error: '不正なリクエストです。' }, 400);
  }
  const photographerId = payload && typeof payload.photographer_id === 'string' ? payload.photographer_id : '';
  const planName = payload && typeof payload.plan_name === 'string' ? payload.plan_name : '';
  const active = payload && payload.active;
  if (!photographerId || !planName || typeof active !== 'boolean') {
    return jsonResponse({ error: 'photographer_id・plan_name・active（true / false）が必要です。' }, 400);
  }

  const user = await verifyUser(request);
  if (!user) return jsonResponse({ error: 'ログインが必要です。' }, 401);
  const profile = await getProfile(env, user.id);
  if (!profile || profile.role !== 'ops') return jsonResponse({ error: '運営権限がありません。' }, 403);

  try {
    const plans = await restSelect(env, 'plans', { photographer_id: `eq.${photographerId}`, select: '*' });
    const target = plans.find((pl) => pl.name === planName);
    if (!target) return jsonResponse({ error: 'このカメラマンには、そのプランが登録されていません。' }, 404);
    if (plans.length && !('is_active' in plans[0])) return jsonResponse({ error: SETUP_MESSAGE, setupNeeded: true }, 503);

    // 受付中のプランが1つもないと予約できなくなるので、最後の1つは非表示にできない。
    if (!active && isActivePlan(target) && plans.filter(isActivePlan).length <= 1) {
      return jsonResponse({ error: '受け付けるプランを1つ以上残してください。予約を止めたいときは「掲載を停止する」を使ってください。' }, 409);
    }

    await restUpdate(env, 'plans', { photographer_id: `eq.${photographerId}`, name: `eq.${planName}` }, { is_active: active });
    return jsonResponse({ ok: true, plan_name: planName, active });
  } catch (err) {
    console.error('plans/active failed', err);
    if (/is_active/.test(String(err.message))) return jsonResponse({ error: SETUP_MESSAGE, setupNeeded: true }, 503);
    return jsonResponse({ error: '保存に失敗しました。' }, 500);
  }
}
