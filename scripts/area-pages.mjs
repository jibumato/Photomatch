// エリア別のランディングページ（nagoya.html / gifu.html）を js/data.js から生成する。
//
// 「名古屋 マッチングアプリ 写真」「岐阜 プロフィール写真 撮影」のような地域名つきの
// 検索に、そのエリアの内容だけを書いたページで応えるため。本文（料金・季節の
// ロケーション・集合場所・撮影の流れ）は静的HTMLとして出力し、JavaScript を
// 実行しないクローラーにも読めるようにする。
//
// 内容の出典は js/data.js（AREA_PAGES / PRICING_PLANS / SEASONAL_LOCATIONS /
// MEETING_POINTS / HOW_IT_WORKS / FAQS / TESTIMONIALS）。エリアのカメラマンはデータベースにあるので、
// 空の欄だけ出しておき、サーバー（functions/nagoya.js・gifu.js）と画面（js/pages/area.js）が中身を入れる。scripts/build-articles.mjs から呼ばれ、
// サイトマップにも載る。生成物は手で編集しないこと。

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  AREAS, AREA_PAGES, PRICING_PLANS, PRICE_COMPARE, SEASONS, SEASONAL_LOCATIONS, MEETING_POINTS, HOW_IT_WORKS, FAQS, COLUMN_ARTICLES,
  seasonalMeetingList, SLOT_TIMES, EVENING_START_TIME, DISCOUNT_CAMPAIGN, TESTIMONIALS,
  SAFETY_POINTS, SUPPORTED_APPS, SITE_THEME, SITE_THEME_CLASS,
} from '../js/data.js';

// 季節デザイン（js/data.js の SITE_THEME）。トップと同じく <html> の class で切り替える
const THEME_CLASS = (SITE_THEME && SITE_THEME_CLASS[SITE_THEME]) || '';
const SEASON_DECO = '<div class="pm-season-deco" aria-hidden="true"><i class="pm-sd-plum is-a"></i><i class="pm-sd-plum is-b"></i><i class="pm-sd-plum is-c"></i><i class="pm-sd-plum is-gold"></i><i class="pm-sd-star is-a"></i><i class="pm-sd-star is-b"></i><i class="pm-sd-star is-c"></i><i class="pm-sd-wave"></i></div>';
import { columnsByIds, columnCardsHtml } from '../js/columnCards.js';
import { pricingHtml, heroPriceHtml, planCommonHtml } from '../js/topSections.js';
import { t } from '../js/i18n.js';
import { photoSurveyHtml } from '../js/surveyCharts.js';

// 撮影例：トップの「スタイル別の撮影例」と同じ4枚
const SHOTS = [
  { src: 'assets/shot-hero-natural.webp', alt: t('top.gallery.alt1'), label: t('top.gallery.shot1'), w: 720, h: 960 },
  { src: 'assets/shot-natural-snap.webp', alt: t('top.gallery.alt2'), label: t('top.gallery.shot2'), w: 900, h: 1352 },
  { src: 'assets/shot-casual-fullbody.webp', alt: t('top.gallery.alt3'), label: t('top.gallery.shot3'), w: 900, h: 599 },
  { src: 'assets/shot-hero-night.webp', alt: t('top.gallery.alt4'), label: t('top.gallery.shot4'), w: 720, h: 960 },
];

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export const areaPageFor = (key) => `${key}.html`;

// 開始時刻で撮影場所が変わることを示す時間帯バー（トップの季節のロケーションと同じ見た目）。
function eveningTimeHtml(ev) {
  const hm = (t) => t.replace(/^0/, '');
  const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const first = SLOT_TIMES[0];
  const lastDay = SLOT_TIMES[SLOT_TIMES.indexOf(EVENING_START_TIME) - 1];
  const night = (((toMin('22:00') - toMin(EVENING_START_TIME)) / (toMin('22:00') - toMin(first))) * 100).toFixed(2);
  return `    <div class="pm-loc-time" data-reveal>
      <div class="pm-loc-time-label">撮影の開始時刻で、撮影場所が変わります</div>
      <div class="pm-loc-time-bar" aria-hidden="true" style="--night:${night}%"><span class="is-day"></span><span class="is-night"></span></div>
      <div class="pm-loc-time-axis" aria-hidden="true" style="--night:${night}%"><span>${hm(first)}</span><span class="is-split">${hm(EVENING_START_TIME)}</span><span>22:00</span></div>
      <div class="pm-loc-time-cards">
        <div class="pm-loc-time-card is-day"><span class="pm-loc-time-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg></span><div><div class="pm-loc-time-title">${hm(first)}〜${hm(lastDay)} 開始</div><div class="pm-loc-time-text">季節のおすすめロケーションで撮影</div></div></div>
        <div class="pm-loc-time-card is-night"><span class="pm-loc-time-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg></span><div><div class="pm-loc-time-title">${hm(EVENING_START_TIME)}〜 開始</div><div class="pm-loc-time-text">暗くなるため、${esc(ev.place)}のみで撮影</div><div class="pm-loc-time-sub">集合：${esc(ev.meet)}</div></div></div>
      </div>
    </div>`;
}

function spotCard(spot) {
  const season = SEASONS.find((s) => s.key === spot.season);
  return `      <div class="pm-card pm-loc-card" data-season="${spot.season}">
        ${spot.img ? `<img class="pm-loc-photo" src="${esc(spot.img)}" alt="${esc(spot.imgAlt)}" width="1200" height="800" loading="lazy">` : ''}
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px">
          <span class="pm-loc-season"><span aria-hidden="true">${season.icon}</span>${esc(season.label)}　${esc(season.range)}</span>
        </div>
        <h3 style="font:700 16px/1.5 var(--pm-font-body);margin:0 0 4px">${esc(spot.name)}</h3>
        ${spot.note ? `<div style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-bottom:8px">※${esc(spot.note)}</div>` : ''}
        <div style="font:700 14px/1.7 var(--pm-font-body);color:oklch(0.35 0.03 235);margin:6px 0">${esc(spot.catch)}</div>
        <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 12px">${esc(spot.desc)}</p>
        ${spot.access ? `<div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.42 0.1 215);background:var(--pm-bg-mint);border-radius:10px;padding:8px 10px;margin-bottom:12px">${esc(spot.access)}</div>` : ''}
        <a href="${esc(spot.mapUrl)}" target="_blank" rel="noopener noreferrer" style="margin-top:auto;font:700 13px var(--pm-font-body);color:oklch(0.45 0.14 210);text-decoration:underline">Googleマップで見る ↗</a>
      </div>`;
}

// お客様の声（ビフォーアフター）。撮影エリアが分かっている声（TESTIMONIALS の area）は、そのエリアのページで先に出す。
// 声はどれも名古屋・岐阜での撮影なので、見出しは「名古屋・岐阜で撮影」とする。
function voicesHtml(page) {
  const list = TESTIMONIALS.filter((t) => t.before && t.after && t.comment)
    .sort((a, b) => (b.area === page.key) - (a.area === page.key));
  if (!list.length) return '';
  return `  <section id="voices-section" class="pm-wrap" style="padding:clamp(40px,8vw,56px) clamp(20px,5vw,32px) 0">
    <h2 class="pm-section-title">お客様の声（名古屋・岐阜で撮影）</h2>
    <p class="pm-section-sub" style="margin-bottom:24px">自撮りの写真から、プロが撮ったプロフィール写真へ。実際にご利用いただいたお客様のビフォーアフターです。</p>
    <div class="pm-area-voices" tabindex="0" role="group" aria-label="お客様のビフォーアフター">
${list.map((t) => `      <figure class="pm-card" style="margin:0;padding:14px;display:flex;flex-direction:column;gap:12px">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <div style="position:relative"><img src="${esc(t.before.src)}" alt="${esc(t.before.alt)}" width="720" height="960" loading="lazy" decoding="async" style="width:100%;height:auto;aspect-ratio:3/4;object-fit:cover;border-radius:10px;display:block"><span style="position:absolute;left:6px;top:6px;font:800 10px var(--pm-font-num);letter-spacing:.1em;color:#fff;background:rgba(30,35,45,.7);border-radius:100px;padding:3px 8px">BEFORE</span></div>
          <div style="position:relative"><img src="${esc(t.after.src)}" alt="${esc(t.after.alt)}" width="720" height="960" loading="lazy" decoding="async" style="width:100%;height:auto;aspect-ratio:3/4;object-fit:cover;border-radius:10px;display:block"><span style="position:absolute;left:6px;top:6px;font:800 10px var(--pm-font-num);letter-spacing:.1em;color:#fff;background:var(--pm-brand-grad);border-radius:100px;padding:3px 8px">AFTER</span></div>
        </div>
        <figcaption>
          ${t.badge ? `<div style="font:700 13px var(--pm-font-body);color:oklch(0.45 0.14 210);margin-bottom:4px">${esc(t.badge)}</div>` : ''}
          <p style="font:14px/1.8 var(--pm-font-body);color:var(--pm-text-2);margin:0">${esc(t.comment)}</p>
          ${t.note ? `<p style="font:11px/1.6 var(--pm-font-body);color:var(--pm-text-muted);margin:6px 0 0">${esc(t.note)}</p>` : ''}
        </figcaption>
      </figure>`).join('\n')}
    </div>
  </section>
`;
}

// そのエリアのカメラマン。中身はデータベースにあるので、サーバー（functions/nagoya.js・gifu.js）と
// 画面（js/pages/area.js）が入れる。カメラマンがいないあいだは隠しておく。
function photographersHtml(page, area) {
  return `  <section id="pm-area-photographers-section" class="pm-wrap" style="padding:clamp(40px,8vw,56px) clamp(20px,5vw,32px) 0" hidden>
    <h2 class="pm-section-title">${esc(page.name)}エリアのカメラマン</h2>
    <p class="pm-section-sub" style="margin-bottom:24px">運営の審査を通過したカメラマンが撮影します。プロフィールから、空き枠を確認して予約できます。</p>
    <div id="pm-area-photographers" data-area="${esc(area.label)}" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px"></div>
  </section>
`;
}

// マッチング数保証と、安心して撮影していただくための取り組み（トップと同じ文言・SAFETY_POINTS）。
function trustHtml(page) {
  return `  <section class="pm-wrap-mid" style="padding:clamp(40px,8vw,56px) clamp(20px,5vw,32px) 0">
    <h2 class="pm-section-title">${esc(page.name)}で安心して撮影していただくために</h2>
    <ul style="list-style:none;padding:0;margin:24px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">
      <li class="pm-card pm-area-guarantee" id="guarantee">
        <h3>${esc(t('top.reason2.title'))}</h3>
        <p>${esc(t('top.reason2.desc'))}</p>
      </li>
${SAFETY_POINTS.map((sp) => `      <li class="pm-card" style="padding:16px 18px">
        <h3 style="font:700 15px var(--pm-font-body);margin:0 0 6px">${esc(sp.title)}</h3>
        <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0">${esc(sp.desc)}</p>
      </li>`).join('\n')}
    </ul>
  </section>
`;
}

// 対応しているマッチングアプリ（補足なので、ページの下のほうに置く）。
function appsSectionHtml() {
  return `  <section class="pm-wrap-mid" style="padding:clamp(40px,8vw,56px) clamp(20px,5vw,32px) 0">
    <h2 class="pm-section-title">対応しているマッチングアプリ</h2>
    <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:12px 0">メイン写真とサブ写真をまとめて撮影するので、複数のアプリにそのまま使えます。結婚相談所のプロフィール写真にも対応しています。</p>
    <ul style="list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px">
${SUPPORTED_APPS.map((a) => `      <li style="padding:7px 14px;border-radius:100px;background:oklch(0.97 0.012 215);border:1px solid var(--pm-border);font:700 13px var(--pm-font-num);color:oklch(0.38 0.03 235)">${esc(a)}</li>`).join('\n')}
    </ul>
    <p style="font:13px var(--pm-font-body);margin:12px 0 0"><a href="column-app-types.html" style="color:oklch(0.45 0.14 210);text-decoration:underline">アプリの種類ごとの、合うプロフィール写真の選び方を読む</a></p>
  </section>
`;
}

// エリアのよくある質問：エリアの撮影場所・アクセス（data.js から組み立てる）＋共通の FAQ から、撮影当日に関わるもの。
function areaFaqs(page) {
  const loc = SEASONAL_LOCATIONS.find((l) => l.key === page.key);
  const mp = MEETING_POINTS.find((m) => AREAS.find((a) => a.key === page.key).label.startsWith(m.label));
  const bySeason = (fn) => loc.spots.map((sp) => `${SEASONS.find((x) => x.key === sp.season).label}は${fn(sp)}`).join('、');
  const out = [{
    q: `${page.name}では、どこで撮影しますか？`,
    a: `撮影日の季節ごとに、1か所のスポットで撮影します（${bySeason((sp) => sp.name)}）。17時以降の撮影は、暗くなるため${loc.evening.place}で撮影します。`,
  }];
  if (mp && mp.seasonal) {
    out.push({
      q: `${page.name}の集合場所はどこですか？`,
      a: `集合場所も季節ごとに変わります（${seasonalMeetingList(mp).map((x) => `${x.label}は${x.detail}`).join('、')}）。${mp.evening}`,
    });
  }
  const withAccess = loc.spots.filter((sp) => sp.access);
  if (withAccess.length) {
    out.push({ q: `${page.name}の撮影スポットへの行き方は？`, a: `${bySeason((sp) => `${sp.name}（${sp.access || '—'}）`)}です。` });
  }
  {
    const min = [...PRICING_PLANS].filter((p) => !/相談所/.test(p.name)).sort((a, b) => Number(a.price.replace(/,/g, '')) - Number(b.price.replace(/,/g, '')))[0];
    out.push({
      q: `${page.name}でのマッチングアプリ写真撮影の料金相場は？`,
      a: `写真スタジオは¥20,000〜30,000程度、個人カメラマンへの依頼は数千円〜1万円台と幅があります。フォトマッチは${page.name}の季節のロケーションで撮影する出張撮影で、45分・${min.desc.replace(/^45分・/, '')}の¥${min.price}〜（税込）です。`,
    });
  }
  const want = ['何時から何時', '天候が悪い', '当日の流れ', '持ち物', '服装', '着替え', '人に見られない', 'どのくらい前', 'いつ受け取れ', 'キャンセル'];
  return [...out, ...want.map((w) => FAQS.find((f) => f.q.includes(w))).filter(Boolean)];
}

// 「〇〇でマッチングアプリの写真を撮る方法と相場」：比べて選んでいる人向け。他社名は出さず、方法ごとの違いを書く。専門サービスどうしの表は PRICE_COMPARE から（社名と出典はコラムに）。
// スタジオの相場はコラム「婚活・プロフィール写真の相場」と同じ数字。フォトマッチの料金は PRICING_PLANS から。
function compareHtml(page) {
  const plans = [...PRICING_PLANS].filter((p) => !/相談所/.test(p.name)).sort((a, b) => Number(a.price.replace(/,/g, '')) - Number(b.price.replace(/,/g, '')));
  const cheapest = plans[0];
  const dslr = plans.find((p) => /一眼/.test(p.desc));
  const ways = [
    { h: '写真スタジオ', price: '¥20,000〜30,000程度', b: '照明が整っていて、仕上がりは丁寧です。一方で背景が室内の無地になりやすく、マッチングアプリでは少しかたい印象になることがあります。お見合い写真向きです。' },
    { h: '個人カメラマンに依頼', price: '数千円〜1万円台と幅広い', b: 'スキル販売サイトなどで気軽に頼めます。撮影の腕や納品枚数、アプリ向けの撮り方に慣れているかは人によって差があるので、実績や口コミの確認が大切です。' },
    { h: 'フォトマッチ（マッチングアプリ写真専門の出張撮影）', price: `¥${cheapest.price}〜（税込）`, b: `審査済みのカメラマンが、${page.name}の季節のロケーションで、自然光を使って撮影します。45分で${cheapest.desc.replace(/^45分・/, '')}${dslr ? `（一眼レフは¥${dslr.price}〜）` : ''}。朝6時から夜22時まで撮影できるので、出勤前や仕事帰りにも。3営業日以内に納品し、マッチング数保証もついています。`, featured: true },
  ];
  const services = PRICE_COMPARE.services.filter((s) => s.areas.includes(page.key));
  const ours = PRICE_COMPARE.ours.map((o) => ({ ...o, name: `フォトマッチ（${o.label}）`, price: PRICING_PLANS.find((p) => p.name === o.plan).price, hours: PRICE_COMPARE.oursHours, guarantee: PRICE_COMPARE.oursGuarantee, mine: true }));
  const lowest = Math.min(...[...ours, ...services].map((c) => Number(c.price.replace(/,/g, ''))));
  const oursLowest = ours.find((c) => Number(c.price.replace(/,/g, '')) === lowest);
  const table = `    <h3 class="pm-area-vs-title">専門サービスの45分プランと比べると</h3>
    <table class="pm-area-vs">
      <thead><tr><th scope="col">サービス</th><th scope="col">税込料金</th><th scope="col">納品</th><th scope="col">時間帯</th><th scope="col">保証</th></tr></thead>
      <tbody>${[...ours, ...services].map((c) => `<tr${c.mine ? ' class="is-ours"' : ''}><th scope="row">${esc(c.name).replace('専門サービス', '専門<wbr>サービス').replace('（', '<wbr>（')}</th><td><b>¥${c.price}</b>${c.extra ? `<small>${esc(c.extra)}</small>` : ''}</td><td>${esc(c.photos).replace(/^(一眼|スマホ)/, '$1<wbr>')}</td><td>${esc(c.hours)}</td><td>${esc(c.guarantee).replace(/(で|を)/, '$1<wbr>')}</td></tr>`).join('')}</tbody>
    </table>
    <p class="pm-area-vs-lead">${oursLowest ? `この中で料金がいちばん低いのは、フォトマッチの${esc(oursLowest.label)}撮影（¥${oursLowest.price}）です。` : ''}写真をたくさん受け取りたい方は、枚数の多いサービスも候補になります。</p>
    <p class="pm-area-vs-note">※専門サービスは、${esc(page.name)}に対応する、マッチングアプリ写真専門の${services.length}社の定番プランです。${esc(PRICE_COMPARE.checked)}に各社の公式サイトで確認しました。保証は、マッチやいいねが増えなかったときのもので、各社の条件があります。<a href="column-${PRICE_COMPARE.columnId}.html">社名と詳しい比較を見る</a></p>
`;
  const col = page.compareColumnId && page.compareColumnId !== PRICE_COMPARE.columnId ? COLUMN_ARTICLES.find((a) => a.id === page.compareColumnId) : null;
  return `  <section class="pm-wrap-mid" style="padding:clamp(40px,8vw,56px) clamp(20px,5vw,32px) 0">
    <h2 class="pm-section-title">${esc(page.name)}でマッチングアプリの写真を撮る方法と相場</h2>
    <p class="pm-section-sub" style="margin-bottom:24px">プロに頼む方法は、大きく3つあります。料金だけでなく、撮影場所や納品枚数、アプリ向けの撮り方に慣れているかで選ぶのがおすすめです。</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px">
${ways.map((w) => `      <div class="pm-card" style="padding:18px 20px${w.featured ? ';border:2px solid oklch(0.7 0.12 210)' : ''}">
        <h3 style="font:700 15px/1.5 var(--pm-font-body);margin:0 0 6px">${esc(w.h)}</h3>
        <div style="font:700 14px var(--pm-font-body);color:oklch(0.45 0.14 210);margin-bottom:8px">${esc(w.price)}</div>
        <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0">${esc(w.b)}</p>
      </div>`).join('\n')}
    </div>
${table}${col ? `    <p style="font:13px var(--pm-font-body);margin:14px 0 0;text-align:center"><a href="column-${col.id}.html" style="color:oklch(0.45 0.14 210);text-decoration:underline">${esc(page.name)}での撮影方法の選び方を詳しく読む</a></p>\n` : ''}  </section>

`;
}

function render(page, SITE) {
  const area = AREAS.find((a) => a.key === page.key);
  const spots = SEASONAL_LOCATIONS.find((l) => l.key === page.key).spots;
  const mp = MEETING_POINTS.find((m) => area.label.startsWith(m.label));
  // 正規URLは拡張子なし（Cloudflare Pages が /xxx.html を /xxx へ転送するため。build-articles.mjs の canonicalUrl と同じ）。
  const url = `${SITE}/${page.key}`;
  const searchUrl = `search.html?area=${encodeURIComponent(area.label)}`;
  const planHref = (p) => `${searchUrl}&amp;plan=${encodeURIComponent(p.name)}`;
  const others = AREA_PAGES.filter((p) => p.key !== page.key);
  const faqs = areaFaqs(page);
  // 関連コラム：エリアごとに選んだ記事（columnIds）。なければそのエリアのコラムを先に、残りは一覧の順で4本。
  const columns = page.columnIds?.length
    ? columnsByIds(page.columnIds)
    : [...COLUMN_ARTICLES]
      .sort((a, b) => (b.tag === page.columnTag) - (a.tag === page.columnTag) || a.priority - b.priority)
      .slice(0, 4);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${url}#service`,
      name: page.h1,
      serviceType: 'マッチングアプリ用プロフィール写真の出張撮影',
      description: page.description,
      url,
      provider: { '@id': `${SITE}/#business` },
      areaServed: { '@type': 'City', name: page.city },
      offers: PRICING_PLANS.map((p) => ({
        '@type': 'Offer', name: p.name, price: p.price.replace(/,/g, ''), priceCurrency: 'JPY', description: p.desc,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'トップ', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: `${page.name}エリア`, item: url },
      ],
    },
  ];

  return `<!DOCTYPE html>
<html lang="ja"${THEME_CLASS ? ` class="${THEME_CLASS}"` : ''}>
<!-- このファイルは scripts/area-pages.mjs が生成しています。直接編集しないでください。 -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="PhotoMatch">
<meta property="og:locale" content="ja_JP">
<meta property="og:image" content="${SITE}/assets/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/photomatch-icon-transparent.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;700;900&family=Manrope:wght@500..800&family=Klee+One:wght@600&display=swap" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;700;900&family=Manrope:wght@500..800&family=Klee+One:wght@600&display=swap"></noscript>
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/components.css">
<link rel="stylesheet" href="css/survey-charts.css">
${jsonLd.map((ld) => `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`).join('\n')}
</head>
<body>

<header class="pm-header" id="pm-header"></header>

<main>
  <section class="pm-wrap" style="padding:20px clamp(20px,5vw,32px) 0">
    <nav aria-label="パンくずリスト" style="font:12px var(--pm-font-body);color:var(--pm-text-3)">
      <a href="./" style="text-decoration:underline">トップ</a> ＞ <span aria-current="page">${esc(page.name)}エリア</span>
    </nav>
  </section>

  <div class="pm-area-hero">${THEME_CLASS ? `\n  ${SEASON_DECO}` : ''}
  <section class="pm-wrap pm-area-hero-grid">
    <div class="pm-area-hero-text">${THEME_CLASS ? '\n      <p class="pm-season-ribbon">2027年の出会いは、<mark>新しい写真</mark>から。</p>' : ''}
      <div class="pm-eyebrow" style="text-align:left">${esc(page.eyebrow)}</div>
      <h1>${esc(page.h1)}</h1>
      <p class="pm-area-lead">${esc(page.lead)}</p>
      <div class="pm-hero2-price">${heroPriceHtml()}</div>
      <div class="pm-area-cta-row">
        <a class="pm-btn pm-btn-primary pm-btn-lg" href="${searchUrl}">${esc(page.name)}の空き枠を見てみる</a>
        <div class="pm-hero2-sublinks"><a class="pm-hero2-sublink" href="#pricing-section">料金を見る</a><a class="pm-hero2-sublink" href="#voices-section">お客様の声</a></div>
      </div>
      <ul class="pm-area-points">
        <li>朝6時〜夜22時まで撮影OK</li>
        <li>撮影3日前までキャンセル無料</li>
        <li>空き枠の確認は会員登録なし</li>
      </ul>
    </div>
    <div class="pm-gallery pm-area-shots" role="group" aria-label="撮影例" tabindex="0">
${SHOTS.map((g, k) => `      <figure><img src="${g.src}" alt="${esc(g.alt)}" width="${g.w}" height="${g.h}" ${k < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"><figcaption>${esc(g.label)}</figcaption></figure>`).join('\n')}
    </div>
  </section>
  </div>

  <section id="pricing-section" class="pm-sec-glow" style="padding:clamp(40px,8vw,64px) clamp(20px,5vw,32px)">
    <div class="pm-wrap">
    <h2 class="pm-section-title">${esc(page.name)}での撮影料金</h2>
    <p class="pm-section-sub" style="margin-bottom:24px;word-break:auto-phrase;text-wrap:balance">${esc(t('top.pricing.lead'))}</p>
    ${DISCOUNT_CAMPAIGN ? `<div class="pm-campaign" style="max-width:560px;margin:0 auto 20px">
      ${DISCOUNT_CAMPAIGN.label ? `<span class="pm-campaign-label">${esc(DISCOUNT_CAMPAIGN.label)}</span>` : ''}
      <div class="pm-campaign-title">${esc(DISCOUNT_CAMPAIGN.title).replace(/([\d,]+)/, '<b>$1</b>')}</div>
      <div class="pm-campaign-reason">${esc(DISCOUNT_CAMPAIGN.reason)}</div>
      ${DISCOUNT_CAMPAIGN.until ? `<div class="pm-campaign-until">${esc(DISCOUNT_CAMPAIGN.until)}</div>` : ''}
    </div>` : ''}
    <div class="pm-plans-grid">
${pricingHtml({ hrefFor: planHref, nameTag: 'h3' })}
    </div>
${planCommonHtml()}
    <div style="text-align:center;margin-top:24px">
      <div class="pm-cta-stack"><a class="pm-btn pm-btn-primary pm-btn-lg" href="${searchUrl}">${esc(page.name)}の空き枠を見てみる</a></div>
    </div>
    </div>
  </section>

${trustHtml(page)}${voicesHtml(page)}${photographersHtml(page, area)}  <section class="pm-wrap" style="padding:clamp(40px,8vw,56px) clamp(20px,5vw,32px) 0">
    <h2 class="pm-section-title">${esc(page.name)}の季節のおすすめロケーション</h2>
    <p class="pm-section-sub" style="margin-bottom:8px">${esc(page.spotsLead)}</p>
    <p style="font:14px/1.9 var(--pm-font-body);color:var(--pm-text-2);margin:0 auto 24px;max-width:640px;text-align:center">${esc(page.howTo)}</p>
    <div id="pm-photo-survey">${photoSurveyHtml(true)}</div>
${eveningTimeHtml(SEASONAL_LOCATIONS.find((l) => l.key === page.key).evening)}
    <div class="pm-loc-grid">
${spots.map(spotCard).join('\n')}
    </div>
    <div id="pm-area-next" data-area-key="${page.key}"></div>
    <p style="font:12px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:16px 0 0;text-align:center">※撮影場所は、撮影日の季節のロケーション（季節ごとに1か所）です。ただし、17時以降の撮影は、暗くなるため${esc(page.eveningPlace)}のみとなります。</p>
    <div style="text-align:center;margin-top:24px"><a class="pm-btn pm-btn-primary pm-btn-lg" href="${searchUrl}">${esc(page.name)}の空き枠を見てみる</a></div>
  </section>

  <section class="pm-wrap-mid" style="padding:clamp(40px,8vw,56px) clamp(20px,5vw,32px) 0">
    <h2 class="pm-section-title">集合場所</h2>
    <div class="pm-card" style="overflow:hidden;margin-top:20px">
      <div style="padding:20px 24px 16px">
        <h3 style="font:700 16px var(--pm-font-body);margin:0 0 6px">${esc(mp.label)}エリアの集合場所</h3>
        ${mp.seasonal ? `<p style="font:14px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 6px">撮影日の季節によって、集合場所が変わります。</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px">
${seasonalMeetingList(mp).map((s) => `          <div style="border:1px solid var(--pm-border);border-radius:14px;overflow:hidden;background:#fff">
            <div style="padding:12px 14px">
              <div style="font:700 14px/1.6 var(--pm-font-body);color:var(--pm-text-2)">${esc(s.label)}（${esc(s.range)}）</div>
              <div style="font:14px/1.7 var(--pm-font-body);color:var(--pm-text-2)">${esc(s.detail)}</div>
              <a href="https://www.google.com/maps?q=${encodeURIComponent(s.mapQuery)}" target="_blank" rel="noopener noreferrer" style="font:700 12px var(--pm-font-body);color:oklch(0.45 0.14 210);white-space:nowrap">Googleマップで開く ↗</a>
            </div>
            <iframe title="${esc(s.label)}の集合場所の地図" src="https://www.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&amp;output=embed" width="100%" height="180" style="border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
          </div>`).join('\n')}
        </div>` : `<p style="font:14px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0">${esc(mp.detail)}</p>`}
        ${mp.seasonal ? `<div id="pm-area-meet-next" data-area-key="${page.key}"></div>` : ''}
        <p style="font:700 13px/1.8 var(--pm-font-body);color:oklch(0.4 0.1 215);margin:8px 0 0">${esc(mp.evening)}</p>
      </div>
      ${mp.seasonal ? '' : `<iframe title="${esc(mp.label)}エリアの集合場所の地図" src="https://www.google.com/maps?q=${encodeURIComponent(mp.mapQuery)}&amp;output=embed" width="100%" height="240" style="border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`}
    </div>
    <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:12px 0 0">当日の流れ・持ち物・服装は<a href="meeting-points.html" style="color:oklch(0.45 0.14 210);text-decoration:underline">集合場所・撮影当日の案内</a>をご覧ください。</p>
  </section>

  <section class="pm-wrap-mid" style="padding:clamp(40px,8vw,56px) clamp(20px,5vw,32px) 0">
    <h2 class="pm-section-title">予約から納品までの流れ</h2>
    <ol style="list-style:none;padding:0;margin:24px 0 0;display:flex;flex-direction:column;gap:12px">
${HOW_IT_WORKS.map((s) => `      <li class="pm-card" style="padding:18px 20px">
        <h3 style="font:700 15px var(--pm-font-body);margin:0 0 6px"><span style="font:800 14px var(--pm-font-num);color:oklch(0.5 0.14 210);margin-right:8px">${esc(s.step)}</span>${esc(s.title)}</h3>
        <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0">${esc(s.desc)}</p>
      </li>`).join('\n')}
    </ol>
  </section>

${compareHtml(page)}${appsSectionHtml()}
  <section class="pm-wrap-mid" style="padding:clamp(40px,8vw,56px) clamp(20px,5vw,32px) 0">
    <h2 class="pm-section-title">よくある質問</h2>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:20px">
${faqs.map((f) => `      <details class="pm-card pm-faq-item" style="border-radius:14px;overflow:hidden">
        <summary class="pm-faq-q"><span style="font:700 15px var(--pm-font-body);color:oklch(0.28 0.02 240)">${esc(f.q)}</span><span class="pm-faq-icon" style="font:600 18px var(--pm-font-num);color:oklch(0.6 0.12 210);flex-shrink:0"></span></summary>
        <div style="font:13px/1.9 var(--pm-font-body);color:var(--pm-text-3);padding:0 20px 18px">${esc(f.a)}</div>
      </details>`).join('\n')}
    </div>
    <p style="font:13px var(--pm-font-body);margin:14px 0 0;text-align:center"><a href="./#faq-section" style="color:oklch(0.45 0.14 210);text-decoration:underline">ほかの質問を見る</a></p>
  </section>

  <section class="pm-wrap-mid" style="padding:clamp(40px,8vw,56px) clamp(20px,5vw,32px) 0">
    <h2 class="pm-section-title">${esc(page.name)}での撮影に役立つコラム</h2>
    <div class="pm-colgrid" style="margin-top:20px">${columnCardsHtml(columns)}
    </div>
    <p style="font:13px var(--pm-font-body);margin:14px 0 0;text-align:center"><a href="column.html" style="color:oklch(0.45 0.14 210);text-decoration:underline">コラムをすべて見る</a></p>
  </section>

  <section style="max-width:900px;margin:56px auto 0;padding:0 clamp(20px,5vw,32px) 24px">
    <div class="pm-area-cta" style="background:linear-gradient(135deg, oklch(0.28 0.04 240), oklch(0.36 0.08 228));color:#fff;border-radius:20px;padding:clamp(32px,7vw,48px) clamp(24px,5vw,40px);text-align:center">${THEME_CLASS ? `\n      ${SEASON_DECO}` : ''}
      <h2 style="font:700 clamp(20px,4.5vw,26px)/1.6 var(--pm-font-body);margin:0 0 14px">${esc(page.ctaTitle)}</h2>
      <p style="font:14px/1.9 var(--pm-font-body);color:oklch(0.85 0.01 220);margin:0 0 24px">空き枠カレンダーから、ご都合のよい日時をお選びください。</p>
      <div class="pm-cta-stack"><span class="pm-cta-bubble">マッチング数保証つき</span><a class="pm-btn pm-btn-primary pm-btn-lg" style="background:#fff;color:oklch(0.24 0.05 245)" href="${searchUrl}">${esc(page.name)}の空き枠を見てみる</a></div>
    </div>
    <p style="font:13px var(--pm-font-body);color:var(--pm-text-3);margin:20px 0 0;text-align:center">ほかの対応エリア：${others.map((o) => `<a href="${areaPageFor(o.key)}" style="color:oklch(0.45 0.14 210);text-decoration:underline">${esc(o.name)}</a>`).join('・')}</p>
  </section>
  <div style="height:56px"></div>
</main>

<footer class="pm-footer" id="pm-footer"></footer>

<script type="module" src="js/pages/area.js"></script>
</body>
</html>
`;
}

// 生成したページのパス（サイトマップ用）を返す。
export function buildAreaPages(ROOT, SITE) {
  return AREA_PAGES.map((page) => {
    const path = areaPageFor(page.key);
    writeFileSync(join(ROOT, path), render(page, SITE));
    console.log(`  ${path}  ${page.title}`);
    return path;
  });
}
