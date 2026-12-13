import { mountLayout } from '../layout.js';
import { signIn, signUp, getSession, getProfile, safeNext } from '../auth.js';

mountLayout();

const params = new URLSearchParams(location.search);
const next = safeNext(params.get('next'), '');

(async () => {
  const session = await getSession();
  if (!session) return;
  const profile = await getProfile();
  if (profile && profile.role === 'photographer') {
    location.href = next || 'admin.html';
  } else if (profile && profile.role === 'staff') {
    // 異性セレクトのスタッフ（セレクト専用アカウント）はスタッフの画面へ。
    location.href = 'staff.html';
  } else if (profile && profile.role === 'coordinator') {
    // 服装コーディネートのコーディネーターは、コーディネーターの画面へ。
    location.href = 'coordinator.html';
  }
})();

let mode = 'login';
const title = document.getElementById('form-title');
const nameField = document.getElementById('name-field');
const submitBtn = document.getElementById('submit-btn');
const toggle = document.getElementById('toggle-mode');
const errorEl = document.getElementById('form-error');
const NEXT_FOR_RESET = next || new URL('admin.html', location.href).href;

// Carries the typed email (and where to return) over to the reset page.
const forgotLink = document.getElementById('forgot-link');
forgotLink.addEventListener('click', (e) => {
  e.preventDefault();
  const url = new URL('reset-password.html', location.href);
  const email = document.getElementById('f-email').value.trim();
  if (email) url.searchParams.set('email', email);
  if (NEXT_FOR_RESET) url.searchParams.set('next', NEXT_FOR_RESET);
  location.href = url.href;
});

toggle.addEventListener('click', () => {
  mode = mode === 'login' ? 'signup' : 'login';
  if (mode === 'signup') {
    title.textContent = '新規登録';
    nameField.style.display = 'block';
    forgotLink.style.display = 'none';
    submitBtn.textContent = '登録する';
    toggle.textContent = 'ログイン';
    toggle.previousSibling.textContent = 'すでにアカウントをお持ちの方は ';
  } else {
    title.textContent = 'カメラマンログイン';
    nameField.style.display = 'none';
    forgotLink.style.display = '';
    submitBtn.textContent = 'ログイン';
    toggle.textContent = '新規登録';
    toggle.previousSibling.textContent = 'アカウントをお持ちでない方は ';
  }
  errorEl.style.display = 'none';
});

submitBtn.addEventListener('click', async () => {
  const email = document.getElementById('f-email').value.trim();
  const password = document.getElementById('f-password').value;
  const name = document.getElementById('f-name').value.trim();
  errorEl.style.display = 'none';
  submitBtn.disabled = true;
  try {
    if (mode === 'signup') {
      const confirmUrl = new URL('email-confirmed.html', location.href);
      confirmUrl.searchParams.set('pro', '1');
      if (next) confirmUrl.searchParams.set('next', next);
      const data = await signUp({
        email, password, name, role: 'photographer',
        redirectTo: confirmUrl.href,
      });
      // With Supabase "Confirm email" on, there's no session until the emailed
      // link is opened — redirecting now would just bounce back to login.
      if (!data.session) {
        errorEl.textContent = `${email} に確認メールをお送りしました。メール内のリンクを開くと登録が完了します。`;
        errorEl.style.display = 'block';
        return;
      }
    } else {
      await signIn({ email, password });
      const profile = await getProfile().catch(() => null);
      if (profile && profile.role === 'staff') { location.href = 'staff.html'; return; }
      if (profile && profile.role === 'coordinator') { location.href = 'coordinator.html'; return; }
    }
    location.href = next || 'admin.html';
  } catch (err) {
    errorEl.textContent = err.message || 'メールアドレスまたはパスワードが正しくありません。';
    errorEl.style.display = 'block';
  } finally {
    submitBtn.disabled = false;
  }
});
