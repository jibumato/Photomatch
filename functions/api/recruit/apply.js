// POST /api/recruit/apply  カメラマン募集ページ（recruit.html）の応募フォーム。
// 応募内容を運営（OPS_EMAIL、なければ info.photomatch@gmail.com）にメールで知らせる。
// DBには保存しない。返信は応募者に届くよう reply_to を応募者のメールアドレスにする。
// 応募者への自動返信メールは送らない（他人のアドレスを入れて送りつけるいたずらを防ぐため）。
// いたずら対策：画面に見えない入力欄（website）が埋まっている、または画面を開いてすぐの送信は、
// 送ったように見せて何もしない。
import { normalizeRecruitApplication } from '../../../js/data.js';
import { sendEmail } from '../../_lib/email.js';

const CONTACT = 'info.photomatch@gmail.com';
const MIN_ELAPSED_MS = 4000;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

export function recruitEmailText(app, origin) {
  return [
    'カメラマン募集ページから応募がありました。',
    '',
    `お名前：${app.name}`,
    `メール：${app.email}`,
    `電話番号：${app.phone}`,
    `活動エリア：${app.areas.join('・')}`,
    '',
    '■ カメラ・レンズ',
    app.gear,
    '',
    '■ 人物撮影の経験',
    app.experience,
    '',
    `■ 作例：${app.portfolio}`,
    `■ Instagram：${app.instagram || '（なし）'}`,
    '',
    '■ 撮影できる曜日・時間帯・回数',
    app.availability,
    '',
    '■ 応募のきっかけ・自己PR',
    app.message || '（なし）',
    '',
    '※このメールに返信すると、応募者に届きます。',
    `${origin}/recruit.html`,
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
  const { app, error } = normalizeRecruitApplication(payload);
  if (error) return jsonResponse({ error }, 400);

  const origin = new URL(request.url).origin;
  try {
    await sendEmail(env, {
      to: env.OPS_EMAIL || CONTACT,
      replyTo: app.email,
      subject: `【PhotoMatch運営】カメラマン応募：${app.name} 様（${app.areas.join('・')}）`,
      text: recruitEmailText(app, origin),
    });
  } catch (err) {
    console.error('recruit/apply: email failed', err);
    return jsonResponse({ error: '送信に失敗しました。時間をおいて再度お試しいただくか、InstagramのDMでご連絡ください。' }, 502);
  }
  return jsonResponse({ ok: true });
}
