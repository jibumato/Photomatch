// カメラマン募集ページ（recruit.html）の応募フォーム。送信すると /api/recruit/apply が
// 運営（info.photomatch@gmail.com）にメールで知らせる。応募内容はDBには保存しない。
import { mountLayout } from '../layout.js';
import { trackEvent } from '../analytics.js';
import { escapeHtml } from '../util.js';
import { RECRUIT_AREAS, RECRUIT_LIMITS } from '../data.js';

mountLayout({ primaryAction: { href: '#apply', label: '応募する' } });

// 月の報酬シミュレーター：一眼撮影（¥4,000）× 件数。チェックを入れると、半分の予約にオプション（+¥1,500）。
{
  const range = document.getElementById('rc-sim-n');
  const opt = document.getElementById('rc-sim-opt');
  const nv = document.getElementById('rc-sim-nv');
  const out = document.getElementById('rc-sim-total');
  if (range && opt && nv && out) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = 32000;
    let raf = 0;
    const yen = (n) => `¥${Math.round(n).toLocaleString('en-US')}`;
    const render = (animate) => {
      const n = Number(range.value);
      const total = n * 4000 + (opt.checked ? Math.floor(n / 2) * 1500 : 0);
      nv.textContent = String(n);
      range.style.setProperty('--p', `${((n - Number(range.min)) / (Number(range.max) - Number(range.min))) * 100}%`);
      cancelAnimationFrame(raf);
      if (calm || !animate) { shown = total; out.textContent = yen(total); return; }
      const from = shown;
      const start = performance.now();
      const tick = (now) => {
        const k = Math.min(1, (now - start) / 300);
        shown = from + (total - from) * (1 - (1 - k) ** 3);
        out.textContent = yen(shown);
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      out.classList.remove('is-bump'); void out.offsetWidth; out.classList.add('is-bump');
    };
    range.addEventListener('input', () => render(true));
    opt.addEventListener('change', () => render(true));
    render(false);
  }
}

// PC：マウスを載せている間だけ、最初の画面のイラストとメリットのカードを少し傾ける。
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  document.querySelectorAll('.hero .art, .merit').forEach((el) => {
    el.classList.add('rc-tilt');
    const max = el.classList.contains('art') ? 4 : 6;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.classList.add('is-tilting');
      el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * max).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - (e.clientY - r.top) / r.height) * max).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    });
  });
}

// 各セクションの表示に合わせて、イラストとカードを一度だけ動かす。
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('shown');
      observer.unobserve(target);
    });
  }, { rootMargin: '0px 0px -4% 0px' });
  document.querySelectorAll('.row, .scene, .merit, .gear article, .steps li, .timeline li, .sheet, .rule, .label, .day, .story h3').forEach((element) => observer.observe(element));
}

// スマホでは応募ボタンやフォームが見えている間、固定ボタンを隠す。
{
  const bar = document.getElementById('rc-mobile-cta');
  const visible = new Set();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
      });
      bar.hidden = visible.size > 0;
    });
    document.querySelectorAll('main .rc-cta, #apply').forEach((element) => observer.observe(element));
  }
}

const root = document.getElementById('rc-form-root');
const openedAt = Date.now();

const field = (id, label, input, { required = true, hint = '' } = {}) => `
  <div class="pm-field">
    <label for="${id}">${label}${required ? '<span class="pm-req">*</span>' : '<span style="font-weight:400;color:var(--pm-text-3);margin-left:6px">任意</span>'}</label>
    ${input}
    ${hint ? `<div class="rc-hint" id="${id}-hint">${hint}</div>` : ''}
  </div>`;
const fieldAttributes = ({ required = true, describedBy } = {}) => `${required ? ' required' : ''}${describedBy ? ` aria-describedby="${describedBy}"` : ''}`;
const text = (id, { type = 'text', max, placeholder = '', auto = '', ...attributes } = {}) => `<input class="pm-input" id="${id}" type="${type}" maxlength="${max}" placeholder="${escapeHtml(placeholder)}"${auto ? ` autocomplete="${auto}"` : ''}${fieldAttributes(attributes)}>`;
const area = (id, { max, placeholder = '', rows = 3, ...attributes } = {}) => `<textarea class="pm-textarea" id="${id}" rows="${rows}" maxlength="${max}" placeholder="${escapeHtml(placeholder)}"${fieldAttributes(attributes)}></textarea>`;

root.innerHTML = `
  <form class="pm-card rc-form" id="rc-form" novalidate>
    ${field('rc-name', 'お名前', text('rc-name', { max: RECRUIT_LIMITS.name, placeholder: '例）山田 太郎', auto: 'name' }))}
    ${field('rc-email', 'メールアドレス', text('rc-email', { type: 'email', max: RECRUIT_LIMITS.email, placeholder: '例）taro@example.com', auto: 'email', describedBy: 'rc-email-hint' }), { hint: '選考の結果は、こちらにお送りします。' })}
    ${field('rc-phone', '電話番号', text('rc-phone', { type: 'tel', max: RECRUIT_LIMITS.phone, placeholder: '例）090-1234-5678', auto: 'tel' }))}
    <fieldset class="pm-field rc-area-field">
      <legend>活動できるエリア<span class="pm-req">*</span></legend>
      <div class="rc-opts">${RECRUIT_AREAS.map((a) => `<label><input type="checkbox" class="rc-area" value="${a}">${a}</label>`).join('')}</div>
    </fieldset>
    ${field('rc-gear', 'カメラ・レンズ', area('rc-gear', { max: RECRUIT_LIMITS.gear, rows: 2, placeholder: '例）SONY α7 IV／FE 50mm F1.8、FE 24-70mm F4' }))}
    ${field('rc-experience', '人物撮影の経験', area('rc-experience', { max: RECRUIT_LIMITS.experience, placeholder: '例）ポートレート撮影歴3年。友人・知人のプロフィール写真や家族写真を月4〜5件撮影しています。' }))}
    ${field('rc-portfolio', '作例のURL', text('rc-portfolio', { type: 'url', max: RECRUIT_LIMITS.url, placeholder: 'https://', describedBy: 'rc-portfolio-hint' }), { hint: '自然な表情の人物写真を10〜20枚程度。ポートフォリオサイト・Googleドライブ・Instagramなど（Googleドライブは「リンクを知っている全員」が見られる設定に）。' })}
    ${field('rc-instagram', 'Instagram', text('rc-instagram', { max: RECRUIT_LIMITS.instagram, placeholder: '例）@photomatch_form', required: false }), { required: false })}
    ${field('rc-availability', '撮影できる曜日・時間帯・回数の目安', area('rc-availability', { max: RECRUIT_LIMITS.availability, rows: 2, placeholder: '例）土日の10時〜17時、月に4〜6日' }))}
    ${field('rc-message', '応募のきっかけ・自己PR', area('rc-message', { max: RECRUIT_LIMITS.message, rows: 4, required: false }), { required: false })}
    <div class="rc-hp" aria-hidden="true"><label>会社のWebサイト<input type="text" id="rc-website" tabindex="-1" autocomplete="off"></label></div>
    <label class="rc-agree">
      <input type="checkbox" id="rc-agree" required>
      <span>18歳以上で、<a href="terms.html?key=privacy" target="_blank" rel="noopener">プライバシーポリシー</a>に同意します<span class="pm-req">*</span></span>
    </label>
    <div class="pm-error-text" id="rc-error" role="alert" tabindex="-1" hidden></div>
    <button type="submit" class="pm-btn pm-btn-primary pm-btn-block" id="rc-submit">この内容で応募する</button>
  </form>`;

const $ = (id) => document.getElementById(id);
const showError = (message) => {
  const error = $('rc-error');
  error.hidden = !message;
  error.textContent = message;
  if (message) error.focus();
};

$('rc-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    name: $('rc-name').value.trim(),
    email: $('rc-email').value.trim(),
    phone: $('rc-phone').value.trim(),
    areas: [...document.querySelectorAll('.rc-area:checked')].map((x) => x.value),
    gear: $('rc-gear').value.trim(),
    experience: $('rc-experience').value.trim(),
    portfolio: $('rc-portfolio').value.trim(),
    instagram: $('rc-instagram').value.trim(),
    availability: $('rc-availability').value.trim(),
    message: $('rc-message').value.trim(),
    agree: $('rc-agree').checked,
    website: $('rc-website').value,
    elapsed_ms: Date.now() - openedAt,
  };
  const missing = [
    [!payload.name, 'お名前'], [!payload.email, 'メールアドレス'], [!payload.phone, '電話番号'],
    [!payload.areas.length, '活動できるエリア'], [!payload.gear, 'カメラ・レンズ'], [!payload.experience, '人物撮影の経験'],
    [!payload.portfolio, '作例のURL'], [!payload.availability, '撮影できる曜日・時間帯・回数の目安'],
  ].filter(([m]) => m).map(([, l]) => l);
  if (missing.length) { showError(`次の項目を入力してください：${missing.join('、')}`); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) { showError('メールアドレスの形式を確認してください。'); return; }
  if (!/^https?:\/\/\S+$/i.test(payload.portfolio)) { showError('作例のURLは http:// または https:// から入力してください。'); return; }
  if (!payload.agree) { showError('プライバシーポリシーへの同意にチェックしてください。'); return; }

  const btn = $('rc-submit');
  const submitLabel = btn.textContent;
  btn.disabled = true;
  btn.setAttribute('aria-busy', 'true');
  btn.textContent = '送信中…';
  showError('');
  try {
    const res = await fetch('/api/recruit/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || '送信に失敗しました。時間をおいて再度お試しください。');
    trackEvent('recruit_apply', { areas: payload.areas.join(',') });
    root.innerHTML = `<div class="pm-card rc-done">
      <div class="rc-done-ic" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></div>
      <div style="font:700 18px var(--pm-font-body);margin-bottom:10px">ご応募ありがとうございます</div>
      <p class="rc-p" style="margin:0">${escapeHtml(payload.name)} 様のご応募を受け付けました。作例を拝見のうえ、<b>${escapeHtml(payload.email)}</b> 宛てにご連絡します。<br>迷惑メールフォルダに振り分けられることがあるため、info.photomatch@gmail.com からのメールを受け取れるようにしておいてください。</p>
    </div>`;
    root.scrollIntoView({ block: 'start' });
  } catch (err) {
    showError(err.message);
    btn.removeAttribute('aria-busy');
    btn.textContent = submitLabel;
    btn.disabled = false;
  }
});
