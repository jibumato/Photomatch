// トップページ（index.html）の各セクションの HTML。画面（js/pages/top.js）と、
// 静的な HTML への書き出し（scripts/prerender.mjs）で同じものを使う。書き出しておくと、
// JavaScript を実行しない AI 検索・検索エンジンのクローラーにも内容が読める。
// ここには DOM に触る処理を書かない（Node でも動くように）。
import {
  STATS, TARGET_PAINS, TARGET_PAINS_EN, TARGET_PAIN_FIXES, TARGET_PAIN_FIXES_EN, SUPPORTED_APPS, SUPPORTED_APPS_EN,
  TESTIMONIALS, PRICING_PLANS, PRICE_COMPARE, SAFETY_POINTS, FAQS, HOW_IT_WORKS,
  SEASONS, SEASONAL_LOCATIONS, SLOT_TIMES, EVENING_START_TIME,
  minPlanPrice, DISCOUNT_CAMPAIGN, upcomingSeasonChange,
} from './data.js';
import { getLang, L, t, tf, discountLabelText } from './i18n.js';
import { escapeHtml } from './util.js';

export const statsHtml = () => STATS.map((s) => `
  <span class="pm-stats-pill">${L(s, 'label')}<b data-count>${s.value}</b></span>`).join('');

export const heroProofHtml = () => `<svg class="pm-hero2-proof-star" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`
  + STATS.map((s) => `<span class="pm-hero2-proof-stat">${L(s, 'label')} <b data-count data-count-delay="900">${s.value}</b></span>`).join('<span class="pm-hero2-proof-sep">／</span>')
  + `<a class="pm-hero2-proof-note" href="#results-section">${getLang() === 'en' ? '※ track record of our photographers (see below)' : '※カメラマンの実績の合計です（詳細は下記）'}</a>`;

// ファーストビューのビフォーアフター（heroRank の小さい順）。
export const heroPairs = () => TESTIMONIALS.filter((x) => x.before && x.after).sort((a, b) => (a.heroRank ?? 99) - (b.heroRank ?? 99));
export const heroSlidesHtml = (pairs = heroPairs()) => pairs.map((item, i) => `
      <figure class="pm-hero2-ba-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${pairs.length}">
        <div class="pm-ba-left">
          ${L(item, 'place') ? `<span class="pm-ba-place"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s7-7.4 7-12a7 7 0 1 0-14 0c0 4.6 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg><span>${escapeHtml(L(item, 'place'))}${getLang() === 'en' ? '' : '<span class="pm-ba-place-suffix">で撮影</span>'}</span></span>` : ''}
          <div class="pm-ba-before">
            <span class="pm-ba-label">BEFORE</span>
            <img src="${item.before.src}" alt="${escapeHtml(L(item.before, 'alt'))}" width="720" height="960" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>
          </div>
        </div>
        <div class="pm-ba-after">
          <img src="${item.after.src}" alt="${escapeHtml(L(item.after, 'alt'))}" width="720" height="960" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>
          <span class="pm-ba-tag">AFTER</span>
          <span class="pm-ba-arrow" aria-hidden="true">→</span>
          ${L(item, 'badge') ? `<span class="pm-like-badge">${escapeHtml(L(item, 'badge'))}</span>` : ''}
        </div>
      </figure>`).join('');

export function painsHtml() {
  const painsList = getLang() === 'en' ? TARGET_PAINS_EN : TARGET_PAINS;
  const fixesList = getLang() === 'en' ? TARGET_PAIN_FIXES_EN : TARGET_PAIN_FIXES;
  return painsList.map((p, i) => `
  <div class="pm-foryou-card">
    <div class="pm-foryou-pain"><span class="pm-foryou-q" aria-hidden="true">?</span><span>${escapeHtml(p)}</span></div>
    ${fixesList[i] ? `<div class="pm-foryou-fix"><span class="pm-foryou-check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 12 10 17 19 7"/></svg></span><span>${escapeHtml(fixesList[i])}</span></div>` : ''}
  </div>`).join('');
}

export const appsHtml = () => SUPPORTED_APPS.map((a) => `
  <span style="padding:9px 18px;border-radius:100px;background:oklch(0.97 0.012 215);border:1px solid var(--pm-border);font:700 14px var(--pm-font-num);color:oklch(0.38 0.03 235)">${getLang() === 'en' ? (SUPPORTED_APPS_EN[a] || a) : a}</span>`).join('');

export const flowHtml = () => HOW_IT_WORKS.map((s) => `
  <li><span class="pm-flow-num">${s.step}</span><span class="pm-flow-label">${L(s, 'flow')}<small>${L(s, 'flowSub')}</small></span></li>`).join('');

export const stepsHtml = () => HOW_IT_WORKS.map((s) => `
  <div class="pm-card pm-step-card" style="padding:26px 24px;position:relative">
    ${s.img ? `<div class="pm-step-media"><img src="${s.img}" alt="" style="width:100%;aspect-ratio:900/484;object-fit:cover;display:block"></div>` : ''}
    <div class="pm-step-num" style="display:inline-flex;align-items:center;justify-content:center;min-width:38px;height:38px;border-radius:50%;background:var(--pm-brand-grad);color:#fff;font:800 15px var(--pm-font-num);margin-bottom:14px">${s.step}</div>
    <div style="font:700 16px var(--pm-font-body);margin-bottom:8px">${L(s, 'title')}</div>
    <div style="font:14px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin-bottom:14px">${L(s, 'desc')}</div>
    <div class="pm-step-tip" style="font:12px/1.7 var(--pm-font-body);color:oklch(0.42 0.1 215);background:var(--pm-bg-mint);border-radius:10px;padding:10px 12px">${L(s, 'note')}</div>
  </div>`).join('');

// ファーストビューの料金：スマホ撮影と一眼撮影の、それぞれいちばん安い料金（一眼はほかのプランもあるので「〜」）。
export const heroPriceHtml = () => {
  const yen = (pl) => Number(String(pl.price).replace(/\D/g, ''));
  const box = (isPhone, icon, label) => {
    const prices = PRICING_PLANS.filter((pl) => (planShootKind(pl) === 'phone') === isPhone).map(yen);
    if (!prices.length) return '';
    const from = new Set(prices).size > 1;
    return `<span class="pm-hero2-price-item"><span class="pm-hero2-price-kind">${icon.replace('width="18" height="18"', 'width="14" height="14"')}${t(label)}</span><b>${from ? tf('top.hero.perPhoto', { price: Math.min(...prices).toLocaleString() }) : `¥${prices[0].toLocaleString()}`}</b></span>`;
  };
  return `
    <a class="pm-hero2-price-row" href="#pricing-section">${box(true, PLAN_ICON.phone, 'top.hero.price.phone')}${box(false, PLAN_ICON.camera, 'top.hero.price.camera')}</a>
    <div class="pm-hero2-price-note">${t('top.hero.price.note')}</div>
    <a class="pm-hero2-price-guard" href="#guarantee"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg><span><b>${t('top.hero.chip4.v')}</b><span>${t('top.hero.chip4.l')}</span></span><i aria-hidden="true">›</i></a>`;
};

export const stickyPriceHtml = () => `
    ${DISCOUNT_CAMPAIGN ? `<span class="pm-sticky-cta-total-label" style="color:var(--pm-warn-text);font-weight:700">${t('top.sticky.off')}</span>` : ''}
    <span class="pm-sticky-cta-total-value">¥${minPlanPrice().toLocaleString()}<small style="font:700 11px var(--pm-font-body)">〜</small></span>
    <span class="pm-sticky-cta-total-label">${t('top.sticky.sub')}</span>`;

// 割引キャンペーン（DISCOUNT_CAMPAIGN があるときだけ）。{ hero, pricing } または null。
export function campaignHtml() {
  if (!DISCOUNT_CAMPAIGN) return null;
  const c = DISCOUNT_CAMPAIGN;
  const title = escapeHtml(L(c, 'title')).replace(/([\d,]+)/, '<b>$1</b>');
  return {
    pricing: `<div class="pm-campaign">
    ${L(c, 'label') ? `<span class="pm-campaign-label">${escapeHtml(L(c, 'label'))}</span>` : ''}
    <div class="pm-campaign-title">${title}</div>
    <div class="pm-campaign-reason">${escapeHtml(L(c, 'reason'))}</div>
    ${L(c, 'until') ? `<div class="pm-campaign-until">${escapeHtml(L(c, 'until'))}</div>` : ''}
  </div>`,
    hero: `<div class="pm-campaign is-compact">
    ${L(c, 'label') ? `<span class="pm-campaign-label">${escapeHtml(L(c, 'label'))}</span>` : ''}
    <div class="pm-campaign-title">${title}</div>
  </div>`,
  };
}

// 料金プランのカード。上の色帯（撮影の種類とプラン名）、料金、撮影時間・撮り方・納品枚数の3つの枠、
// おすすめ、予約ボタン。色はプランごと（PLAN_THEME）。一眼で撮るプランは、撮り方の枠をオーロラ色の枠＋「PRO」に（.is-pro）。
const PLAN_ICON = {
  clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18h2"/></svg>',
  camera: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  photos: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/><path d="M3 15l4-4 4 4 3-3 3 3"/></svg>',
};
const PLAN_THEME = {
  'スマホプラン': ['oklch(0.78 0.12 185)', 'oklch(0.6 0.13 200)'],
  'スタンダード': ['oklch(0.72 0.13 210)', 'oklch(0.55 0.15 235)'],
  'スタンダードプラス': ['oklch(0.66 0.13 250)', 'oklch(0.48 0.14 268)'],
  '結婚相談所': ['oklch(0.68 0.08 60)', 'oklch(0.52 0.1 45)'],
};
// 撮り方：スマホだけ／一眼＋スマホ用／一眼（説明文から判定）。
function planShootKind(pl) {
  const desc = String(pl.desc || '');
  if (/スマホ\d+枚/.test(desc)) return 'phone';
  if (/スマホ用/.test(desc)) return 'plus';
  return 'camera';
}
const planMinutes = (pl) => (String(pl.desc || '').match(/(\d+)分/) || [])[1] || '45';
const planExtra = (pl) => (String(pl.desc || '').match(/スマホ用(\d+)枚/) || [])[1];

// hrefFor：カードの行き先（エリアページは area つき）。nameTag：プラン名の要素（エリアページは見出しの h3）。
export const pricingHtml = ({ hrefFor = (pl) => `search.html?plan=${encodeURIComponent(pl.name)}`, nameTag = 'div' } = {}) => PRICING_PLANS.map((pl) => {
  const kind = planShootKind(pl);
  const [c1, c2] = PLAN_THEME[pl.name] || PLAN_THEME['スタンダード'];
  const extra = planExtra(pl);
  const specs = [
    [PLAN_ICON.clock, tf('top.pricing.min', { n: planMinutes(pl) }), t('top.pricing.specShoot')],
    [kind === 'phone' ? PLAN_ICON.phone : PLAN_ICON.camera, t(kind === 'phone' ? 'top.pricing.byPhone' : 'top.pricing.byCamera'), t('top.pricing.specShoot')],
    // 納品：「一眼20枚」「スマホ20枚」のように撮り方つきで（スタンダードプラスは「＋スマホ用5枚」を添える）。
    [PLAN_ICON.photos, tf(kind === 'phone' ? 'top.pricing.photosPhone' : 'top.pricing.photosCamera', { n: pl.photos }), extra ? tf('top.pricing.deliveredPlus', { n: extra }) : t('top.pricing.specDelivered')],
  ];
  const kindLabel = t({ phone: 'top.pricing.kindPhone', plus: 'top.pricing.kindPlus', camera: 'top.pricing.kindCamera' }[kind]);
  return `
  <a href="${hrefFor(pl)}" data-plan="${escapeHtml(pl.name)}" class="pm-card pm-plan-card pm-plan-card2${pl.featured ? ' is-featured' : ''}" style="--plan-c1:${c1};--plan-c2:${c2}">
    ${pl.featured ? `<span class="pm-plan-ribbon">★ ${t('top.pricing.featured')}</span>` : ''}
    <div class="pm-plan-head"><div class="pm-plan-kind">${(kind === 'phone' ? PLAN_ICON.phone : PLAN_ICON.camera).replace('width="18" height="18"', 'width="13" height="13"')}${kindLabel}</div><${nameTag} class="pm-plan-name">${L(pl, 'name')}</${nameTag}></div>
    <div class="pm-plan-body">
      ${pl.originalPrice ? `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        <span style="font:600 14px var(--pm-font-num);color:var(--pm-text-muted);text-decoration:line-through">¥${pl.originalPrice}</span>
        <span style="font:700 11px var(--pm-font-body);color:#fff;background:var(--pm-warn);padding:2px 8px;border-radius:100px">${discountLabelText(pl.discountLabel)}</span>
      </div>` : ''}
      <div class="pm-plan-price"><b class="pm-plan-amount"><span class="pm-plan-yen">¥</span><span data-count data-count-duration="1100">${pl.price}</span></b><small>${t('profile.taxIncluded')}</small></div>
      <div class="pm-plan-specs">${specs.map(([ic, v, sub], k) => `<div class="pm-plan-spec${k === 1 && kind !== 'phone' ? ' is-pro' : ''}${k === 2 && extra ? ' has-extra' : ''}">${ic}<span>${v}</span><em>${sub}</em></div>`).join('')}</div>
      ${pl.recommend ? `<div class="pm-plan-rec-title">${t('top.pricing.recommend')}</div><ul class="pm-plan-rec2">${L(pl, 'recommend').map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>` : ''}
      <div class="pm-plan-cta">${t('profile.bookThisPlan')} <span class="pm-plan-cta-arrow" aria-hidden="true">→</span></div>
    </div>
  </a>`;
}).join('');

// 料金カードの下の比較グラフ：同じ45分のスタンダードプランどうしで比べる（PRICE_COMPARE）。
// 横棒は ¥30,000 を 100% とした長さ。スタジオは ¥20,000 まで濃い色、〜¥30,000 は斜線。
export const priceChartHtml = () => {
  const ours = PRICING_PLANS.find((p) => p.name === PRICE_COMPARE.ours.plan);
  const yen = (price) => Number(price.replace(/,/g, ''));
  const width = (price) => `${(yen(price) / 300).toFixed(1)}%`;
  // --i：上から順に出す番号。--same：フォトマッチの料金と同じところまでの割合（その先が差額）。
  const row = (name, spec, price, i) => {
    const mine = price === ours.price && name === 'PhotoMatch';
    return `
        <div class="pm-price-row${mine ? ' is-ours' : ''}" style="--i:${i}">
          <div class="pm-price-label">${name}<span>${spec}</span></div>
          <div class="pm-price-track" style="--w:${width(price)};--same:${((yen(ours.price) / yen(price)) * 100).toFixed(1)}%"><span class="pm-price-bar"></span></div>
          <div class="pm-price-val">${mine ? '' : `<small class="pm-price-diff">+¥${(yen(price) - yen(ours.price)).toLocaleString('en-US')}</small>`}<span data-count data-count-delay="${i * 220 + 150}">¥${price}</span></div>
        </div>`;
  };
  const [open, close] = PRICE_COMPARE.ours.hours;
  const at = PRICE_COMPARE.pickHour;
  const pct = (h) => `${(((h - open) / (close - open)) * 100).toFixed(2)}%`;
  // 撮影できる時間帯。目盛りはフォトマッチの受付時間（6〜22時）を端から端までとする。つまみの動きは js/hoursCompare.js。
  const hoursRow = (name, hours, cls = '') => {
    const out = hours && !(at >= hours[0] && at < hours[1]);
    return `
          <div class="pm-vshours-row${cls}${out ? ' is-out' : ''}"${hours ? ` data-from="${hours[0]}" data-to="${hours[1]}"` : ''}>
            <div class="pm-vshours-name">${name}<span>${hours ? tf('top.pricing.chart.hours', { from: hours[0], to: hours[1] }) : ''}</span></div>
            <div class="pm-vshours-state">${hours ? t(out ? 'top.pricing.chart.hoursOut' : 'top.pricing.chart.hoursIn') : t('top.pricing.chart.hoursAsk')}</div>
            <div class="pm-vshours-track${hours ? '' : ' is-ask'}">${hours ? `<span class="pm-vshours-bar" style="left:${pct(hours[0])};width:${(((hours[1] - hours[0]) / (close - open)) * 100).toFixed(2)}%"></span>` : ''}</div>
          </div>`;
  };
  const n = PRICE_COMPARE.services.length;
  return `
        <div class="pm-price-chart-title">${t('top.pricing.chart.title')}</div>
        <div class="pm-price-row" style="--i:0">
          <div class="pm-price-label">${t('top.pricing.chart.studio')}<span>${t('top.pricing.chart.studioSpec')}</span></div>
          <div class="pm-price-track" style="--w:100%;--solid:66.7%"><span class="pm-price-bar is-studio"></span></div>
          <div class="pm-price-val">${t('top.pricing.studioPrice')}</div>
        </div>${PRICE_COMPARE.services.map((s, i) => row(L(s, 'name'), L(s, 'spec'), s.price, i + 1)).join('')}${row('PhotoMatch', tf('top.pricing.chart.oursSpec', { n: ours.photos }), ours.price, n + 1)}
        <div class="pm-vshours" data-sky="${at < 9 ? 'dawn' : at < 17 ? 'day' : 'night'}" data-open="${open}" data-close="${close}" data-time="${t('top.pricing.chart.hoursAt')}" data-in="${t('top.pricing.chart.hoursIn')}" data-out="${t('top.pricing.chart.hoursOut')}" style="--at:${pct(at)}">
          <div class="pm-price-chart-title">${t('top.pricing.chart.hoursTitle')}</div>
          <p class="pm-vshours-hint">${t('top.pricing.chart.hoursHint')}</p>
          <div class="pm-vshours-pick">
            <div class="pm-vshours-bubble" aria-hidden="true"><svg class="is-sun" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19"/></svg><svg class="is-moon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg><span class="pm-vshours-time">${tf('top.pricing.chart.hoursAt', { h: at })}</span></div>
            <input type="range" min="${open}" max="${close - 1}" step="1" value="${at}" aria-label="${t('top.pricing.chart.hoursPick')}" aria-valuetext="${tf('top.pricing.chart.hoursAt', { h: at })}" style="--span:${((close - 1 - open) / (close - open)) * 100}%">
          </div>
          <div class="pm-vshours-rows">${PRICE_COMPARE.services.map((s) => hoursRow(L(s, 'name'), s.hours)).join('')}${hoursRow('PhotoMatch', PRICE_COMPARE.ours.hours, ' is-ours')}
          </div>
        </div>
        <p class="pm-price-note">${tf('top.pricing.chart.note', { date: L(PRICE_COMPARE, 'checked') })} <a href="column-${PRICE_COMPARE.columnId}.html">${t('top.pricing.chart.more')}</a></p>`;
};

// 料金カードの下の「全プラン共通」。guaranteeHref：マッチ数保証の説明へのリンク先。
export const planCommonHtml = ({ guaranteeHref = '#guarantee' } = {}) => `
      <div class="pm-plan-common">
        <div class="pm-plan-common-title" data-i18n="top.pricing.common.title">${t('top.pricing.common.title')}</div>
        <ul>
          <li><span aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></span><span data-i18n="top.pricing.common.vetted">${t('top.pricing.common.vetted')}</span></li>
          <li><span aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg></span><a href="${guaranteeHref}" data-i18n="top.pricing.common.guarantee">${t('top.pricing.common.guarantee')}</a></li>
          <li><span aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/><path d="M3 15l4-4 4 4 3-3 3 3"/></svg></span><span data-i18n="top.pricing.common.delivery">${t('top.pricing.common.delivery')}</span></li>
          <li><span aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></span><span data-i18n="top.pricing.common.spots">${t('top.pricing.common.spots')}</span></li>
        </ul>
      </div>`;

export const safetyHtml = () => SAFETY_POINTS.map((s) => `
  <li>
    <span class="pm-safety-check" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 12 10 17 19 7"/></svg></span>
    <div><div class="pm-safety-title">${L(s, 'title')}</div><div class="pm-safety-desc">${L(s, 'desc')}</div></div>
  </li>`).join('');

// ---- 季節のおすすめロケーション ----
const hm = (s) => s.replace(/^0/, '');
// 開始時刻で撮影場所が変わることを示す時間帯バー（昼＝季節のスポット／17時以降＝固定エリア）。
// nowSeason が null（書き出し用）のときは「今の季節」の行を出さない。
// 季節の最後の月だけ出す、文章の一行。kind: 'spots'（撮影スポット）か 'meeting'（集合場所）。
// names：次の季節の場所の名前の配列。季節の最後の月でなければ ''。
export function seasonNoteHtml(kind, names, todayIso) {
  const next = upcomingSeasonChange(todayIso);
  if (!next || !names.length) return '';
  const text = tf(kind === 'meeting' ? 'seasonNote.meeting' : 'seasonNote.spots', { month: next.month, season: L(next.season, 'label'), names: names.join(getLang() === 'en' ? ', ' : '・') });
  return `<p class="pm-season-note">${escapeHtml(text)}</p>`;
}
// エリアの、次の季節のスポット名（季節の最後の月だけ）。
export function nextSeasonSpotNames(area, todayIso) {
  const next = upcomingSeasonChange(todayIso);
  const spot = next && area.spots.find((s) => s.season === next.season.key);
  return spot ? [L(spot, 'name')] : [];
}

export function locTimeHtml(area, nowSeason) {
  const firstStart = SLOT_TIMES[0];
  const lastDayStart = SLOT_TIMES[SLOT_TIMES.indexOf(EVENING_START_TIME) - 1];
  const dayEnd = '22:00';
  const toMin = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  const nightShare = (toMin(dayEnd) - toMin(EVENING_START_TIME)) / (toMin(dayEnd) - toMin(firstStart));
  const nowSpot = nowSeason ? area.spots.find((s) => s.season === nowSeason) : null;
  const ev = area.evening;
  return `
    <div class="pm-loc-time-label">${t('top.locations.time.label')}</div>
    <div class="pm-loc-time-bar" aria-hidden="true" style="--night:${(nightShare * 100).toFixed(2)}%">
      <span class="is-day"></span><span class="is-night"></span>
    </div>
    <div class="pm-loc-time-axis" aria-hidden="true" style="--night:${(nightShare * 100).toFixed(2)}%">
      <span>${hm(firstStart)}</span><span class="is-split">${hm(EVENING_START_TIME)}</span><span>${hm(dayEnd)}</span>
    </div>
    <div class="pm-loc-time-cards">
      <div class="pm-loc-time-card is-day">
        <span class="pm-loc-time-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg></span>
        <div>
          <div class="pm-loc-time-title">${tf('top.locations.time.dayTitle', { from: hm(firstStart), to: hm(lastDayStart) })}</div>
          <div class="pm-loc-time-text">${t('top.locations.time.dayText')}</div>
          ${nowSpot ? `<div class="pm-loc-time-sub">${tf('top.locations.time.dayNow', { spot: escapeHtml(L(nowSpot, 'name')) })}</div>` : ''}
        </div>
      </div>
      <div class="pm-loc-time-card is-night">
        <span class="pm-loc-time-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg></span>
        <div>
          <div class="pm-loc-time-title">${tf('top.locations.time.nightTitle', { from: hm(EVENING_START_TIME) })}</div>
          <div class="pm-loc-time-text">${tf('top.locations.time.nightText', { place: escapeHtml(L(ev, 'place')) })}</div>
          <div class="pm-loc-time-sub">${tf('top.locations.time.nightMeet', { meet: escapeHtml(L(ev, 'meet')) })}</div>
        </div>
      </div>
    </div>`;
}

export function locSpotHtml(spot, nowSeason) {
  const season = SEASONS.find((s) => s.key === spot.season);
  const now = !!nowSeason && spot.season === nowSeason;
  const name = L(spot, 'name');
  return `
    <div class="pm-card pm-loc-card${now ? ' is-now' : ''}" data-season="${spot.season}">
      ${spot.img ? `<img class="pm-loc-photo" src="${escapeHtml(spot.img)}" alt="${escapeHtml(L(spot, 'imgAlt'))}" width="1200" height="800" loading="lazy">` : ''}
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        <span class="pm-loc-season"><span aria-hidden="true">${season.icon}</span>${L(season, 'label')}　${L(season, 'range')}</span>
        ${now ? `<span class="pm-loc-now">${t('top.locations.now')}</span>` : ''}
      </div>
      <div style="font:700 16px/1.5 var(--pm-font-body);margin-bottom:4px">${escapeHtml(name)}</div>
      ${spot.note ? `<div style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-bottom:8px">※${escapeHtml(L(spot, 'note'))}</div>` : ''}
      <div style="font:700 14px/1.7 var(--pm-font-body);color:oklch(0.35 0.03 235);margin:6px 0 6px">${escapeHtml(L(spot, 'catch'))}</div>
      <div style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin-bottom:12px">${escapeHtml(L(spot, 'desc'))}</div>
      ${spot.access ? `<div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.42 0.1 215);background:var(--pm-bg-mint);border-radius:10px;padding:8px 10px;margin-bottom:12px">${escapeHtml(L(spot, 'access'))}</div>` : ''}
      <a href="${escapeHtml(spot.mapUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(tf('top.locations.mapAria', { name }))}" style="margin-top:auto;font:700 13px var(--pm-font-body);color:oklch(0.45 0.14 210);text-decoration:underline">${t('top.locations.map')} ↗</a>
    </div>`;
}

export const locTabsHtml = () => SEASONAL_LOCATIONS.map((a) => `
    <button type="button" role="tab" class="pm-loc-tab" id="pm-loc-tab-${a.key}" data-area="${a.key}" aria-controls="pm-locations">${L(a, 'label')}</button>`).join('');

export const locBandHtml = (nowSeason) => `
    <span class="pm-loc-band-title">${t('top.locBand.title')}</span>
    <span class="pm-loc-band-spots">
      ${SEASONAL_LOCATIONS.map((a) => {
        const spot = a.spots.find((s) => s.season === nowSeason);
        return spot ? `<span class="pm-loc-band-spot">${escapeHtml(L(spot, 'name'))}<small>${escapeHtml(L(a, 'label'))}</small></span>` : '';
      }).join('')}
    </span>
    <a class="pm-loc-band-link" href="#locations-section">${t('top.locBand.link')} ↓</a>`;

// ---- よくある質問 ----
// <details>/<summary> gives keyboard (Enter/Space, Tab) and screen-reader support for free.
export const faqHtml = (f) => `
  <details class="pm-card pm-faq-item" style="border-radius:14px;overflow:hidden">
    <summary class="pm-faq-q">
      <span style="font:700 15px var(--pm-font-body);color:oklch(0.28 0.02 240)">${L(f, 'q')}</span>
      <span class="pm-faq-icon" style="font:600 18px var(--pm-font-num);color:oklch(0.6 0.12 210);flex-shrink:0"></span>
    </summary>
    <div class="pm-faq-a" style="font:13px/1.9 var(--pm-font-body);color:var(--pm-text-3);padding:0 20px 18px">${L(f, 'a')}</div>
  </details>`;
export const topFaqs = () => FAQS.filter((f) => f.top);
export const restFaqs = () => FAQS.filter((f) => !f.top);
