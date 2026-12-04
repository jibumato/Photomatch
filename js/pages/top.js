import { mountLayout } from '../layout.js';
import {
  STATS, TARGET_PAINS, TARGET_PAINS_EN, TARGET_PAIN_FIXES, TARGET_PAIN_FIXES_EN, SUPPORTED_APPS, SUPPORTED_APPS_EN,
  TESTIMONIALS, PRICING_PLANS, SAFETY_POINTS, FAQS, HOW_IT_WORKS,
  SEASONS, SEASONAL_LOCATIONS, seasonForMonth, jstDateIso, SLOT_TIMES, EVENING_START_TIME,
  perPhotoPrice, minPerPhotoPrice, minPlanPrice, DISCOUNT_CAMPAIGN,
} from '../data.js';
import { getLang, L, t, tf, discountLabelText } from '../i18n.js';
import { escapeHtml } from '../util.js';
import { observeReveal, slideTabIndicator } from '../motion.js';

mountLayout({ ctaKey: 'top.cta.see' });

// 撮影実績は、撮影例の見出しの下に小さく添える（※注記はセクションの下）。
document.getElementById('pm-stats').innerHTML = STATS.map((s) => `
  <span class="pm-stats-pill">${L(s, 'label')}<b data-count>${s.value}</b></span>`).join('');

// ヒーローにも撮影実績を1行で（下の撮影例のところに注記がある）。
// 枠なしの1行：星の印＋実績＋小さな注記（注記は下の撮影例のところへのリンク）。
document.getElementById('pm-hero-proof').innerHTML = `<svg class="pm-hero2-proof-star" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`
  + STATS.map((s) => `<span class="pm-hero2-proof-stat">${L(s, 'label')} <b data-count data-count-delay="900">${s.value}</b></span>`).join('<span class="pm-hero2-proof-sep">／</span>')
  + `<a class="pm-hero2-proof-note" href="#results-section">${getLang() === 'en' ? '※ track record of our photographers (see below)' : '※カメラマンの実績の合計です（詳細は下記）'}</a>`;

// ファーストビュー：ビフォーアフターを最初に見せる（お客様の声と同じ写真。heroRank の小さい順）。
// スマホは横にスワイプ、PCもドットで切り替え。ユーザーが触れるまでだけ、数秒おきに自動で進める。
{
  const box = document.getElementById('pm-hero-ba');
  const pairs = TESTIMONIALS.filter((x) => x.before && x.after).sort((a, b) => (a.heroRank ?? 99) - (b.heroRank ?? 99));
  if (!pairs.length) {
    box.remove();
  } else {
    const track = document.getElementById('pm-hero-ba-track');
    const dotsBox = document.getElementById('pm-hero-ba-dots');
    track.innerHTML = pairs.map((item, i) => `
      <figure class="pm-hero2-ba-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${pairs.length}">
        <div class="pm-ba-before">
          <span class="pm-ba-label">BEFORE</span>
          <img src="${item.before.src}" alt="${escapeHtml(L(item.before, 'alt'))}" width="720" height="960" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>
        </div>
        <div class="pm-ba-after">
          <img src="${item.after.src}" alt="${escapeHtml(L(item.after, 'alt'))}" width="720" height="960" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>
          <span class="pm-ba-tag">AFTER</span>
          <span class="pm-ba-arrow" aria-hidden="true">→</span>
          ${L(item, 'badge') ? `<span class="pm-like-badge">${escapeHtml(L(item, 'badge'))}</span>` : ''}
        </div>
      </figure>`).join('');
    if (pairs.length < 2) {
      dotsBox.remove();
    } else {
      dotsBox.innerHTML = pairs.map((_, i) => `<button type="button" class="pm-hero2-ba-dot" aria-label="${i + 1} / ${pairs.length}"></button>`).join('');
      const slides = [...track.children];
      const dots = [...dotsBox.children];
      const padLeft = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const setActive = (i) => dots.forEach((d, k) => d.setAttribute('aria-current', k === i ? 'true' : 'false'));
      const goTo = (i) => track.scrollTo({ left: slides[i].offsetLeft - padLeft(), behavior: 'smooth' });
      let current = 0;
      setActive(0);
      let ticking = false;
      track.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const left = track.scrollLeft + padLeft();
          let best = 0;
          slides.forEach((sl, k) => { if (Math.abs(sl.offsetLeft - left) < Math.abs(slides[best].offsetLeft - left)) best = k; });
          current = best;
          setActive(best);
        });
      }, { passive: true });
      dots.forEach((d, i) => d.addEventListener('click', () => { stopAuto(); goTo(i); }));

      let timer = null;
      let hovering = false;
      let visible = true;
      function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce) {
        timer = setInterval(() => { if (!hovering && visible && !document.hidden) goTo((current + 1) % slides.length); }, 5500);
        // 触れたら（スワイプ・タップ・キー操作）以後は自動で動かさない。マウスを載せている間は止める。
        ['pointerdown', 'touchstart', 'wheel', 'focusin', 'keydown'].forEach((ev) => box.addEventListener(ev, stopAuto, { passive: true }));
        box.addEventListener('mouseenter', () => { hovering = true; });
        box.addEventListener('mouseleave', () => { hovering = false; });
        if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
      }
    }
  }
}

// FOR YOU：お悩み（上・グレー）→ こう変わる（下・水色の帯）の組。
const painsList = getLang() === 'en' ? TARGET_PAINS_EN : TARGET_PAINS;
const fixesList = getLang() === 'en' ? TARGET_PAIN_FIXES_EN : TARGET_PAIN_FIXES;
document.getElementById('pm-pains').innerHTML = painsList.map((p, i) => `
  <div class="pm-foryou-card">
    <div class="pm-foryou-pain"><span class="pm-foryou-q" aria-hidden="true">?</span><span>${escapeHtml(p)}</span></div>
    ${fixesList[i] ? `<div class="pm-foryou-fix"><span class="pm-foryou-check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 12 10 17 19 7"/></svg></span><span>${escapeHtml(fixesList[i])}</span></div>` : ''}
  </div>`).join('');

document.getElementById('pm-apps').innerHTML = SUPPORTED_APPS.map((a) => `
  <span style="padding:9px 18px;border-radius:100px;background:oklch(0.97 0.012 215);border:1px solid var(--pm-border);font:700 14px var(--pm-font-num);color:oklch(0.38 0.03 235)">${getLang() === 'en' ? (SUPPORTED_APPS_EN[a] || a) : a}</span>`).join('');

// 3ステップのタイムライン（線が伸びて番号が順番に出る）。下のカードと同じ内容なので読み上げからは外している。
document.getElementById('pm-flow').innerHTML = HOW_IT_WORKS.map((s) => `
  <li><span class="pm-flow-num">${s.step}</span><span class="pm-flow-label">${L(s, 'flow')}<small>${L(s, 'flowSub')}</small></span></li>`).join('');

document.getElementById('pm-steps').innerHTML = HOW_IT_WORKS.map((s) => `
  <div class="pm-card" style="padding:26px 24px;position:relative">
    ${s.img ? `<img src="${s.img}" alt="" style="width:100%;aspect-ratio:900/484;object-fit:cover;border-radius:12px;margin-bottom:16px">` : ''}
    <div style="display:inline-flex;align-items:center;justify-content:center;min-width:38px;height:38px;border-radius:50%;background:var(--pm-brand-grad);color:#fff;font:800 15px var(--pm-font-num);margin-bottom:14px">${s.step}</div>
    <div style="font:700 16px var(--pm-font-body);margin-bottom:8px">${L(s, 'title')}</div>
    <div style="font:14px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin-bottom:14px">${L(s, 'desc')}</div>
    <div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.42 0.1 215);background:var(--pm-bg-mint);border-radius:10px;padding:10px 12px">${L(s, 'note')}</div>
  </div>`).join('');

// いちばん安いプランの料金を、ヒーローと画面下のバーに出す（1枚あたりの価格は出さない）。
{
  const per = minPerPhotoPrice().toLocaleString();
  document.getElementById('pm-hero-per-photo').textContent = tf('top.hero.perPhoto', { price: minPlanPrice().toLocaleString() });
  document.getElementById('pm-cta-note-pricing').textContent = t('top.ctaNote.pricing');
  document.getElementById('pm-sticky-price').innerHTML = `
    ${DISCOUNT_CAMPAIGN ? `<span class="pm-sticky-cta-total-label" style="color:var(--pm-warn-text);font-weight:700">${t('top.sticky.off')}</span>` : ''}
    <span class="pm-sticky-cta-total-value">¥${minPlanPrice().toLocaleString()}<small style="font:700 11px var(--pm-font-body)">〜</small></span>
    <span class="pm-sticky-cta-total-label">${tf('top.sticky.sub', { price: per })}</span>`;
}

// 割引と、その理由（キャンペーン中＝DISCOUNT_CAMPAIGN があるときだけ。ラベル・期間は入れたときだけ出す）。
if (DISCOUNT_CAMPAIGN) {
  const c = DISCOUNT_CAMPAIGN;
  const title = escapeHtml(L(c, 'title')).replace(/([\d,]+)/, '<b>$1</b>');
  const html = `<div class="pm-campaign">
    ${L(c, 'label') ? `<span class="pm-campaign-label">${escapeHtml(L(c, 'label'))}</span>` : ''}
    <div class="pm-campaign-title">${title}</div>
    <div class="pm-campaign-reason">${escapeHtml(L(c, 'reason'))}</div>
    ${L(c, 'until') ? `<div class="pm-campaign-until">${escapeHtml(L(c, 'until'))}</div>` : ''}
  </div>`;
  // ヒーローは1行の帯だけ（理由はプランのところで読める）。
  document.getElementById('pm-campaign-hero').innerHTML = `<div class="pm-campaign is-compact">
    ${L(c, 'label') ? `<span class="pm-campaign-label">${escapeHtml(L(c, 'label'))}</span>` : ''}
    <div class="pm-campaign-title">${title}</div>
  </div>`;
  document.getElementById('pm-campaign-pricing').innerHTML = html;
}

document.getElementById('pm-pricing').innerHTML = PRICING_PLANS.map((pl) => `
  <a href="search.html?plan=${encodeURIComponent(pl.name)}" class="pm-card pm-plan-card${pl.featured ? ' is-featured' : ''}" style="display:block;border-radius:18px;padding:28px;text-decoration:none;color:inherit">
    <div style="font:700 15px var(--pm-font-body);margin-bottom:6px">${L(pl, 'name')}</div>
    ${pl.originalPrice ? `<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
      <span style="font:600 14px var(--pm-font-num);color:var(--pm-text-muted);text-decoration:line-through">¥${pl.originalPrice}</span>
      <span style="font:700 11px var(--pm-font-body);color:#fff;background:var(--pm-warn);padding:2px 8px;border-radius:100px">${discountLabelText(pl.discountLabel)}</span>
    </div>` : ''}
    <div class="pm-plan-price-row">
      <div>
        <div style="font:800 26px var(--pm-font-num);margin-bottom:4px"><span data-count data-count-duration="1100">¥${pl.price}</span></div>
        <div style="font:11px var(--pm-font-body);color:var(--pm-text-3)">${t('profile.taxIncluded')}</div>
      </div>
      <div class="pm-plan-per"><span>${t('top.pricing.perPhoto')}</span><b>¥${perPhotoPrice(pl).toLocaleString()}</b></div>
    </div>
    <div style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:8px 0 12px">${L(pl, 'desc')}</div>
    ${pl.recommend ? `<div class="pm-plan-rec"><div class="pm-plan-rec-title">${t('top.pricing.recommend')}</div><ul>${L(pl, 'recommend').map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul></div>` : ''}
    <div style="display:flex;align-items:center;justify-content:center;gap:6px;background:var(--pm-brand-grad);color:#fff;border-radius:10px;padding:12px 8px;font:700 13px/1.5 var(--pm-font-body);text-align:center;text-wrap:balance;word-break:auto-phrase">${t('profile.bookThisPlan')}</div>
  </a>`).join('');

// 安心・安全：選ばれる理由の下に、見出し＋ひとことの短い一覧で。
document.getElementById('pm-safety').innerHTML = SAFETY_POINTS.map((s) => `
  <li>
    <span class="pm-safety-check" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 12 10 17 19 7"/></svg></span>
    <div><div class="pm-safety-title">${L(s, 'title')}</div><div class="pm-safety-desc">${L(s, 'desc')}</div></div>
  </li>`).join('');

// 季節のおすすめロケーション：エリアのタブ（名古屋／岐阜）＋季節ごとのカード。今の季節のカードを強調する。
{
  const tabsEl = document.getElementById('pm-location-tabs');
  const gridEl = document.getElementById('pm-locations');
  // 開始時刻で撮影場所が変わることを示す時間帯バー（昼＝季節のスポット／17時以降＝固定エリア）。
  const timeEl = document.getElementById('pm-loc-time');
  const hm = (s) => s.replace(/^0/, '');
  const firstStart = SLOT_TIMES[0];
  const lastDayStart = SLOT_TIMES[SLOT_TIMES.indexOf(EVENING_START_TIME) - 1];
  const dayEnd = '22:00';
  const toMin = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  const nightShare = (toMin(dayEnd) - toMin(EVENING_START_TIME)) / (toMin(dayEnd) - toMin(firstStart));
  const timeHtml = (area) => {
    const nowSpot = area.spots.find((s) => s.season === seasonForMonth(Number(jstDateIso().slice(5, 7))).key);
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
  };
  const nowSeason = seasonForMonth(Number(jstDateIso().slice(5, 7))).key;
  const spotHtml = (spot) => {
    const season = SEASONS.find((s) => s.key === spot.season);
    const now = spot.season === nowSeason;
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
  };
  const show = (key) => {
    const area = SEASONAL_LOCATIONS.find((a) => a.key === key) || SEASONAL_LOCATIONS[0];
    tabsEl.querySelectorAll('.pm-loc-tab').forEach((b) => {
      const on = b.dataset.area === area.key;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    slideTabIndicator(tabsEl);
    gridEl.setAttribute('aria-labelledby', `pm-loc-tab-${area.key}`);
    // スマホは今の季節のスポットだけ開いて見せ、ほかの季節は折りたたむ。PCは横に4枚並べたまま。
    const nowSpots = area.spots.filter((sp) => sp.season === nowSeason);
    const otherSpots = area.spots.filter((sp) => sp.season !== nowSeason);
    const wide = window.matchMedia('(min-width: 861px)').matches;
    gridEl.innerHTML = wide || !nowSpots.length ? area.spots.map(spotHtml).join('') : `${nowSpots.map(spotHtml).join('')}${otherSpots.length ? `
      <details class="pm-loc-more">
        <summary>${tf('top.locations.more', { seasons: otherSpots.map((sp) => L(SEASONS.find((x) => x.key === sp.season), 'label')).join(getLang() === 'en' ? ', ' : '・') })}</summary>
        <div class="pm-loc-grid">${otherSpots.map(spotHtml).join('')}</div>
      </details>` : ''}`;
    timeEl.innerHTML = timeHtml(area);
    observeReveal(gridEl.parentElement);
  };
  tabsEl.innerHTML = SEASONAL_LOCATIONS.map((a) => `
    <button type="button" role="tab" class="pm-loc-tab" id="pm-loc-tab-${a.key}" data-area="${a.key}" aria-controls="pm-locations">${L(a, 'label')}</button>`).join('');
  const tabs = [...tabsEl.querySelectorAll('.pm-loc-tab')];
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => show(b.dataset.area));
    // 左右キーでタブを移動（WAI-ARIA のタブの操作）。
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      show(next.dataset.area);
      next.focus();
    });
  });
  show(SEASONAL_LOCATIONS[0].key);

  // ヒーロー下の案内：今の季節のスポット（エリアごとに1つ）を並べ、上のセクションへ誘導する。
  const band = document.getElementById('pm-loc-band');
  band.dataset.season = nowSeason;
  band.innerHTML = `
    <span class="pm-loc-band-title">${t('top.locBand.title')}</span>
    <span class="pm-loc-band-spots">
      ${SEASONAL_LOCATIONS.map((a) => {
        const spot = a.spots.find((s) => s.season === nowSeason);
        return spot ? `<span class="pm-loc-band-spot">${escapeHtml(L(spot, 'name'))}<small>${escapeHtml(L(a, 'label'))}</small></span>` : '';
      }).join('')}
    </span>
    <a class="pm-loc-band-link" href="#locations-section">${t('top.locBand.link')} ↓</a>`;
}

// <details>/<summary> gives keyboard (Enter/Space, Tab) and screen-reader
// support for free — the previous clickable <div> had neither.
const faqHtml = (f) => `
  <details class="pm-card pm-faq-item" style="border-radius:14px;overflow:hidden">
    <summary class="pm-faq-q">
      <span style="font:700 15px var(--pm-font-body);color:oklch(0.28 0.02 240)">${L(f, 'q')}</span>
      <span class="pm-faq-icon" style="font:600 18px var(--pm-font-num);color:oklch(0.6 0.12 210);flex-shrink:0"></span>
    </summary>
    <div style="font:13px/1.9 var(--pm-font-body);color:var(--pm-text-3);padding:0 20px 18px">${L(f, 'a')}</div>
  </details>`;
// 代表的な質問（top: true）だけ先に出し、残りは「ほかの質問を見る」で開く。
{
  const topFaqs = FAQS.filter((f) => f.top);
  const restFaqs = FAQS.filter((f) => !f.top);
  document.getElementById('pm-faqs').innerHTML = topFaqs.map(faqHtml).join('');
  const moreEl = document.getElementById('pm-faqs-more');
  const toggle = document.getElementById('pm-faqs-toggle');
  if (restFaqs.length) {
    document.getElementById('pm-faqs-more-list').innerHTML = restFaqs.map(faqHtml).join('');
    const label = () => { toggle.textContent = moreEl.hidden ? tf('top.faq.more', { n: restFaqs.length }) : t('top.faq.less'); };
    toggle.hidden = false;
    label();
    toggle.addEventListener('click', () => {
      moreEl.hidden = !moreEl.hidden;
      toggle.setAttribute('aria-expanded', String(!moreEl.hidden));
      label();
      if (!moreEl.hidden) moreEl.querySelector('summary').focus({ preventScroll: true });
    });
  }
}

// Mobile sticky "空き枠を見てみる" bar: visible while scrolling through the page,
// hidden while the hero's own button or the final CTA section is on screen so
// it never sits redundantly next to another copy of the same button.
{
  const bar = document.getElementById('pm-mobile-cta');
  const heroCta = document.getElementById('hero-cta');
  const finalCta = document.getElementById('final-cta-section');
  if (bar && heroCta && finalCta && 'IntersectionObserver' in window) {
    const heroVisible = new Set();
    const finalVisible = new Set();
    // 出し入れは .is-off で下へすべらせる（css/components.css）
    bar.classList.add('is-off');
    bar.style.display = '';
    const update = () => { bar.classList.toggle('is-off', Boolean(heroVisible.size || finalVisible.size)); };
    new IntersectionObserver(([e]) => { e.isIntersecting ? heroVisible.add(1) : heroVisible.delete(1); update(); }).observe(heroCta);
    new IntersectionObserver(([e]) => { e.isIntersecting ? finalVisible.add(1) : finalVisible.delete(1); update(); }).observe(finalCta);
  }
}

observeReveal();
