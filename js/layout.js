import { initAnalytics, trackEvent } from './analytics.js';
import { getSession, signOut } from './auth.js';
import { getLang, setLang, applyI18n, t } from './i18n.js';
import { GOOGLE_BUSINESS_URL } from './data.js';
import { observeReveal, initInteractions } from './motion.js';

const NAV_LINKS = [
  { key: 'nav.search', href: 'search.html' },
  { key: 'nav.meeting', href: 'meeting-points.html' },
  { key: 'nav.column', href: 'column.html' },
  { key: 'nav.faq', href: 'index.html#faq-section' },
];

function headerHtml(loginKey, loginHref, ctaKey = 'nav.cta', primaryAction) {
  // Built after getSession() resolves (see mountLayout below), so the
  // current language is already known — interpolate the real text directly
  // rather than leaving elements empty for a later applyI18n() pass.
  const nav = NAV_LINKS.map((l) => `<a class="pm-nav-link" href="${l.href}" data-i18n="${l.key}">${t(l.key)}</a>`).join('');
  const loginLink = `<a class="pm-nav-link" href="${loginHref}" data-i18n="${loginKey}">${t(loginKey)}</a>`;
  const primaryLink = primaryAction
    ? `<a class="pm-btn pm-btn-primary" href="${primaryAction.href}">${primaryAction.label}</a>`
    : `<a class="pm-btn pm-btn-primary" href="search.html" data-i18n="${ctaKey}">${t(ctaKey)}</a>`;
  return `
  <div class="pm-header-inner">
    <a class="pm-logo" href="index.html">
      <img class="pm-logo-icon" src="assets/photomatch-icon-transparent.png" alt="">
      <img class="pm-logo-type" src="assets/photomatch-wordmark.png" alt="Photo match" width="176" height="22">
    </a>
    <div class="pm-nav-desktop pm-desktop-only">
      <nav>${nav}</nav>
      <div class="pm-nav-actions">
        <button type="button" class="pm-lang-toggle" id="pm-lang-toggle-desktop" data-i18n="lang.toggle.label">${t('lang.toggle.label')}</button>
        ${loginLink}
        ${primaryLink}
      </div>
    </div>
    <div class="pm-mobile-actions pm-mobile-only">
      ${primaryAction ? primaryLink : ''}
      <button type="button" class="pm-lang-toggle" id="pm-lang-toggle-mobile" data-i18n="lang.toggle.label">${t('lang.toggle.label')}</button>
      <button class="pm-menu-btn" id="pm-menu-toggle" aria-controls="pm-mobile-panel" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
  <div class="pm-mobile-panel pm-mobile-only" id="pm-mobile-panel" hidden>
    ${nav}
    ${loginLink}
    ${primaryAction ? '' : `<a class="pm-btn pm-btn-primary" style="margin-top:10px;justify-content:center" href="search.html" data-i18n="${ctaKey}">${t(ctaKey)}</a>`}
  </div>`;
}

function footerHtml() {
  return `
  <div class="pm-footer-inner">
    <div>
      <img src="assets/photomatch-logo-full-transparent.png" alt="PhotoMatch" style="height:120px;width:auto;object-fit:contain;margin-bottom:10px">
      <div style="font:13px/1.9 var(--pm-font-body);color:var(--pm-text-3)"><span data-i18n="footer.tagline">東海発、マッチングアプリ写真専門サービス</span><br>© 2026 PhotoMatch</div>
    </div>
    <div class="pm-footer-links">
      <div class="pm-h" data-i18n="footer.serviceInfo">サービス情報</div>
      <a href="terms.html?key=company" data-i18n="footer.company">運営会社</a>
      <a href="column.html" data-i18n="footer.column">コラム</a>
      <a href="recruit.html" data-i18n="footer.recruit">カメラマン募集</a>
      <a href="coordinator-recruit.html" data-i18n="footer.coordinatorRecruit">コーディネーター募集</a>
      <a href="terms.html?key=tokushoho" data-i18n="footer.tokushoho">特定商取引法に基づく表記</a>
      <a href="terms.html?key=privacy" data-i18n="footer.privacy">プライバシーポリシー</a>
      <a href="terms.html?key=terms" data-i18n="footer.terms">利用規約</a>
    </div>
    <div class="pm-footer-links">
      <div class="pm-h" data-i18n="footer.areas">対応エリア</div>
      <a href="nagoya.html" data-i18n="footer.areaNagoya">名古屋で撮影</a>
      <a href="gifu.html" data-i18n="footer.areaGifu">岐阜で撮影</a>
      <a href="meeting-points.html" data-i18n="footer.meeting">集合場所</a>
    </div>
    <div class="pm-footer-links">
      <div class="pm-h" data-i18n="footer.contact">お問い合わせ</div>
      <a class="pm-footer-ig" href="https://www.instagram.com/photomatch_form/" target="_blank" rel="noopener noreferrer" aria-label="${t('footer.instagramAria')}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/></svg>
        @photomatch_form
      </a>
      <div class="pm-footer-note" data-i18n="footer.contactNote">InstagramのDMで受け付けています</div>
      <a class="pm-footer-ig" href="${GOOGLE_BUSINESS_URL}" target="_blank" rel="noopener noreferrer" aria-label="${t('footer.googleAria')}" style="margin-top:10px">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
        <span data-i18n="footer.google" style="color:inherit;font:inherit">Googleマップ・口コミ</span>
      </a>
    </div>
  </div>`;
}

// ctaKey: the header's booking button label (the top page uses 「空き枠を見てみる」).
export async function mountLayout({ ctaKey, primaryAction } = {}) {
  initAnalytics();
  // アクセス解析：空き枠（search.html）へのボタンが押された場所（ヘッダー・ファーストビュー・画面下の固定ボタンなど）。
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href*="search.html"]');
    if (!a) return;
    const sec = a.closest('#pm-header, #pm-mobile-cta, #pm-footer, section, [id]');
    const where = sec ? (sec.id || (sec.className || '').toString().split(' ')[0] || sec.tagName.toLowerCase()) : 'page';
    trackEvent('cta_click', { cta_location: where, cta_text: (a.textContent || '').trim().slice(0, 40) });
  }, { capture: true });
  const headerEl = document.getElementById('pm-header');
  const footerEl = document.getElementById('pm-footer');

  let loginKey = 'nav.login';
  let loginHref = 'login.html';
  try {
    const session = await getSession();
    if (session) { loginKey = 'nav.mypage'; loginHref = 'mypage.html'; }
  } catch (e) { /* supabase not configured yet */ }

  if (headerEl) {
    headerEl.innerHTML = headerHtml(loginKey, loginHref, ctaKey, primaryAction);
    const toggle = document.getElementById('pm-menu-toggle');
    const panel = document.getElementById('pm-mobile-panel');
    if (toggle && panel) {
      toggle.setAttribute('aria-label', t('nav.menu'));
      const setMenuOpen = (open) => {
        panel.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
      };
      toggle.addEventListener('click', () => {
        setMenuOpen(panel.hidden);
      });
      headerEl.querySelector('.pm-mobile-actions .pm-btn')?.addEventListener('click', () => setMenuOpen(false));
    }
    // Switching reloads the page so every page's own script re-renders its
    // (js/data.js- and DB-sourced) content in the new language too — a live
    // in-place re-render would need every page to duplicate that logic.
    ['pm-lang-toggle-desktop', 'pm-lang-toggle-mobile'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => {
        setLang(getLang() === 'en' ? 'ja' : 'en');
        location.reload();
      });
    });
  }
  if (footerEl) footerEl.innerHTML = footerHtml();
  applyI18n();
  // 公開ページの見出し・カードを、スクロールで表示するアニメーションの対象にする（js/motion.js）。
  observeReveal();
  initInteractions();
}

export { signOut };
