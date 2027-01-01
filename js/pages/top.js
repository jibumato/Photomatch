import { mountLayout } from '../layout.js';
import { photoSurveyHtml } from '../surveyCharts.js';
import { mountStyleGuide } from '../styleGuide.js';
import { SEASONS, SEASONAL_LOCATIONS, seasonForMonth, jstDateIso, TOP_COLUMN_IDS } from '../data.js';
import { getLang, L, t, tf } from '../i18n.js';
import { observeReveal, slideTabIndicator } from '../motion.js';
import { trackEvent, trackEventOnce } from '../analytics.js';
import {
  statsHtml, heroProofHtml, heroPairs, heroSlidesHtml, painsHtml, appsHtml, flowHtml, stepsHtml, heroPriceHtml, stickyPriceHtml,
  campaignHtml, pricingHtml, mainPlans, otherPlansHtml, safetyHtml, locTimeHtml, locSpotHtml, locTabsHtml, locBandHtml, faqHtml, topFaqs, restFaqs, seasonNoteHtml, nextSeasonSpotNames,
} from '../topSections.js';

mountLayout({ ctaKey: 'top.cta.see' });
mountStyleGuide(document.getElementById('pm-style-guide'), getLang() === 'en');

// 取得・デコードに失敗した作例は、同じ写真の JPEG で再表示する。
document.querySelectorAll('#pm-gallery img[data-fallback]').forEach((img) => {
  const fallback = () => {
    const src = img.dataset.fallback;
    if (img.getAttribute('src') === src) return;
    img.src = src;
  };
  img.addEventListener('error', fallback, { once: true });
  // キャッシュ済みのエラーがモジュールの実行前に発生した場合も拾う。
  if (img.complete && img.naturalWidth === 0) fallback();
});

// キャッチコピーは日本語の手書き画像なので、英語表示のときだけ文字に差し替える。
if (getLang() === 'en') {
  document.getElementById('pm-photo-survey').innerHTML = photoSurveyHtml(false, true);
  const h1 = document.querySelector('.pm-hero2-catch');
  if (h1) {
    h1.classList.remove('pm-hero2-catch');
    h1.innerHTML = `<span>${t('top.h1.pre')}</span><br><span class="pm-hero2-hl">${t('top.h1.highlight')}</span>`;
  }
  // 最後の呼びかけの見出しも手書き画像なので、英語は文字で。
  const fin = document.querySelector('.pm-final-catch');
  if (fin) {
    fin.classList.add('is-text');
    fin.textContent = t('top.finalCta.title');
  }
}

// 撮影実績は「撮影実績・お客様の声」に出す（※注記はセクションの下）。
document.getElementById('pm-stats').innerHTML = statsHtml();

// ヒーローにも撮影実績を1行で：星の印＋実績＋小さな注記（注記は「撮影実績・お客様の声」へのリンク）。
document.getElementById('pm-hero-proof').innerHTML = heroProofHtml();

// ファーストビュー：ビフォーアフターを最初に見せる（お客様の声と同じ写真。heroRank の小さい順）。
// スマホは横にスワイプ、PCもドットで切り替え。ユーザーが触れるまでだけ、数秒おきに自動で進める。
{
  const box = document.getElementById('pm-hero-ba');
  const pairs = heroPairs();
  if (!pairs.length) {
    box.remove();
  } else {
    const track = document.getElementById('pm-hero-ba-track');
    const dotsBox = document.getElementById('pm-hero-ba-dots');
    track.innerHTML = heroSlidesHtml(pairs);
    // 見えているカードに is-active を付ける（CSS がそのたびに、写真・矢印・タグ・ステッカーの登場アニメーションを流す）。
    // is-ready は「JS が動いている」印。これがあるときだけ、見えていないカードのタグやステッカーを隠しておく。
    const markActive = (i) => [...track.children].forEach((sl, k) => sl.classList.toggle('is-active', k === i));
    markActive(0);
    box.classList.add('is-ready');
    if (pairs.length < 2) {
      dotsBox.remove();
    } else {
      dotsBox.innerHTML = pairs.map((_, i) => `<button type="button" class="pm-hero2-ba-dot" aria-label="${i + 1} / ${pairs.length}"></button>`).join('');
      const slides = [...track.children];
      const dots = [...dotsBox.children];
      const padLeft = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const setActive = (i) => {
        dots.forEach((d, k) => d.setAttribute('aria-current', k === i ? 'true' : 'false'));
        if (!slides[i].classList.contains('is-active')) markActive(i);
      };
      // ドットや自動送りで動かすときは、行き先のカードを先に is-active にして、入ってくる途中から動きを始める。
      // 途中のカードを通り過ぎても、行き先に着くまでは切り替えない。
      let target = null;
      const goTo = (i) => {
        target = i;
        current = i;
        setActive(i);
        track.scrollTo({ left: slides[i].offsetLeft - padLeft(), behavior: 'smooth' });
      };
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
          if (target !== null) { if (best !== target) return; target = null; }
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
document.getElementById('pm-pains').innerHTML = painsHtml();

document.getElementById('pm-apps').innerHTML = appsHtml();

// コラム：日本語は書き出し済みの HTML をそのまま使う。英語のときだけ英訳つきで描き直す
// （英訳データは大きいので、英語表示のときだけ読み込む）。
if (getLang() === 'en') {
  import('../columnCards.js').then(({ columnsByIds, columnCardsHtml }) => {
    document.getElementById('pm-top-columns').innerHTML = columnCardsHtml(columnsByIds(TOP_COLUMN_IDS));
  });
}

// 3ステップのタイムライン（線が伸びて番号が順番に出る）。下のカードと同じ内容なので読み上げからは外している。
document.getElementById('pm-flow').innerHTML = flowHtml();

document.getElementById('pm-steps').innerHTML = stepsHtml();

// 料金を、ヒーロー（スマホ撮影・一眼撮影）と画面下のバーに出す（1枚あたりの価格は出さない）。
document.getElementById('pm-hero-price').innerHTML = heroPriceHtml();
document.getElementById('pm-sticky-price').innerHTML = stickyPriceHtml();

// 割引と、その理由（キャンペーン中＝DISCOUNT_CAMPAIGN があるときだけ。ラベル・期間は入れたときだけ出す）。
{
  const campaign = campaignHtml();
  if (campaign) {
    // ヒーローは1行の帯だけ（理由はプランのところで読める）。
    document.getElementById('pm-campaign-hero').innerHTML = campaign.hero;
    document.getElementById('pm-campaign-pricing').innerHTML = campaign.pricing;
  }
}

document.getElementById('pm-pricing').innerHTML = pricingHtml({ plans: mainPlans() });
document.getElementById('pm-pricing-others').innerHTML = otherPlansHtml();

// 料金プランがどれだけ見られ、どのプランが押されたかを数える（GA4：view_pricing・select_plan）。
{
  const section = document.getElementById('pricing-section');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      trackEventOnce('view_pricing', 'view_pricing');
    }, { threshold: 0.3 });
    io.observe(document.getElementById('pm-pricing'));
  }
  section.addEventListener('click', (e) => {
    const plan = e.target.closest('[data-plan]');
    if (plan) trackEvent('select_plan', { plan_name: plan.dataset.plan });
  });
}

// 安心・安全：選ばれる理由の下に、見出し＋ひとことの短い一覧で。
document.getElementById('pm-safety').innerHTML = safetyHtml();

// 季節のおすすめロケーション：エリアのタブ（名古屋／岐阜）＋季節ごとのカード。今の季節のカードを強調する。
{
  const tabsEl = document.getElementById('pm-location-tabs');
  const gridEl = document.getElementById('pm-locations');
  // 開始時刻で撮影場所が変わることを示す時間帯バー（昼＝季節のスポット／17時以降＝固定エリア）。
  const timeEl = document.getElementById('pm-loc-time');
  const nowSeason = seasonForMonth(Number(jstDateIso().slice(5, 7))).key;
  const spotHtml = (spot) => locSpotHtml(spot, nowSeason);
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
    timeEl.innerHTML = locTimeHtml(area, nowSeason);
    document.getElementById('pm-loc-next').innerHTML = seasonNoteHtml('spots', nextSeasonSpotNames(area));
    observeReveal(gridEl.parentElement);
  };
  tabsEl.innerHTML = locTabsHtml();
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
  band.innerHTML = locBandHtml(nowSeason);
}

// 代表的な質問（top: true）だけ先に出し、残りは「ほかの質問を見る」で開く。
{
  const top = topFaqs();
  const rest = restFaqs();
  document.getElementById('pm-faqs').innerHTML = top.map(faqHtml).join('');
  const moreEl = document.getElementById('pm-faqs-more');
  const toggle = document.getElementById('pm-faqs-toggle');
  if (rest.length) {
    document.getElementById('pm-faqs-more-list').innerHTML = rest.map(faqHtml).join('');
    // 「ほかの質問を見る」で開いたとき、上から順に出てくるように番号を振る（CSS の animation-delay が使う）
    [...document.getElementById('pm-faqs-more-list').children].forEach((el, k) => el.style.setProperty('--n', String(Math.min(k, 10))));
    const label = () => { toggle.textContent = moreEl.hidden ? tf('top.faq.more', { n: rest.length }) : t('top.faq.less'); };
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
// Hide it while another booking action is on screen, including the style guide.
{
  const bar = document.getElementById('pm-mobile-cta');
  const heroCta = document.getElementById('hero-cta');
  const finalCta = document.getElementById('final-cta-section');
  if (bar && heroCta && finalCta && 'IntersectionObserver' in window) {
    const visible = new Set();
    // 出し入れは .is-off で下へすべらせる（css/components.css）
    bar.classList.add('is-off');
    bar.style.display = '';
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      bar.classList.toggle('is-off', visible.size > 0);
      bar.inert = visible.size > 0;
    });
    for (const target of [heroCta, document.querySelector('.pm-style-result'), finalCta]) {
      if (target) observer.observe(target);
    }
  }
}

observeReveal();
