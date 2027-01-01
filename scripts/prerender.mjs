// JavaScript で描画しているページの中身を、静的な HTML にも書き出す。
//
// トップページ（index.html）と集合場所（meeting-points.html）は、中身を js/data.js から
// JavaScript で描画している。AI 検索（ChatGPT・Claude・Perplexity など）のクローラーの多くは
// JavaScript を実行しないため、そのままでは料金・流れ・よくある質問・集合場所が読めない。
// 画面と同じ描画関数（js/topSections.js・js/meetingPointsHtml.js）で HTML を作り、空のコンテナの
// 中に書き出しておく。画面では読み込み後に JavaScript が同じ HTML で描き直すので、見た目は変わらない。
//
// 季節で変わる「いまの季節」の印は、書き出しには入れない（JavaScript が付ける）。
// あわせて、事業者情報（LocalBusiness）と集合場所（Place）の構造化データも data.js から作る。
//
// scripts/build-articles.mjs から呼ばれる（料金・FAQ・集合場所などを変えたら、それを実行する）。
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import '../js/i18n/static-pages.js';
import { PRICING_PLANS, SEASONAL_LOCATIONS, MEETING_POINTS, seasonalMeetingList, mapUrlFor, GOOGLE_BUSINESS_URL, TOP_COLUMN_IDS } from '../js/data.js';
import { columnsByIds, columnCardsHtml } from '../js/columnCards.js';
import {
  statsHtml, heroProofHtml, heroSlidesHtml, painsHtml, appsHtml, flowHtml, stepsHtml, stickyPriceHtml, campaignHtml,
  pricingHtml, mainPlans, otherPlansHtml, heroPriceHtml, safetyHtml, locTimeHtml, locSpotHtml, locTabsHtml, faqHtml, topFaqs, restFaqs,
} from '../js/topSections.js';
import { meetingPointsHtml } from '../js/meetingPointsHtml.js';
import { photoSurveyHtml } from '../js/surveyCharts.js';
import { fillContainer } from '../functions/_lib/htmlFill.js';

export const INSTAGRAM_URL = 'https://www.instagram.com/photomatch_form/';

// <!-- BEGIN generated:name --> … <!-- END generated:name --> の間を置き換える。
export function replaceBlock(html, name, block) {
  const begin = `<!-- BEGIN generated:${name} -->`;
  const end = `<!-- END generated:${name} -->`;
  const a = html.indexOf(begin);
  const b = html.indexOf(end);
  if (a === -1 || b === -1) throw new Error(`generated:${name} のマーカーがありません`);
  return html.slice(0, a) + `${begin}\n${block}\n${end}` + html.slice(b + end.length);
}

const ld = (obj) => `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;
const yenNumber = (s) => String(s).replace(/[^\d]/g, '');

export function localBusinessLd(site) {
  const prices = PRICING_PLANS.map((pl) => Number(yenNumber(pl.price)));
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${site}/#business`,
    name: 'PhotoMatch',
    alternateName: 'フォトマッチ',
    description: 'マッチングアプリ用プロフィール写真に特化した出張撮影サービス。名古屋・岐阜で、審査済みカメラマンが45分で撮影します。',
    url: `${site}/`,
    image: `${site}/assets/og-image.jpg`,
    logo: `${site}/assets/photomatch-logo-full-transparent.png`,
    email: 'info.photomatch@gmail.com',
    sameAs: [INSTAGRAM_URL, GOOGLE_BUSINESS_URL].filter(Boolean),
    priceRange: `¥${Math.min(...prices).toLocaleString()}〜¥${Math.max(...prices).toLocaleString()}`,
    areaServed: [
      { '@type': 'City', name: '名古屋市' },
      { '@type': 'City', name: '岐阜市' },
    ],
    makesOffer: PRICING_PLANS.map((pl) => ({
      '@type': 'Offer', name: pl.name, price: yenNumber(pl.price), priceCurrency: 'JPY', description: pl.desc,
    })),
  };
}

export function meetingPointsLd(site) {
  const items = MEETING_POINTS.flatMap((mp) => (mp.seasonal
    ? seasonalMeetingList(mp).map((s) => ({ name: `${mp.label}エリアの集合場所（${s.label}・${s.range}）`, detail: s.detail, url: mapUrlFor(s) }))
    : [{ name: `${mp.label}エリアの集合場所`, detail: mp.detail, url: mapUrlFor(mp) }]));
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'PhotoMatch の撮影の集合場所',
    url: `${site}/meeting-points`,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'Place', name: it.name, description: it.detail, hasMap: it.url },
    })),
  };
}

export function prerenderPages(root, site) {
  // ---- index.html ----
  const indexPath = join(root, 'index.html');
  let html = readFileSync(indexPath, 'utf8');
  const area = SEASONAL_LOCATIONS[0];
  const fills = {
    'pm-hero-ba-track': heroSlidesHtml(),
    'pm-hero-proof': heroProofHtml(),
    'pm-stats': statsHtml(),
    'pm-pains': painsHtml(),
    'pm-photo-survey': photoSurveyHtml(false),
    'pm-apps': appsHtml(),
    'pm-flow': flowHtml(),
    'pm-steps': stepsHtml(),
    'pm-hero-price': heroPriceHtml(),
    'pm-pricing': pricingHtml({ plans: mainPlans() }),
    'pm-pricing-others': otherPlansHtml(),
    'pm-safety': safetyHtml(),
    'pm-location-tabs': locTabsHtml(),
    'pm-locations': area.spots.map((s) => locSpotHtml(s, null)).join(''),
    'pm-loc-time': locTimeHtml(area, null),
    'pm-faqs': topFaqs().map(faqHtml).join(''),
    'pm-faqs-more-list': restFaqs().map(faqHtml).join(''),
    'pm-sticky-price': stickyPriceHtml(),
    'pm-top-columns': columnCardsHtml(columnsByIds(TOP_COLUMN_IDS)),
  };
  const campaign = campaignHtml();
  if (campaign) Object.assign(fills, { 'pm-campaign-hero': campaign.hero, 'pm-campaign-pricing': campaign.pricing });
  for (const [id, inner] of Object.entries(fills)) html = fillContainer(html, id, inner);
  html = replaceBlock(html, 'business-jsonld', ld(localBusinessLd(site)));
  writeFileSync(indexPath, html);

  // ---- meeting-points.html ----
  const mpPath = join(root, 'meeting-points.html');
  let mp = readFileSync(mpPath, 'utf8');
  mp = fillContainer(mp, 'pm-meeting-points', meetingPointsHtml(null));
  mp = replaceBlock(mp, 'meeting-points-jsonld', ld(meetingPointsLd(site)));
  writeFileSync(mpPath, mp);
  console.log(`index.html・meeting-points.html に中身を書き出しました（${Object.keys(fills).length + 1} か所）。`);
}
