// コラム記事の個別ページを js/data.js から生成する。
//
// 以前は全7記事が article.html?id=◯◯ という1つのURLを共有し、本文を
// JavaScript で差し込んでいたため、検索エンジンからは「中身の違う7記事」
// ではなく「1ページ」に見えていた。記事ごとに独立したHTMLを出力し、
// title / description / 構造化データを記事単位で持たせる。
//
// 記事の内容は js/data.js の COLUMN_ARTICLES が唯一の出典。
// 記事を追加・修正したら、このスクリプトを実行して出力を更新する:
//     node scripts/build-articles.mjs
//
// 生成物（column-<id>.html）は手で編集しないこと。次回実行で上書きされる。

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLUMN_ARTICLES, FAQS, SITE_THEME, SITE_THEME_CLASS } from '../js/data.js';
import { SURVEY_SOURCES } from '../js/columnSurveys.js';
import { percentChart } from '../js/surveyCharts.js';
import { columnsByIds, columnCardsHtml, columnCardHtml, thumbOf } from '../js/columnCards.js';
import { fillContainer } from '../functions/_lib/htmlFill.js';
import { buildAreaPages } from './area-pages.mjs';
import { prerenderPages } from './prerender.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://photo-match.jp';
const DESC_LIMIT = 110;

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// meta description は全文ではなく冒頭を使う。長すぎると検索結果で
// 途中で切られ、かえって内容が伝わらないため。
const summarize = (text) => {
  const t = String(text).replace(/\s+/g, ' ').trim();
  return t.length <= DESC_LIMIT ? t : t.slice(0, DESC_LIMIT - 1) + '…';
};

const pageFor = (id) => `column-${id}.html`;
// 検索エンジンに伝える正規URL。Cloudflare Pages は /xxx.html を /xxx へ 308 で転送し、
// /index.html を / へ転送するため、canonical・og:url・サイトマップは拡張子なしで書く
// （.html のままだと「ページにリダイレクトがあります」「重複…正規ページとして選択されていません」になる）。
// サイト内のリンク（href="xxx.html"）はローカル確認のためそのまま。
export const canonicalUrl = (path) => `${SITE}/${String(path).replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')}`;

function relatedHtml(current) {
  // 記事ごとに選んだ関連記事（related）。なければ同じタグの記事を先に、残りは一覧の順で3本。
  const others = current.related?.length
    ? columnsByIds(current.related)
    : COLUMN_ARTICLES.filter((a) => a.id !== current.id)
      .sort((a, b) => (b.tag === current.tag) - (a.tag === current.tag) || a.priority - b.priority)
      .slice(0, 3);
  return `
  <section class="pm-wrap-narrow" style="padding:0 clamp(20px,5vw,32px)">
    <h2 data-i18n="column.related" style="font:700 17px var(--pm-font-body);margin:0 0 16px;padding-bottom:12px;border-bottom:1px solid var(--pm-border-soft)">あわせて読みたい</h2>
    <div class="pm-colgrid">${columnCardsHtml(others)}
    </div>
  </section>`;
}

// 挿し絵は記事でいちばん大きな要素（LCP）なので、最優先で読み込む（<head> の preload と fetchpriority="high"）。
// 画面が小さいときは 480px のサムネイル、それ以外は 1000px を使う。
const HERO_SIZES = '(max-width: 600px) calc(100vw - 40px), 560px';
const heroSrcset = (img) => `${thumbOf(img.src)} 480w, ${img.src} ${img.w}w`;
const heroPreload = (article) => (article.image
  ? `\n<link rel="preload" as="image" href="${article.image.src}" imagesrcset="${heroSrcset(article.image)}" imagesizes="${HERO_SIZES}" fetchpriority="high">`
  : '');

function heroHtml(article) {
  const img = article.image;
  if (!img) return '';
  const maxW = img.w / img.h < 1.2 ? '560px' : '100%';
  return `    <figure style="margin:0 auto 28px;max-width:${maxW}">
      <img data-col-image src="${img.src}" srcset="${heroSrcset(img)}" sizes="${HERO_SIZES}" alt="${esc(img.alt)}" width="${img.w}" height="${img.h}" fetchpriority="high" style="display:block;width:100%;height:auto;border-radius:16px">
    </figure>
`;
}

// 先頭行を列見出し、各行の先頭セルを行見出しとして出力する。
function comparisonTable(section, index) {
  if (!section.table) return '';
  const [header, ...rows] = section.table;
  const head = 'padding:10px 7px;text-align:left;overflow-wrap:anywhere;word-break:auto-phrase';
  // 4列以上の表は、スマホで「10,800／円」のように数字が途中で折り返さないようにする。
  const wide = header.length >= 4;
  const cell = wide ? 'padding:10px 6px;text-align:left;white-space:nowrap' : 'padding:10px 7px;text-align:left;overflow-wrap:anywhere';
  return `      <table data-col-table="${index}" aria-label="${esc(section.h)}" style="width:100%;border-spacing:0;font:${wide ? 13 : 14}px/1.6 var(--pm-font-body);font-variant-numeric:tabular-nums;margin-bottom:16px;border-radius:12px;overflow:hidden">
        <thead style="background:oklch(0.39 0.07 220);color:#fff"><tr>${header.map(v => `<th scope="col" style="${cell}">${esc(v)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(([name, ...values], i) => `<tr style="background:${i % 2 ? '#fff' : 'oklch(0.96 0.02 210)'}"><th scope="row" style="${head}">${esc(name)}</th>${values.map(v => `<td style="${cell}">${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>\n`;
}

function surveyHtml(survey) {
  const source = SURVEY_SOURCES[survey.source];
  return `
      <aside class="pm-survey" data-survey="${esc(survey.source)}">
        <div class="pm-survey-label" data-survey-label>アンケート結果</div>
        <p class="pm-survey-result">${percentChart(survey.percent)} <span data-survey-finding>${esc(survey.finding)}</span></p>
        <p class="pm-survey-meta"><span data-survey-sample>${esc(source.sample)}</span><br>
          <a href="${esc(source.url)}" data-survey-source>出典　${esc(source.name)} ↗</a>
        </p>
        <p class="pm-survey-tip"><b data-survey-tip-label>PhotoMatchのヒント</b><span data-survey-tip>${esc(survey.tip)}</span></p>
      </aside>`;
}

function render(article) {
  const url = canonicalUrl(pageFor(article.id));
  const desc = summarize(article.lead);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: desc,
    inLanguage: 'ja',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: { '@type': 'Organization', name: 'PhotoMatch' },
    publisher: {
      '@type': 'Organization',
      name: 'PhotoMatch',
      logo: { '@type': 'ImageObject', url: `${SITE}/assets/photomatch-logo-full-transparent.png` },
    },
    articleSection: article.tag,
    image: `${SITE}/${article.image?.og || article.image?.src || 'assets/og-image.jpg'}`,
  };
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'トップ', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'コラム', item: canonicalUrl('column.html') },
      { '@type': 'ListItem', position: 3, name: article.title, item: url },
    ],
  };

  return `<!DOCTYPE html>
<html lang="ja">
<!-- このファイルは scripts/build-articles.mjs が生成しています。直接編集しないでください。 -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(article.title)} | PhotoMatch</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(article.title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="PhotoMatch">
<meta property="og:locale" content="ja_JP">
<meta property="og:image" content="${SITE}/${article.image?.og || 'assets/og-image.jpg'}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">${article.image?.og ? `\n<meta property="og:image:alt" content="${esc(article.image.alt)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/photomatch-icon-transparent.png">${heroPreload(article)}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;700;900&family=Manrope:wght@500..800&family=Klee+One:wght@600&display=swap" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;700;900&family=Manrope:wght@500..800&family=Klee+One:wght@600&display=swap"></noscript>
<link rel="stylesheet" href="css/tokens.css">
<link rel="stylesheet" href="css/base.css">
<link rel="stylesheet" href="css/components.css">
<link rel="stylesheet" href="css/column-article.css">
<link rel="stylesheet" href="css/survey-charts.css">
<script type="application/ld+json">
${JSON.stringify(jsonLd, null, 2)}
</script>
<script type="application/ld+json">
${JSON.stringify(breadcrumbLd, null, 2)}
</script>
</head>
<body>

<header class="pm-header" id="pm-header"></header>

<main>
  <section class="pm-wrap-narrow" style="padding:24px clamp(20px,5vw,32px) 0">
    <a class="pm-back-link" href="column.html" data-i18n="column.backToList">← コラム一覧に戻る</a>
  </section>

  <article class="pm-wrap-narrow" data-col-article="${article.id}" style="padding:20px clamp(20px,5vw,32px) 0">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
      <span data-col-tag style="font:700 11px var(--pm-font-body);color:oklch(0.48 0.1 210);background:oklch(0.95 0.03 205);padding:4px 10px;border-radius:100px">${esc(article.tag)}</span>
      <span data-col-readmin="${article.readMin}" style="font:12px var(--pm-font-body);color:var(--pm-text-muted)">読了 約${article.readMin}分</span>
    </div>
    <h1 data-col-title style="font:700 clamp(24px,5vw,32px)/1.5 var(--pm-font-body);margin:0 0 20px">${esc(article.title)}</h1>
${heroHtml(article)}    <div data-col-lead style="font:15px/1.9 var(--pm-font-body);color:oklch(0.32 0.02 235);background:oklch(0.97 0.015 210);border-left:3px solid oklch(0.7 0.12 210);border-radius:0 12px 12px 0;padding:18px 20px;margin-bottom:36px">${esc(article.lead)}</div>
${article.sections.map((s, i) => `    <div style="margin-bottom:36px">
      <h2 data-col-h="${i}" style="font:700 19px var(--pm-font-body);margin:0 0 12px;padding-bottom:12px;border-bottom:1px solid var(--pm-border-soft)">${esc(s.h)}</h2>
${comparisonTable(s, i)}      <p data-col-b="${i}" style="font:14px/1.9 var(--pm-font-body);color:var(--pm-text-2);margin:0">${esc(s.b)}</p>${s.link ? `
      <p style="margin:12px 0 0"><a data-col-link="${i}" href="${esc(s.link.href)}" style="font:700 14px var(--pm-font-body);color:oklch(0.45 0.14 210);text-decoration:underline">${esc(s.link.text)} →</a></p>` : ''}${article.survey?.after === i ? surveyHtml(article.survey) : ''}
    </div>`).join('\n')}
  </article>

  <section style="max-width:800px;margin:48px auto 0;padding:0 clamp(20px,5vw,32px) 48px">
    <div style="background:linear-gradient(135deg, oklch(0.28 0.04 240), oklch(0.36 0.08 228));color:#fff;border-radius:20px;padding:clamp(32px,7vw,48px) clamp(24px,5vw,40px);text-align:center">
      <div style="font:700 13px var(--pm-font-body);color:oklch(0.78 0.1 200);letter-spacing:0.06em;margin-bottom:10px">READY?</div>
      <h2 data-i18n="column.cta.title" style="font:700 clamp(20px,4.5vw,26px)/1.6 var(--pm-font-body);margin:0 0 14px">その一枚、プロと45分で。</h2>
      <p data-i18n="column.cta.body" style="font:14px/1.9 var(--pm-font-body);color:oklch(0.85 0.01 220);margin:0 0 28px">名古屋・岐阜エリアの審査済みカメラマンが、アプリ映えする自然な1枚を撮影します。</p>
      <a class="pm-btn pm-btn-primary pm-btn-lg" data-i18n="column.cta.button" style="background:#fff;color:oklch(0.24 0.05 245)" href="search.html">空き枠を見てみる</a>
    </div>
  </section>
${relatedHtml(article)}
  <div style="height:80px"></div>
</main>

<footer class="pm-footer" id="pm-footer"></footer>

<script type="module" src="js/pages/column-article.js"></script>
</body>
</html>
`;
}

let count = 0;
for (const article of COLUMN_ARTICLES) {
  writeFileSync(join(ROOT, pageFor(article.id)), render(article));
  console.log(`  ${pageFor(article.id)}  ${article.title}`);
  count++;
}
console.log(`${count} 記事を生成しました。`);

// コラム一覧（column.html）の中身も静的に書き出す（JavaScript を実行しないクローラーにも記事へのリンクが見えるように）。
{
  const listPath = join(ROOT, 'column.html');
  const sorted = [...COLUMN_ARTICLES].sort((a, b) => a.priority - b.priority);
  writeFileSync(listPath, fillContainer(readFileSync(listPath, 'utf8'), 'pm-column-list', sorted.map((a) => columnCardHtml(a, { withLead: true })).join('')));
}

// エリア別ページ（nagoya.html / gifu.html）
const areaPaths = buildAreaPages(ROOT, SITE);

// ---------------------------------------------------------------
// sitemap.xml
// ---------------------------------------------------------------
// 記事が増減するたびに手で直すと必ず漏れるので、記事一覧から生成する。
// 会員向け・運営向けページ（マイページ、予約フロー、管理画面など）は
// 各HTMLで noindex にしてあるため、ここには載せない。
const STATIC_PAGES = [
  { path: '', priority: '1.0', changefreq: 'weekly' },
  { path: 'search.html', priority: '0.9', changefreq: 'weekly' },
  // monitor.html は募集を非表示にしている間は載せない（noindex。README「モニター価格」）。
  { path: 'recruit.html', priority: '0.4', changefreq: 'monthly' },
  { path: 'coordinator-recruit.html', priority: '0.4', changefreq: 'monthly' },
  { path: 'column.html', priority: '0.8', changefreq: 'weekly' },
  { path: 'meeting-points.html', priority: '0.7', changefreq: 'monthly' },
  { path: 'terms.html', priority: '0.3', changefreq: 'yearly' },
];

const today = new Date().toISOString().slice(0, 10);
const urls = [
  ...STATIC_PAGES.map((p) => ({ loc: canonicalUrl(p.path), priority: p.priority, changefreq: p.changefreq })),
  ...areaPaths.map((p) => ({ loc: canonicalUrl(p), priority: '0.9', changefreq: 'monthly' })),
  ...COLUMN_ARTICLES.map((a) => ({ loc: canonicalUrl(pageFor(a.id)), priority: '0.8', changefreq: 'monthly' })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<!-- scripts/build-articles.mjs が生成しています。直接編集しないでください。 -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
writeFileSync(join(ROOT, 'sitemap.xml'), sitemap);
console.log(`sitemap.xml を生成しました（${urls.length} URL）。`);

// ---------------------------------------------------------------
// index.html の FAQ 構造化データ
// ---------------------------------------------------------------
// FAQ本文は data.js が出典で、画面にはJavaScriptで描画している。
// 構造化データは静的に置く必要があるため、マーカーの間に差し込む。
const FAQ_BEGIN = '<!-- BEGIN generated:faq-jsonld -->';
const FAQ_END = '<!-- END generated:faq-jsonld -->';

const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

const indexPath = join(ROOT, 'index.html');
const indexHtml = readFileSync(indexPath, 'utf8');
const begin = indexHtml.indexOf(FAQ_BEGIN);
const end = indexHtml.indexOf(FAQ_END);
if (begin === -1 || end === -1) {
  console.error('index.html に FAQ 構造化データのマーカーが見つかりません。スキップしました。');
} else {
  const block = `${FAQ_BEGIN}\n<script type="application/ld+json">\n${JSON.stringify(faqLd, null, 2)}\n</script>\n${FAQ_END}`;
  writeFileSync(indexPath, indexHtml.slice(0, begin) + block + indexHtml.slice(end + FAQ_END.length));
  console.log(`index.html に FAQ 構造化データを差し込みました（${FAQS.length} 問）。`);
}

// トップページ・集合場所の中身と構造化データを静的なHTMLにも書き出す（AI検索・検索エンジン向け。scripts/prerender.mjs）。
prerenderPages(ROOT, SITE);

// 季節デザイン（js/data.js の SITE_THEME）：トップページの <html> に class を付け外しする。
// HTML に直接書くので、読み込み時に通常デザインが一瞬見えることはない。
{
  const themeClass = (SITE_THEME && SITE_THEME_CLASS[SITE_THEME]) || '';
  const html = readFileSync(indexPath, 'utf8');
  const next = html.replace(/<html lang="ja"[^>]*>/, themeClass ? `<html lang="ja" class="${themeClass}">` : '<html lang="ja">');
  if (next !== html) writeFileSync(indexPath, next);
  console.log(themeClass ? `季節デザイン：${SITE_THEME}（${themeClass}）` : '季節デザイン：なし（通常）');
}

// 生成したページにも CSS/JS のバージョン（?v=…）と import map を付ける。
await import('./stamp-assets.mjs');
