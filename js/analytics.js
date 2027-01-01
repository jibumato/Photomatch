// アクセス解析（Google アナリティクス 4）。
//
// GA_MEASUREMENT_ID に GA4 の「測定 ID」（G-XXXXXXXXXX）を入れると有効になる。空の間は何も読み込まない。
// layout.js の mountLayout() から全ページで呼ばれる。
//
// 送らないもの：
//   ・運営画面・カメラマンの管理画面・報酬明細など、会員の内部ページ（EXCLUDED_PAGES）
//   ・パスワード再設定・メール確認のページ（URL にトークンが付くため）
//   ・ローカル確認（localhost など）
//   ・運営・カメラマン・スタッフの端末（下の INTERNAL_PAGES を開いたことのある端末、または ?pm_internal=1 を開いた端末）
// お名前・メール・電話番号などの個人情報は、イベントにも入れない。
// プライバシーポリシー（js/data.js の LEGAL_PAGES.privacy の「6. アクセス解析ツールについて」）に、利用を明記している。

export const GA_MEASUREMENT_ID = 'G-JMP7045LFD';
export const GOOGLE_ADS_ID = 'AW-18669056969';
export const GOOGLE_ADS_PURCHASE = 'AW-18669056969/ite3CO7c49kdEMnnjMZF';

const EXCLUDED_PAGES = [
  'ops', 'ops-login', 'ops-sales', 'admin', 'pro-login', 'payslip', 'staff', 'coordinator',
  'reset-password', 'email-confirmed',
];

// 運営・カメラマン・スタッフ（内部の人）の端末は、公開ページを見ても数えない。
// 内部向けのページ（運営画面・カメラマンの管理画面・スタッフ画面など）を一度でも開いた端末（ブラウザ）に
// 目印（localStorage の pm_internal）を付け、以後はその端末からは何も送らない。
// 内部向けのページを開かない端末は、URL に ?pm_internal=1 を付けて一度開くと目印が付く（?pm_internal=0 で外れる）。
const INTERNAL_PAGES = ['ops', 'ops-login', 'ops-sales', 'admin', 'pro-login', 'payslip', 'staff', 'coordinator'];
const INTERNAL_KEY = 'pm_internal';

function isInternalDevice() {
  try {
    const q = new URLSearchParams(location.search).get(INTERNAL_KEY);
    if (q === '1' || INTERNAL_PAGES.includes(currentPage())) localStorage.setItem(INTERNAL_KEY, '1');
    else if (q === '0') localStorage.removeItem(INTERNAL_KEY);
    return localStorage.getItem(INTERNAL_KEY) === '1';
  } catch (e) {
    return false; // storage unavailable (private mode etc.): can't remember the device, so count it
  }
}

function currentPage() {
  const last = location.pathname.split('/').pop() || 'index';
  return last.replace(/\.html$/, '');
}

function enabled() {
  if (!/^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID)) return false;
  if (['localhost', '127.0.0.1', ''].includes(location.hostname)) return false;
  if (isInternalDevice()) return false;
  return !EXCLUDED_PAGES.includes(currentPage());
}

let started = false;

export function initAnalytics() {
  if (started || !enabled()) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); }; // eslint-disable-line prefer-rest-params
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);
  window.gtag('config', GOOGLE_ADS_ID, {
    send_page_view: false,
    allow_ad_personalization_signals: false,
  });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(s);
}

// イベントを送る（無効のときは何もしない）。params に個人情報を入れないこと。
export function trackEvent(name, params = {}) {
  if (!enabled()) return;
  initAnalytics();
  window.gtag('event', name, { ...params, send_to: GA_MEASUREMENT_ID });
  // 決済確認済みの購入イベントから、広告の効果測定に必要な項目だけを送る。
  if (name === 'purchase' && params.transaction_id &&
      Number.isFinite(params.value) && params.value > 0 && params.currency === 'JPY') {
    window.gtag('event', 'conversion', {
      send_to: GOOGLE_ADS_PURCHASE,
      transaction_id: params.transaction_id,
      value: params.value,
      currency: params.currency,
    });
  }
}

// 1回だけ送るイベント（予約完了ページの再読み込みで二重に数えないため）。
export function trackEventOnce(key, name, params = {}) {
  try {
    if (sessionStorage.getItem(`pm_ga_${key}`)) return;
    sessionStorage.setItem(`pm_ga_${key}`, '1');
  } catch (e) { /* storage unavailable: send anyway (GA4 also dedupes purchases by transaction_id) */ }
  trackEvent(name, params);
}

// 料金プランがどれだけ見られ、どのプランが押されたかを数える（トップと、名古屋・岐阜のページ）。
// view_pricing：料金カードが見えたとき（1回だけ）。select_plan：プランを押したとき。
export function trackPricing() {
  const section = document.getElementById('pricing-section');
  const cards = section && section.querySelector('.pm-plans-main');
  if (!cards) return;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      trackEventOnce('view_pricing', 'view_pricing');
    }, { threshold: 0.3 });
    io.observe(cards);
  }
  section.addEventListener('click', (e) => {
    const plan = e.target.closest('[data-plan]');
    if (plan) trackEvent('select_plan', { plan_name: plan.dataset.plan });
  });
}
