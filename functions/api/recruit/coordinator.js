// POST /api/recruit/coordinator  コーディネーター募集ページ（coordinator-recruit.html）の応募フォーム。
// カメラマン募集（/api/recruit/apply）と同じ扱い：応募内容を運営（OPS_EMAIL、なければ
// info.photomatch@gmail.com）にメールで知らせるだけで、DBには保存しない。返信は応募者に届くよう
// reply_to を応募者のメールアドレスにする。応募者への自動返信は送らない（いたずら防止）。
// いたずら対策：見えない入力欄（website）が埋まっている、または画面を開いてすぐの送信は、
// 送ったように見せて何もしない。
import { normalizeCoordinatorApplication } from '../../../js/data.js';
import { sendEmail } from '../../_lib/email.js';

const CONTACT = 'info.photomatch@gmail.com';
const MIN_ELAPSED_MS = 4000;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

export function coordinatorApplicationEmailText(app, origin) {
  return [
    'コーディネーター募集ページから応募がありました。',
    '',
    `お名前：${app.name}`,
    `メール：${app.email}`,
    `電話番号：${app.phone}`,
    '',
    '■ アパレルの経験',
    app.experience,
    '',
    '■ 得意なテイスト・対応できるコーデ',
    app.style,
    '',
    `■ コーデの例：${app.portfolio || '（なし）'}`,
    '',
    '■ 返信できる時間帯・月の件数の目安',
    app.availability,
    '',
    '■ 応募のきっかけ・自己PR',
    app.message || '（なし）',
    '',
    '※このメールに返信すると、応募者に届きます。',
    '※採用する場合は、運営画面の「服装コーディネート」でコーディネーターのアカウントを作成してください。',
    `${origin}/coordinator-recruit.html`,
  ].join('\n');
}

export async function onRequestPost({ request, env }) {
  let payload;
  try {
    payload = await request.json();
  } catch (e) {
    return jsonResponse({ error: '不正なリクエストです。' }, 400);
  }
  if (payload && (payload.website || Number(payload.elapsed_ms) < MIN_ELAPSED_MS)) {
    return jsonResponse({ ok: true });
  }
  const { app, error } = normalizeCoordinatorApplication(payload);
  if (error) return jsonResponse({ error }, 400);

  const origin = new URL(request.url).origin;
  try {
    await sendEmail(env, {
      to: env.OPS_EMAIL || CONTACT,
      replyTo: app.email,
      subject: `【PhotoMatch運営】コーディネーター応募：${app.name} 様`,
      text: coordinatorApplicationEmailText(app, origin),
    });
  } catch (err) {
    console.error('recruit/coordinator: email failed', err);
    return jsonResponse({ error: '送信に失敗しました。時間をおいて再度お試しいただくか、InstagramのDMでご連絡ください。' }, 502);
  }
  return jsonResponse({ ok: true });
}
