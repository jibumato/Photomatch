import { supabase } from './supabaseClient.js';
import { trackEvent } from './analytics.js';

// profiles.role is either 'client' or 'photographer'.
// A DB trigger (see supabase/schema.sql: handle_new_user) creates the
// profiles row automatically from auth.users metadata on sign-up.

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getProfile() {
  const session = await getSession();
  if (!session) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();
  if (error) return null;
  return data;
}

export function onAuthStateChange(cb) {
  return supabase.auth.onAuthStateChange((_event, session) => cb(session));
}

export async function signUp({ email, password, name, gender, role, redirectTo }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, role, ...(gender ? { gender } : {}) }, ...(redirectTo ? { emailRedirectTo: redirectTo } : {}) },
  });
  if (error) throw error;
  return data;
}

// One form for both new and returning customers: try logging in first, and
// only if the credentials don't match an account, register one.
// Resolves to { status: 'signed_in' } | { status: 'confirm_email' }
// (Supabase "Confirm email" is on, so the session starts after the link in the
// confirmation email is opened) | { status: 'wrong_password' } |
// { status: 'email_not_confirmed' }. Other failures throw.
export async function signInOrSignUp({ email, password, name, gender, redirectTo }) {
  const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (!signInError && signInData.session) { trackEvent('login', { method: 'email' }); return { status: 'signed_in' }; }
  if (signInError && /not confirmed/i.test(signInError.message || '')) return { status: 'email_not_confirmed' };
  if (signInError && !/invalid login credentials/i.test(signInError.message || '')) throw signInError;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, role: 'client', ...(gender ? { gender } : {}) }, ...(redirectTo ? { emailRedirectTo: redirectTo } : {}) },
  });
  if (error) {
    if (/already registered|already exists/i.test(error.message || '')) return { status: 'wrong_password' };
    throw error;
  }
  if (data.session) { trackEvent('sign_up', { method: 'email' }); return { status: 'signed_in' }; }
  // アクセス解析：登録したが、確認メールのリンクを開くまで先に進めない状態（離脱しやすい）。
  if (data.user && (data.user.identities || []).length) trackEvent('sign_up_email_pending');
  // With email confirmation on, Supabase answers a sign-up for an existing
  // address with a user that has no identities (to avoid revealing which
  // addresses are registered) — since login just failed, the password is wrong.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return { status: 'wrong_password' };
  }
  return { status: 'confirm_email' };
}

export async function resendSignupEmail(email, redirectTo) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    ...(redirectTo ? { options: { emailRedirectTo: redirectTo } } : {}),
  });
  if (error) throw error;
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  trackEvent('login', { method: 'email' });
  return data;
}

// Password reset: the emailed link lands on reset-password.html with a
// recovery session, where updatePassword() sets the new one. `next` is carried
// through so the customer ends up back where they started (e.g. mid-booking).
// Supabase answers the same way whether or not the address is registered.
export async function requestPasswordReset(email, next) {
  const url = new URL('reset-password.html', location.href);
  if (next) url.searchParams.set('next', next);
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: url.href });
  if (error) throw error;
}

export async function updatePassword(password) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

// Only same-origin destinations are honored for ?next=, so a crafted link
// can't bounce someone to another site after logging in.
// Turns Supabase's English auth errors ("Invalid login credentials", ...) into
// a message for the screen. `tr` is the page's translator (i18n `t`); pages
// without one get Japanese.
const AUTH_ERRORS = [
  [/invalid login credentials|invalid_credentials|invalid grant/i, 'login.error.invalid', 'メールアドレスまたはパスワードが正しくありません。わからない場合は「パスワードをお忘れの方」から設定し直せます。'],
  [/not confirmed/i, 'login.error.notConfirmed', 'メールアドレスの確認が済んでいません。登録時にお送りした確認メールのリンクを開いてください。'],
  [/rate limit|too many|seconds/i, 'login.error.rateLimited', '試行回数が多すぎます。少し時間をおいてから、もう一度お試しください。'],
  [/already registered|already exists/i, 'login.error.alreadyRegistered', 'このメールアドレスはすでに登録されています。ログインしてください。'],
  [/at least 6|password should be|weak password/i, 'login.error.weakPassword', 'パスワードは6文字以上でご記入ください。'],
  [/failed to fetch|network|load failed/i, 'login.error.network', '通信に失敗しました。電波の良い場所で、もう一度お試しください。'],
];
export function authErrorMessage(err, tr) {
  const msg = (err && err.message) || '';
  const hit = AUTH_ERRORS.find(([re]) => re.test(msg));
  if (hit) return tr ? tr(hit[1]) : hit[2];
  return tr ? tr('login.genericError') : 'ログインできませんでした。メールアドレスとパスワードをご確認ください。';
}

export function safeNext(raw, fallback) {
  if (!raw) return fallback;
  try {
    const url = new URL(raw, location.href);
    return url.origin === location.origin ? url.href : fallback;
  } catch (e) {
    return fallback;
  }
}

export async function signOut() {
  await supabase.auth.signOut();
}

// Redirect helpers used at the top of role-gated pages.
export async function requireRole(role, redirectTo) {
  const profile = await getProfile();
  if (!profile || profile.role !== role) {
    window.location.href = redirectTo;
    return null;
  }
  return profile;
}
