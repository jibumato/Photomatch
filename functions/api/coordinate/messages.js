// POST /api/coordinate/messages  { booking_id, action: 'list' | 'send' | 'intake', text?, image?: { data (base64), type }, answers? }
// 服装コーディネートのチャット（依頼者 ⇔ 担当コーディネーター。運営は読むだけ）。
// coord_messages はブラウザから直接読めないので、ここで本人か確かめてから返す。
// 画像は Storage の非公開バケット（coordinate）に置き、見せるときは1時間有効のリンクを付ける。
//   list：予約の概要（担当の名前・完了したか）とメッセージ
//   send：テキストか画像（またはその両方）を送る。撮影日を過ぎた・キャンセルされた予約には送れない。
//         運営がチャットを終了した（coord_chats.stopped_at）予約にも送れない。
//         相手にはメール（依頼者にはLINEも）で知らせる（10分に1通まで）。
//   intake：依頼者が「はじめの質問」に答える（直す）。coord_chats.intake に保存し、チャットに1行残す。
import { coordinateChatOpen, normalizeCoordIntake, COORD_INTAKE_MESSAGE } from '../../../js/data.js';
import { verifyUser, restSelect, restInsert, restUpsert, storageUpload, storageSignedUrls } from '../../_lib/supabaseAdmin.js';
import { coordRoleFor, getCoordChat, notifyCoordMessage, COORD_BUCKET } from '../../_lib/coordinate.js';

const MAX_TEXT = 2000;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const BOOKING_FIELDS = 'id,client_id,coordinator_id,coordinator_assigned_at,coordinate_done_at,order_number,booking_date,start_time,status,options,customer_name,plan_name,photographer_id';

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

function decodeBase64(data) {
  const bin = atob(String(data).replace(/^data:[^,]*,/, ''));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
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
  const bookingId = payload && payload.booking_id;
  if (!bookingId) return jsonResponse({ error: 'booking_idが必要です。' }, 400);

  const [booking] = await restSelect(env, 'bookings', { id: `eq.${bookingId}`, select: BOOKING_FIELDS });
  const role = booking ? await coordRoleFor(env, user, booking) : null;
  // 「存在しない」と「関係のない予約」は同じ答えにする。
  if (!role) return jsonResponse({ error: '予約が見つかりません。' }, 404);
  let chat = await getCoordChat(env, booking.id);
  const stopped = !!(chat && chat.stopped_at);
  const open = coordinateChatOpen(booking) && !stopped;
  const closedError = stopped
    ? 'このチャットは、運営が終了しました。ご不明な点は運営（info.photomatch@gmail.com）までご連絡ください。'
    : 'このご予約のコーデの相談は終了しました（撮影日を過ぎたか、キャンセルされています）。';

  if (payload.action === 'send') {
    if (role === 'ops') return jsonResponse({ error: '運営はチャットを読むだけです。' }, 403);
    if (!open) return jsonResponse({ error: closedError }, 409);
    const text = String(payload.text || '').trim();
    if (text.length > MAX_TEXT) return jsonResponse({ error: `メッセージは${MAX_TEXT}文字以内で送ってください。` }, 400);
    let imagePath = null;
    if (payload.image) {
      const ext = IMAGE_TYPES[payload.image.type];
      if (!ext) return jsonResponse({ error: '画像は JPEG・PNG・WebP で送ってください。' }, 400);
      let bytes;
      try {
        bytes = decodeBase64(payload.image.data);
      } catch (e) {
        return jsonResponse({ error: '画像を読み込めませんでした。' }, 400);
      }
      if (!bytes.length || bytes.length > MAX_IMAGE_BYTES) return jsonResponse({ error: '画像が大きすぎます（4MBまで）。' }, 400);
      imagePath = `${booking.id}/${crypto.randomUUID()}.${ext}`;
      try {
        await storageUpload(env, COORD_BUCKET, imagePath, bytes, payload.image.type);
      } catch (err) {
        console.error('coordinate/messages: upload failed (has the coordinate bucket been created?)', err);
        return jsonResponse({ error: '画像を送れませんでした。時間をおいて、もう一度お試しください。' }, 502);
      }
    }
    if (!text && !imagePath) return jsonResponse({ error: 'メッセージか画像を入れてください。' }, 400);
    await restInsert(env, 'coord_messages', { booking_id: booking.id, sender_role: role, sender_id: user.id, text, image_path: imagePath });
    await notifyCoordMessage(env, booking, role, text, !!imagePath, new URL(request.url).origin);
  } else if (payload.action === 'intake') {
    if (role !== 'client') return jsonResponse({ error: 'この質問に答えられるのは、依頼者の方だけです。' }, 403);
    if (!open) return jsonResponse({ error: closedError }, 409);
    if (chat && chat.missing) return jsonResponse({ error: 'いまは回答を保存できません。チャットで直接お送りください。' }, 503);
    const { answers, missing } = normalizeCoordIntake(payload.answers);
    if (missing.length) return jsonResponse({ error: '必須の質問にお答えください。', missing }, 400);
    const first = !(chat && chat.intake);
    const [saved] = await restUpsert(env, 'coord_chats', { booking_id: booking.id, intake: answers, intake_at: new Date().toISOString() });
    chat = saved || { ...(chat || {}), intake: answers };
    if (first) await restInsert(env, 'coord_messages', { booking_id: booking.id, sender_role: 'client', sender_id: user.id, text: COORD_INTAKE_MESSAGE, image_path: null });
    await notifyCoordMessage(env, booking, role, first ? COORD_INTAKE_MESSAGE : 'はじめの質問の回答を直しました。', false, new URL(request.url).origin);
  } else if (payload.action !== 'list') {
    return jsonResponse({ error: '不正なリクエストです。' }, 400);
  }

  const rows = await restSelect(env, 'coord_messages', { booking_id: `eq.${booking.id}`, select: 'id,sender_role,text,image_path,created_at', order: 'created_at.asc', limit: '500' });
  let urls = {};
  try {
    urls = await storageSignedUrls(env, COORD_BUCKET, rows.filter((m) => m.image_path).map((m) => m.image_path));
  } catch (err) {
    console.error('coordinate/messages: sign failed', err);
  }
  let coordinatorName = '';
  if (booking.coordinator_id) {
    const [c] = await restSelect(env, 'coordinators', { profile_id: `eq.${booking.coordinator_id}`, select: 'name' });
    coordinatorName = (c && c.name) || '';
  }
  return jsonResponse({
    role,
    open,
    stopped,
    intake: (chat && chat.intake) || null,
    intake_available: !(chat && chat.missing),
    booking: {
      id: booking.id, order_number: booking.order_number, booking_date: booking.booking_date, start_time: booking.start_time,
      customer_name: role === 'client' ? undefined : booking.customer_name, plan_name: booking.plan_name,
      assigned: !!booking.coordinator_id, coordinator_name: coordinatorName, done_at: booking.coordinate_done_at,
    },
    messages: rows.map((m) => ({ id: m.id, sender_role: m.sender_role, text: m.text, image_url: m.image_path ? urls[m.image_path] || null : null, has_image: !!m.image_path, created_at: m.created_at })),
  });
}
