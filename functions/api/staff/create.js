// POST /api/staff/create  { name, email, gender, payee_photographer_id }
// ops-only. 「異性スタッフ写真セレクト」専用のスタッフのログインアカウントを作り、仮パスワードを返す
// （カメラマン登録と同じく、運営が本人に渡す）。スタッフは pro-login.html からログインすると
// staff.html（自分と異性のお客様の、おすすめを選ぶ待ちの予約だけ）が開く。カメラマンの管理画面や
// お客様のマイページは使えない。payee_photographer_id：報酬の受取先のカメラマン（空なら報酬なし）。
// schema.sql の「異性スタッフ写真セレクトの担当スタッフ」の部分を実行してから使う。
import { verifyUser, getProfile, adminCreateUser, restSelect, restUpdate, restInsert } from '../../_lib/supabaseAdmin.js';
import { generatePassword } from '../../_lib/tempPassword.js';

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
  const name = String((payload && payload.name) || '').trim().slice(0, 60);
  const email = String((payload && payload.email) || '').trim();
  const gender = payload && payload.gender;
  const payee = (payload && payload.payee_photographer_id) || null;
  if (!name) return jsonResponse({ error: '名前が必要です。' }, 400);
  if (!email) return jsonResponse({ error: 'メールアドレスが必要です。' }, 400);
  if (!['male', 'female'].includes(gender)) return jsonResponse({ error: 'スタッフの性別を選んでください。' }, 400);

  const user = await verifyUser(request);
  if (!user) return jsonResponse({ error: 'ログインが必要です。' }, 401);
  const profile = await getProfile(env, user.id);
  if (!profile || profile.role !== 'ops') return jsonResponse({ error: '運営権限がありません。' }, 403);

  try {
    await restSelect(env, 'staff_pickers', { select: 'profile_id', limit: '1' });
  } catch (err) {
    console.error('staff/create: staff_pickers missing', err);
    return jsonResponse({ error: 'データベースの準備ができていません。supabase/schema.sql の「異性スタッフ写真セレクトの担当スタッフ」の部分を SQL Editor で実行してください。' }, 409);
  }
  if (payee) {
    const [p] = await restSelect(env, 'photographers', { id: `eq.${payee}`, select: 'id' });
    if (!p) return jsonResponse({ error: '報酬の受取先のカメラマンが見つかりません。' }, 400);
  }

  const password = generatePassword();
  let created;
  try {
    // メタデータの role は 'client' にしておき（トリガーはカメラマンの行を作らない）、すぐ下で staff に変える。
    created = await adminCreateUser(env, { email, password, metadata: { role: 'client', name } });
  } catch (err) {
    console.error('staff/create failed', err);
    const message = /registered|exists/i.test(err.message) ? 'このメールアドレスはすでに登録されています（カメラマンとして使っているアドレスとは別のアドレスにしてください）。' : (err.message || 'アカウント作成に失敗しました。');
    return jsonResponse({ error: message }, err.status && err.status < 500 ? err.status : 502);
  }

  try {
    await restUpdate(env, 'profiles', { id: `eq.${created.id}` }, { role: 'staff', name });
    await restInsert(env, 'staff_pickers', { profile_id: created.id, name, gender, payee_photographer_id: payee, active: true });
  } catch (err) {
    console.error('staff/create: role/staff_pickers failed', err);
    return jsonResponse({ error: `ログインアカウント（${email}）は作成しましたが、スタッフの設定に失敗しました。supabase/schema.sql の「異性スタッフ写真セレクトの担当スタッフ」の部分を実行してから、運営に連絡してください。` }, 502);
  }
  return jsonResponse({ id: created.id, email, password });
}
