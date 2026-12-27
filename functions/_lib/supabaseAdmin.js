// Supabase REST helpers for Cloudflare Pages Functions.
//
// SUPABASE_URL / SUPABASE_ANON_KEY are public values, so we import the same
// constants the browser uses instead of duplicating them as env vars.
// SUPABASE_SERVICE_ROLE_KEY bypasses RLS — it must only ever be read from
// env (a Cloudflare Pages secret) and never sent to the client.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../../js/config.js';

// Resolves the signed-in user from a request's `Authorization: Bearer <token>`
// header by asking Supabase's GoTrue service to validate it. Returns null if
// missing/invalid — never throws, so callers can respond 401 uniformly.
export async function verifyUser(request) {
  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return null;
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  return res.json(); // { id, email, ... }
}

function serviceHeaders(env, extra) {
  if (!env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured');
  return {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    ...extra,
  };
}

// service_role-authenticated PostgREST calls — bypass RLS entirely, so every
// caller is responsible for its own authorization checks before using these.
export async function restSelect(env, table, query) {
  const params = new URLSearchParams(query);
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${params.toString()}`, {
    headers: serviceHeaders(env),
  });
  if (!res.ok) throw new Error(`Supabase select failed on ${table}: ${res.status} ${await res.text()}`);
  return res.json();
}

export async function restInsert(env, table, row) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: serviceHeaders(env, { 'Content-Type': 'application/json', Prefer: 'return=representation' }),
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase insert failed on ${table}: ${res.status} ${await res.text()}`);
  const rows = await res.json();
  return rows[0];
}

// Insert or, on a primary-key clash, overwrite (PostgREST merge-duplicates).
export async function restUpsert(env, table, row) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: serviceHeaders(env, { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' }),
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase upsert failed on ${table}: ${res.status} ${await res.text()}`);
  return res.json();
}

export async function restUpdate(env, table, match, patch) {
  const params = new URLSearchParams(match);
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${params.toString()}`, {
    method: 'PATCH',
    headers: serviceHeaders(env, { 'Content-Type': 'application/json', Prefer: 'return=representation' }),
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`Supabase update failed on ${table}: ${res.status} ${await res.text()}`);
  return res.json();
}

export async function restDelete(env, table, match) {
  const params = new URLSearchParams(match);
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${params.toString()}`, {
    method: 'DELETE',
    headers: serviceHeaders(env),
  });
  if (!res.ok) throw new Error(`Supabase delete failed on ${table}: ${res.status} ${await res.text()}`);
}

export async function getProfile(env, userId) {
  const rows = await restSelect(env, 'profiles', { id: `eq.${userId}`, select: '*' });
  return rows[0] || null;
}

// Creates a confirmed auth user via the GoTrue Admin API (service_role only).
// `handle_new_user` (see schema.sql) picks up raw_user_meta_data on insert
// and auto-creates the matching profiles/photographers rows, same as a
// self-service sign-up through pro-login.html.
export async function adminCreateUser(env, { email, password, metadata }) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: serviceHeaders(env, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ email, password, email_confirm: true, user_metadata: metadata }),
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.msg || data.error_description || data.error || 'ユーザー作成に失敗しました。');
    err.status = res.status;
    throw err;
  }
  return data; // { id, email, ... }
}

// Makes a one-time "set your password" link for an existing auth user via the
// GoTrue Admin API (service_role only), without sending Supabase's own email.
// It is the same kind of link as the "forgot password" email: it opens
// redirectTo (reset-password.html) with a recovery session, where the user
// picks a new password. It expires like Supabase's recovery emails do.
export async function adminRecoveryLink(env, email, redirectTo) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/generate_link`, {
    method: 'POST',
    headers: serviceHeaders(env, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ type: 'recovery', email, redirect_to: redirectTo }),
  });
  const data = await res.json().catch(() => ({}));
  const link = data.action_link || (data.properties && data.properties.action_link);
  if (!res.ok || !link) {
    const err = new Error(data.msg || data.error_description || data.error || 'パスワード設定リンクを作れませんでした。');
    err.status = res.status;
    throw err;
  }
  return link;
}

// Sets a new password on an existing auth user via the GoTrue Admin API
// (service_role only). email_confirm is forced on so an account that was
// never confirmed can still be handed over with the new password.
export async function adminSetPassword(env, userId, password) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    headers: serviceHeaders(env, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ password, email_confirm: true }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.msg || data.error_description || data.error || 'パスワードの更新に失敗しました。');
    err.status = res.status;
    throw err;
  }
  return data;
}

// ---- Storage（service role。バケットは非公開のまま、見せるときは期限つきのリンクを発行する） ----
// bytes: Uint8Array / ArrayBuffer。path はバケット内のパス（例 "<booking_id>/<uuid>.jpg"）。
export async function storageUpload(env, bucket, path, bytes, contentType) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${path}`, {
    method: 'POST',
    headers: serviceHeaders(env, { 'Content-Type': contentType, 'x-upsert': 'false' }),
    body: bytes,
  });
  if (!res.ok) throw new Error(`Supabase storage upload failed on ${bucket}: ${res.status} ${await res.text()}`);
}

// 期限つきのリンク（expiresIn 秒）。{ [path]: url }。発行できなかったパスは入らない。
export async function storageSignedUrls(env, bucket, paths, expiresIn = 3600) {
  if (!paths.length) return {};
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/${bucket}`, {
    method: 'POST',
    headers: serviceHeaders(env, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ expiresIn, paths }),
  });
  if (!res.ok) throw new Error(`Supabase storage sign failed on ${bucket}: ${res.status} ${await res.text()}`);
  const rows = await res.json();
  const out = {};
  (rows || []).forEach((r) => { if (r && r.signedURL && !r.error) out[r.path] = `${SUPABASE_URL}/storage/v1${r.signedURL}`; });
  return out;
}
