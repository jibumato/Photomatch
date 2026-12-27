// POST /api/photographers/create  { name, email }
// ops-only. Creates a confirmed login account for a new photographer and
// hands the generated temp password back to ops to pass along — this is the
// "ops creates the account and hands it over" flow, as an alternative to the
// photographer self-registering at pro-login.html. The auth insert trigger
// (handle_new_user, see schema.sql) auto-creates the matching profiles row
// and a stub photographers row (id = profile_id = this user's uid). The stub
// is immediately hidden from search/profile pages since its profile fields
// (area/photo/bio/plans) are still empty — ops flips is_visible back on once
// the listing is filled in, same as the "参加未定で一時非表示" pattern.
//
// It also emails the photographer a welcome guide with a one-time "set your
// password" link (no password is written in the email), so ops doesn't have
// to pass the temp password along. The temp password still works and is still
// shown to ops, as a fallback when the email doesn't arrive. A failed email
// never fails the account creation: the response says `emailed: false`.
import { verifyUser, getProfile, adminCreateUser, adminRecoveryLink, restUpdate } from '../../_lib/supabaseAdmin.js';
import { generatePassword } from '../../_lib/tempPassword.js';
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
  const name = ((payload && payload.name) || '').trim();
  const email = ((payload && payload.email) || '').trim();
  if (!name) return jsonResponse({ error: '名前が必要です。' }, 400);
  if (!email) return jsonResponse({ error: 'メールアドレスが必要です。' }, 400);

  const user = await verifyUser(request);
  if (!user) return jsonResponse({ error: 'ログインが必要です。' }, 401);
  const profile = await getProfile(env, user.id);
  if (!profile || profile.role !== 'ops') return jsonResponse({ error: '運営権限がありません。' }, 403);

  const password = generatePassword();
  let created;
  try {
    created = await adminCreateUser(env, { email, password, metadata: { role: 'photographer', name } });
  } catch (err) {
    console.error('photographers/create failed', err);
    const message = /registered|exists/i.test(err.message) ? 'このメールアドレスはすでに登録されています。' : (err.message || 'アカウント作成に失敗しました。');
    return jsonResponse({ error: message }, err.status && err.status < 500 ? err.status : 502);
  }

  try {
    await restUpdate(env, 'photographers', { id: `eq.${created.id}` }, { is_visible: false });
  } catch (err) {
    console.error('photographers/create: failed to hide stub row', err);
  }

  let emailed = false;
  try {
    const origin = new URL(request.url).origin;
    const link = await adminRecoveryLink(env, email, `${origin}/reset-password.html`);
    const result = await sendEmail(env, { to: email, subject: '【PhotoMatch】カメラマン登録のご案内', text: welcomeText({ name, email, link, origin }) });
    emailed = !(result && result.skipped);
  } catch (err) {
    console.error('photographers/create: welcome email failed', err);
  }

  return jsonResponse({ id: created.id, email, password, emailed });
}

function welcomeText({ name, email, link, origin }) {
  return `${name} 様

PhotoMatch のカメラマンとしてご登録いただき、ありがとうございます。
ログイン用のアカウントを作成しました。次の順に進めてください。

■ 1. パスワードを設定する
下のリンクを開いて、ご自身でパスワードを決めてください。
設定が終わると、カメラマン用の管理画面が開きます。
${link}

※ リンクには有効期限があり、使えるのは1回だけです。期限が切れていた場合は、ログインページの「パスワードをお忘れの方」から、このメールアドレスで再設定メールを受け取ってください。

ログインページ：${origin}/pro-login.html
ログインID（メールアドレス）：${email}

■ 2. プロフィールを入力する
管理画面の「プロフィール設定」で、写真・活動エリア・紹介文などを入力してください。

■ 3. 運営の確認・掲載
入力が終わったら、運営が内容と本人確認・接客研修を確認して、サイトに掲載します。掲載までは、お客様からは見えません。

■ 4. シフトを開ける
掲載後、管理画面でシフト（撮影できる日時）を開けると、予約を受け付けられるようになります。

ご不明な点は、このメールに返信してお問い合わせください。

PhotoMatch 運営
${origin}/
`;
}
