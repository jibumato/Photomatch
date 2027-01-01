// GET|POST /api/surveys/remind
// 毎日10:00（日本時間）に Supabase の pg_cron から呼ばれる（supabase/schema.sql）。
// 撮影日から SURVEY_DAY30_DAYS 日が過ぎた納品済みの予約に、「写真を使ってみてのアンケート」の案内を
// メール（と、連携していれば LINE）で1回だけ送る（bookings.survey30_mailed_at）。
// 口コミをまだ書いていない人には、口コミを書くリンク（mypage.html?review=<予約ID>）も添える。
// 回答済み（surveys.kind = 'day30'）の予約には送らない。撮影から60日を過ぎた予約は対象外。
//
// 誰が呼んでも、送るべき案内を1回ずつ送るだけ。CRON_SECRET を設定した場合は X-Cron-Secret が必要。
import { SURVEY_DAY30_DAYS, jstDateIso, addDaysToIso } from '../../../js/data.js';
import { restSelect, restUpdate } from '../../_lib/supabaseAdmin.js';
import { sendEmail } from '../../_lib/email.js';
import { pushToCustomer } from '../../_lib/line.js';

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

async function run({ request, env }) {
  if (env.CRON_SECRET && request.headers.get('X-Cron-Secret') !== env.CRON_SECRET) {
    return jsonResponse({ error: 'forbidden' }, 403);
  }
  const today = jstDateIso();
  let due;
  try {
    due = await restSelect(env, 'bookings', {
      select: 'id,client_id,customer_name,booking_date,start_time',
      status: 'in.(paid,confirmed,completed)',
      delivered_at: 'not.is.null',
      survey30_mailed_at: 'is.null',
      and: `(booking_date.lte.${addDaysToIso(today, -SURVEY_DAY30_DAYS)},booking_date.gte.${addDaysToIso(today, -60)})`,
      order: 'booking_date.asc',
      limit: '50',
    });
  } catch (err) {
    // supabase/schema.sql の survey30_mailed_at がまだない場合など。
    console.error('surveys/remind: select failed', err);
    return jsonResponse({ error: 'not ready' }, 503);
  }
  if (!due.length) return jsonResponse({ sent: 0 });

  const answered = await restSelect(env, 'surveys', { select: 'booking_id', kind: 'eq.day30', booking_id: `in.(${due.map((b) => b.id).join(',')})` }).catch(() => []);
  const done = new Set(answered.map((r) => r.booking_id));
  // まだ口コミを書いていない人には、口コミのリンクも添える。
  const reviews = await restSelect(env, 'reviews', { select: 'booking_id', booking_id: `in.(${due.map((b) => b.id).join(',')})` }).catch(() => []);
  const reviewed = new Set(reviews.map((r) => r.booking_id));
  const origin = new URL(request.url).origin;
  let sent = 0;
  for (const b of due) {
    // 先に印を付けて、失敗しても同じ予約に何度も送らないようにする。
    await restUpdate(env, 'bookings', { id: `eq.${b.id}` }, { survey30_mailed_at: new Date().toISOString() });
    if (done.has(b.id)) continue;
    const link = `${origin}/mypage.html?survey=${b.id}&kind=day30`;
    const reviewLink = reviewed.has(b.id) ? '' : `${origin}/mypage.html?review=${b.id}`;
    const [customer] = await restSelect(env, 'profiles', { id: `eq.${b.client_id}`, select: 'email' }).catch(() => []);
    if (customer && customer.email) {
      try {
        await sendEmail(env, {
          log: { booking_id: b.id, kind: 'survey_day30', role: 'customer' },
          to: customer.email,
          subject: '【PhotoMatch】写真を使ってみていかがですか？（アンケートのお願い）',
          text: `${b.customer_name || 'お客'} 様\n\n撮影（${b.booking_date}）から1か月ほど経ちました。PhotoMatchの写真はお役に立っていますか？\n\n写真を変えてからのマッチ数などの変化を、かんたんなアンケートでお聞かせください（数問・任意）。いただいた回答は、サービスの改善に使わせていただきます。\n\n■アンケートに答える\n${link}\n\n${reviewLink ? `撮影の口コミも、よろしければお書きください。カメラマンのページに公開され、これから撮影を考えている方の参考になります（表示名は匿名にできます）。\n\n■口コミを書く\n${reviewLink}\n\n` : ''}マッチ数が増えなかった場合は、マイページから「マッチング数保証」の申請もできます（撮影日から30日後〜14日間）。\n\nPhotoMatch`,
        });
        sent += 1;
      } catch (err) {
        console.error('surveys/remind: email failed', b.id, err);
      }
    }
    await pushToCustomer(env, b.client_id, [
      { type: 'text', text: `【アンケートのお願い】\n撮影から1か月ほど経ちました。写真を使ってみての変化を、かんたんなアンケートでお聞かせください（数問・任意）。\n${link}${reviewLink ? `\n\n撮影の口コミも、よろしければお書きください（匿名でも書けます）。\n${reviewLink}` : ''}` },
    ]).catch(() => {});
  }
  return jsonResponse({ sent, checked: due.length });
}

export const onRequestGet = run;
export const onRequestPost = run;
