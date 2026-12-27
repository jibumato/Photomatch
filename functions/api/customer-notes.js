// POST /api/customer-notes  { action: 'list', booking_ids } | { action: 'save', booking_id, note }
// カメラマン用の「お客様メモ」と、新規・リピートの判別。
//   list  自分の予約ごとに { visit（このお客様の何回目の撮影か）, total, notes（同じお客様の、ほかの予約のメモ）, note（この予約のメモ） }
//   save  自分の予約のメモを保存する（1000文字まで。空にすると消える）
// お客様は「同じ電話番号」で判別する（bookings.phone_key。supabase/schema.sql の「お客様メモ」）。
// キャンセルした予約と、支払い前の予約は回数に数えない。メモはお客様には見せない（このAPIはカメラマンと運営だけ）。
import { verifyUser, getProfile, restSelect, restUpsert, restDelete } from '../_lib/supabaseAdmin.js';

const NOTE_MAX = 1000;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
const UUID = /^[0-9a-f-]{36}$/i;
const quoteList = (vals) => `(${vals.map((v) => `"${String(v).replace(/"/g, '')}"`).join(',')})`;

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
  const isOps = profile && profile.role === 'ops';
  let myPhotographerIds = [];
  if (!isOps) {
    if (!profile || profile.role !== 'photographer') return jsonResponse({ error: 'カメラマンのアカウントでログインしてください。' }, 403);
    myPhotographerIds = (await restSelect(env, 'photographers', { profile_id: `eq.${user.id}`, select: 'id' })).map((r) => r.id);
  }
  const canSee = (b) => isOps || myPhotographerIds.includes(b.photographer_id);
  const action = payload && payload.action;

  try {
    if (action === 'list') {
      const ids = [...new Set((Array.isArray(payload.booking_ids) ? payload.booking_ids : []).filter((x) => UUID.test(String(x))))].slice(0, 200);
      if (!ids.length) return jsonResponse({ history: {} });
      const mine = (await restSelect(env, 'bookings', { id: `in.${quoteList(ids)}`, select: 'id,photographer_id,phone_key,booking_date,start_time' })).filter(canSee);
      const keys = [...new Set(mine.map((b) => b.phone_key).filter(Boolean))];
      const same = keys.length ? await restSelect(env, 'bookings', {
        phone_key: `in.${quoteList(keys)}`, status: 'not.in.(canceled,pending_payment)',
        select: 'id,phone_key,booking_date,start_time,photographer_id,photographers(name)',
      }) : [];
      const noteIds = [...new Set([...mine.map((b) => b.id), ...same.map((b) => b.id)])];
      const notes = noteIds.length ? await restSelect(env, 'customer_notes', { booking_id: `in.${quoteList(noteIds)}`, select: 'booking_id,note,updated_at' }) : [];
      const noteOf = Object.fromEntries(notes.map((n) => [n.booking_id, n]));
      const when = (b) => `${b.booking_date} ${String(b.start_time || '').slice(0, 5)}`;

      const history = {};
      for (const b of mine) {
        const others = b.phone_key ? same.filter((x) => x.phone_key === b.phone_key) : [];
        const earlier = others.filter((x) => x.id !== b.id && when(x) < when(b)).length;
        history[b.id] = {
          known: !!b.phone_key,
          visit: earlier + 1,
          total: others.some((x) => x.id === b.id) ? others.length : others.length + 1,
          note: (noteOf[b.id] && noteOf[b.id].note) || '',
          notes: others
            .filter((x) => x.id !== b.id && noteOf[x.id] && noteOf[x.id].note)
            .sort((x, y) => (when(x) < when(y) ? 1 : -1))
            .slice(0, 5)
            .map((x) => ({
              date: x.booking_date,
              photographer: (x.photographers && x.photographers.name) || '',
              mine: isOps ? false : myPhotographerIds.includes(x.photographer_id),
              note: noteOf[x.id].note,
            })),
        };
      }
      return jsonResponse({ history });
    }

    if (action === 'save') {
      const id = String(payload.booking_id || '');
      if (!UUID.test(id)) return jsonResponse({ error: '予約が見つかりません。' }, 400);
      const note = String(payload.note || '').replace(/\r\n/g, '\n').trim();
      if (note.length > NOTE_MAX) return jsonResponse({ error: `メモは${NOTE_MAX}文字までです。` }, 400);
      const [b] = await restSelect(env, 'bookings', { id: `eq.${id}`, select: 'id,photographer_id' });
      if (!b || !canSee(b)) return jsonResponse({ error: '予約が見つかりません。' }, 404);
      if (!note) {
        await restDelete(env, 'customer_notes', { booking_id: `eq.${id}` });
      } else {
        await restUpsert(env, 'customer_notes', { booking_id: id, photographer_id: b.photographer_id, note, updated_by: user.id, updated_at: new Date().toISOString() });
      }
      return jsonResponse({ ok: true, note });
    }

    return jsonResponse({ error: '不正なリクエストです。' }, 400);
  } catch (err) {
    console.error('customer-notes', err);
    // supabase/schema.sql の「お客様メモ」を実行する前は、表や列がなくてここに来る
    const missing = /phone_key|customer_notes/.test(String(err && err.message));
    return jsonResponse({ error: missing ? 'お客様メモの準備ができていません（運営の設定待ち）。' : 'メモを読み込めませんでした。', setupNeeded: missing }, missing ? 503 : 500);
  }
}
