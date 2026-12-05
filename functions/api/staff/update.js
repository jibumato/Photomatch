// POST /api/staff/update  { profile_id, gender?, payee_photographer_id?, active? }
// ops-only. 異性セレクトのスタッフの設定（性別・報酬の受取先・有効/停止）を変える。
// 停止すると、そのスタッフはログインしても予約が見えず、おすすめも送れない。
import { verifyUser, getProfile, restSelect, restUpdate } from '../../_lib/supabaseAdmin.js';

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
  const id = payload && payload.profile_id;
  if (!id) return jsonResponse({ error: 'profile_id が必要です。' }, 400);
  const patch = {};
  if ('gender' in payload) {
    if (!['male', 'female'].includes(payload.gender)) return jsonResponse({ error: '性別が正しくありません。' }, 400);
    patch.gender = payload.gender;
  }
  if ('active' in payload) patch.active = !!payload.active;
  if ('payee_photographer_id' in payload) patch.payee_photographer_id = payload.payee_photographer_id || null;
  if (!Object.keys(patch).length) return jsonResponse({ error: '変更する項目がありません。' }, 400);

  const user = await verifyUser(request);
  if (!user) return jsonResponse({ error: 'ログインが必要です。' }, 401);
  const profile = await getProfile(env, user.id);
  if (!profile || profile.role !== 'ops') return jsonResponse({ error: '運営権限がありません。' }, 403);

  if (patch.payee_photographer_id) {
    const [p] = await restSelect(env, 'photographers', { id: `eq.${patch.payee_photographer_id}`, select: 'id' });
    if (!p) return jsonResponse({ error: '報酬の受取先のカメラマンが見つかりません。' }, 400);
  }
  const updated = await restUpdate(env, 'staff_pickers', { profile_id: `eq.${id}` }, patch);
  if (!updated.length) return jsonResponse({ error: 'スタッフが見つかりません。' }, 404);
  return jsonResponse({ ok: true, staff: updated[0] });
}
