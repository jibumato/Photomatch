// カメラマンのプロフィールページ（profile.html）と一覧（search.html）の HTML。
// 画面（js/pages/profile.js・search.js）と、サーバーで中身を入れて返す Functions
// （functions/profile.js・functions/search.js。JavaScript を実行しない AI 検索・検索エンジン向け）で
// 同じものを使う。DOM には触らない。
import { t, tf, getLang, areaText, localizedField, planNameText, planDescText, discountLabelText, reviewsCountLabel, taxIncludedSuffix } from './i18n.js';
import { escapeHtml, safePhotoUrl, hasRating } from './util.js';

export const STRIPE_BG = 'repeating-linear-gradient(135deg, oklch(0.9 0.05 200) 0px, oklch(0.9 0.05 200) 12px, oklch(0.96 0.03 210) 12px, oklch(0.96 0.03 210) 24px)';

export function isBookablePhotographer(p) {
  return p.is_visible !== false && p.is_paused !== true;
}

// ---- 一覧（search.html）のカード ----
// 撮影実績（photographers.shoot_count、運営だけが設定）。「実績250+」のように表示する。
function shootsBadge(p) {
  const n = Number(p.shoot_count);
  if (!Number.isFinite(n) || n <= 0) return '';
  return `<span class="pm-badge" style="background:oklch(0.95 0.05 80);color:oklch(0.42 0.1 70)">${tf('badge.shoots', { n })}</span>`;
}

// The card shows the photographer's ひとこと; when they left it blank, fall
// back to the start of their 紹介文 so the card never ends up empty.
export function cardBlurb(p) {
  const comment = localizedField(p, 'price_comment', 'price_comment_en');
  if (comment) return comment;
  const bio = String(localizedField(p, 'bio', 'bio_en') || '').replace(/\s+/g, ' ').trim();
  return bio.length > 60 ? `${bio.slice(0, 60)}…` : bio;
}

export function photographerCardHtml(p, planParam = null) {
  const photoUrl = safePhotoUrl(p.photo_url);
  const photoStyle = photoUrl
    ? `aspect-ratio:4/3;background-image:url(${photoUrl});background-size:cover;background-position:center`
    : `aspect-ratio:4/3;background:${STRIPE_BG};display:flex;align-items:center;justify-content:center;text-align:center;padding:10px`;
  const planQuery = planParam ? `&plan=${encodeURIComponent(planParam)}` : '';
  const profileHref = `profile.html?id=${encodeURIComponent(p.id)}${planQuery}`;
  const body = `
    <div style="${photoStyle}">
      ${photoUrl ? '' : `<span style="font:11px ui-monospace,monospace;color:oklch(0.4 0.08 210)">PHOTO — ${escapeHtml(p.name)}</span>`}
    </div>
    <div style="padding:16px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">
        <span style="font:700 15px var(--pm-font-body)">${escapeHtml(p.name)}</span>
        <div style="display:flex;gap:6px;flex-shrink:0">
          ${p.speaks_english ? `<span class="pm-badge" style="background:oklch(0.94 0.05 245);color:oklch(0.42 0.14 250)">${t('search.badge.english')}</span>` : ''}
          ${p.verified_at ? `<span class="pm-badge">${t('search.badge.verified')}</span>` : ''}
          ${shootsBadge(p)}
        </div>
      </div>
      <div style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-bottom:8px">${escapeHtml(areaText(p.area) || '')}</div>
      ${hasRating(p) ? `<div style="display:flex;align-items:center;gap:6px;font:13px var(--pm-font-body);color:oklch(0.4 0.02 235);margin-bottom:8px">
        <span style="color:var(--pm-star)">★</span>${p.rating}<span style="color:var(--pm-text-muted)">${reviewsCountLabel(p.reviews_count)}</span>
      </div>` : ''}
      ${cardBlurb(p) ? `<div style="border-top:1px solid var(--pm-border-faint);padding-top:10px">
        <div style="font:13px/1.6 var(--pm-font-body);color:oklch(0.4 0.03 220)">${escapeHtml(cardBlurb(p))}</div>
      </div>` : ''}
    </div>`;
  if (!planParam) return `
  <a href="${profileHref}" class="pm-card" style="display:block;overflow:hidden;text-decoration:none;color:inherit">${body}
  </a>`;
  // プランを選んで来た人：プロフィールを通らずに、そのまま日時選びへ進める。
  return `
  <div class="pm-card pm-ph-card">
    <a href="${profileHref}" class="pm-ph-card-body">${body}
    </a>
    <div class="pm-ph-card-foot">
      <a href="${profileHref}" class="pm-btn-outline">${t('search.card.profile')}</a>
      <a href="booking.html?id=${encodeURIComponent(p.id)}${planQuery}&from=list" class="pm-btn pm-btn-primary">${t('search.card.book')}</a>
    </div>
  </div>`;
}

// ---- プロフィール（profile.html） ----
function starsLabel(stars) { return '★★★★★☆☆☆☆☆'.slice(5 - stars, 10 - stars); }

// Only render handles that match Instagram's own username rules, so a typo or
// stray characters in the DB can't produce a broken or injected link.
function instagramLinkHtml(raw) {
  const handle = String(raw || '').trim().replace(/^@/, '');
  if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) return '';
  return `<a href="https://www.instagram.com/${handle}/" target="_blank" rel="noopener noreferrer"
    style="display:inline-flex;align-items:center;gap:6px;margin-top:10px;font:600 13px var(--pm-font-body);color:oklch(0.45 0.14 210);text-decoration:none">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg>
    Instagram @${handle}
  </a>`;
}
export const instagramUrl = (raw) => {
  const handle = String(raw || '').trim().replace(/^@/, '');
  return /^[A-Za-z0-9._]{1,30}$/.test(handle) ? `https://www.instagram.com/${handle}/` : '';
};

export function profileTitle(p) {
  const areaLabel = areaText(p.area) || '';
  return getLang() === 'en'
    ? `${p.name}${areaLabel ? ` (${areaLabel})` : ''} | PhotoMatch`
    : `${p.name}${areaLabel ? `（${areaLabel}のカメラマン）` : ''} | PhotoMatch`;
}

export function profileDescription(p) {
  const bioText = String(localizedField(p, 'bio', 'bio_en') || '').replace(/\s+/g, ' ').trim();
  return bioText.length > 110 ? `${bioText.slice(0, 109)}…` : bioText;
}

export function profileHeaderHtml(p) {
  const photoUrl = safePhotoUrl(p.photo_url);
  return `
      ${photoUrl
    ? `<div style="width:120px;height:120px;flex-shrink:0;border-radius:50%;background-image:url(${photoUrl});background-size:cover;background-position:center;box-shadow:0 10px 26px oklch(0.7 0.06 220 / 0.18)"></div>`
    : `<div style="width:120px;height:120px;flex-shrink:0;border-radius:50%;background:repeating-linear-gradient(135deg, oklch(0.9 0.05 200) 0px, oklch(0.9 0.05 200) 10px, oklch(0.96 0.03 210) 10px, oklch(0.96 0.03 210) 20px);display:flex;align-items:center;justify-content:center"><span style="font:10px ui-monospace,monospace;color:oklch(0.4 0.08 210)">PHOTO</span></div>`}
      <div style="min-width:0">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:8px;flex-wrap:wrap">
          <h1 style="font:700 28px var(--pm-font-body);margin:0">${escapeHtml(p.name)}</h1>
          ${p.verified_at ? `<span class="pm-badge">${t('profile.badge.verified')}</span>` : ''}
          ${Number(p.shoot_count) > 0 ? `<span class="pm-badge" style="background:oklch(0.95 0.05 80);color:oklch(0.42 0.1 70)">${tf('badge.shoots', { n: Number(p.shoot_count) })}</span>` : ''}
          ${p.speaks_english ? `<span class="pm-badge" style="background:oklch(0.94 0.05 245);color:oklch(0.42 0.14 250)">${t('profile.badge.english')}</span>` : ''}
        </div>
        <div style="font:14px var(--pm-font-body);color:var(--pm-text-3);margin-bottom:8px">${escapeHtml(areaText(p.area) || '')}</div>
        ${hasRating(p) ? `<div style="display:flex;align-items:center;gap:6px;font:14px var(--pm-font-body);color:oklch(0.4 0.02 235)">
          <span style="color:var(--pm-star)">★</span>${p.rating}<span style="color:var(--pm-text-muted)">${reviewsCountLabel(p.reviews_count)}</span>
        </div>` : ''}
        ${instagramLinkHtml(p.instagram)}
      </div>`;
}

export const profileBioText = (p) => localizedField(p, 'bio', 'bio_en') || '';
export const profilePriceCommentText = (p) => localizedField(p, 'price_comment', 'price_comment_en') || '';
export const profileRatingLineHtml = (p) => `<span style="color:var(--pm-star)">★</span>${p.rating}${reviewsCountLabel(p.reviews_count, true)}`;

export const profilePausedHtml = () => `<div class="pm-empty">${t('profile.paused')}</div>`;

const planPriceHtml = (plan) => `${plan.original_price ? `<div style="display:flex;align-items:center;gap:6px;margin-bottom:2px">
            <span style="font:600 12px var(--pm-font-num);color:var(--pm-text-muted);text-decoration:line-through">¥${plan.original_price.toLocaleString()}</span>
            <span style="font:700 10px var(--pm-font-body);color:#fff;background:var(--pm-warn);padding:2px 7px;border-radius:100px">${discountLabelText(plan.discount_label) || ''}</span>
          </div>` : ''}
          <div style="font:700 18px var(--pm-font-body);margin-bottom:2px">¥${plan.price.toLocaleString()}<span style="font:11px var(--pm-font-body);color:var(--pm-text-3)">${taxIncludedSuffix()}</span></div>`;

const planCardHtml = (p, plan, idx) => `
        <a href="booking.html?id=${encodeURIComponent(p.id)}&plan=${idx}" class="pm-card" style="display:block;border-radius:14px;padding:16px;text-decoration:none;color:inherit">
          <div style="font:600 13px var(--pm-font-body);color:var(--pm-text-3);margin-bottom:6px">${planNameText(plan.name)}</div>
          ${planPriceHtml(plan)}
          <div style="font:12px/1.6 var(--pm-font-body);color:var(--pm-text-3);margin-bottom:12px">${planDescText(plan.description) || ''}</div>
          <div style="text-align:center;background:var(--pm-bg-mint);color:oklch(0.42 0.13 210);border-radius:8px;padding:9px 6px;font:700 12px/1.5 var(--pm-font-body);text-wrap:balance;word-break:auto-phrase">${t('profile.bookThisPlan')}</div>
        </a>`;

// planName：トップの料金カードなどで選んで来たプラン（?plan=名前）。このカメラマンが受け付けていれば、
// そのプランだけを「選択中」として出し、ほかのプランは折りたたむ（同じプラン選びを2回させないため）。
// 予約画面へ渡す番号（plan=）は、いつも plans の並び順。
export function profilePlansHtml(p, plans, planName = null) {
  const chosen = planName ? plans.findIndex((pl) => pl.name === planName) : -1;
  if (chosen < 0) return plans.map((plan, idx) => planCardHtml(p, plan, idx)).join('') || `<div class="pm-empty">${t('profile.plansEmpty')}</div>`;
  const plan = plans[chosen];
  const others = plans.map((pl, idx) => (idx === chosen ? '' : planCardHtml(p, pl, idx))).join('');
  return `
        <a href="booking.html?id=${encodeURIComponent(p.id)}&plan=${chosen}" class="pm-card pm-plan-chosen">
          <div>
            <span class="pm-plan-chosen-tag">✓ ${t('profile.chosenPlan')}</span>
            <div style="font:700 16px var(--pm-font-body);margin:8px 0 4px">${planNameText(plan.name)}</div>
            ${planPriceHtml(plan)}
            <div style="font:12px/1.6 var(--pm-font-body);color:var(--pm-text-3)">${planDescText(plan.description) || ''}</div>
          </div>
          <span class="pm-btn pm-btn-primary">${t('profile.bookThisPlan')}</span>
        </a>${others ? `
        <details class="pm-plan-others">
          <summary>${t('profile.otherPlans')}</summary>
          <div>${others}</div>
        </details>` : ''}`;
}

export function profileReviewsHtml(reviews) {
  return reviews.map((rv) => `
      <div style="border:1px solid var(--pm-border-soft);border-radius:14px;padding:16px">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px">
          <span style="font:600 13px var(--pm-font-body)">${escapeHtml(rv.reviewer_name === '匿名のお客様' && getLang() === 'en' ? 'Anonymous customer' : rv.reviewer_name)}${rv.created_at ? `<span style="font:400 11px var(--pm-font-num);color:var(--pm-text-muted);margin-left:8px">${escapeHtml(String(rv.created_at).slice(0, 10))}</span>` : ''}</span>
          <span style="font:13px var(--pm-font-body);color:var(--pm-star)">${starsLabel(rv.stars)}</span>
        </div>
        <div style="font:13px/1.7 var(--pm-font-body);color:oklch(0.45 0.02 235)">${escapeHtml(rv.comment || '')}</div>
      </div>`).join('');
}
