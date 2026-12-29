// GET /profile?id=…（profile.html）
// カメラマンのページは、中身をブラウザの JavaScript で描いている。JavaScript を実行しない AI 検索・
// 検索エンジンのクローラーにも読めるよう、ここで同じ HTML（js/photographerHtml.js）を入れて返す。
// タイトル・説明文・正規URL・構造化データ（Person）も付ける。画面では読み込み後に JavaScript が
// 同じ HTML で描き直すので、見た目は変わらない。データが取れないなど何かあれば、元のページをそのまま返す。
// 運営が非公開にしている（is_visible が false の）カメラマンのページは、中身を入れずに noindex にする。
import { getPublicPhotographer, getPublicPlans, getPublicReviews } from './_lib/publicData.js';
import { fillContainer, addAttr, removeAttr, escapeAttr } from './_lib/htmlFill.js';
import {
  isBookablePhotographer, profileTitle, profileDescription, profileHeaderHtml, profileBioText, profilePriceCommentText,
  profileRatingLineHtml, profilePausedHtml, profilePlansHtml, profileReviewsHtml, instagramUrl,
} from '../js/photographerHtml.js';
import { areaText } from '../js/i18n.js';
import { hasRating, escapeHtml, safePhotoUrl } from '../js/util.js';

const SITE = 'https://photo-match.jp';

export function profileLd(p, url) {
  const photo = safePhotoUrl(p.photo_url);
  const ig = instagramUrl(p.instagram);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    jobTitle: 'マッチングアプリ用プロフィール写真のカメラマン',
    description: profileDescription(p) || undefined,
    url,
    ...(photo ? { image: photo.startsWith('http') ? photo : `${SITE}/${photo}` } : {}),
    ...(ig ? { sameAs: [ig] } : {}),
    ...(p.area ? { areaServed: areaText(p.area) } : {}),
    worksFor: { '@type': 'LocalBusiness', '@id': `${SITE}/#business`, name: 'PhotoMatch' },
  };
}

// 取ってきたデータで profile.html を埋める（テストしやすいように、取得とは分けてある）。
export function renderProfilePage(html, p, plans, reviews, planName = null) {
  const url = `${SITE}/profile?id=${encodeURIComponent(p.id)}`;
  if (p.is_visible === false) {
    return html.replace('</head>', '<meta name="robots" content="noindex">\n</head>');
  }
  let out = html;
  out = out.replace(/<title([^>]*)>[^<]*<\/title>/, (_, attrs) => `<title${attrs}>${escapeHtml(profileTitle(p))}</title>`);
  out = out.replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeAttr(profileTitle(p))}$2`);
  const desc = profileDescription(p);
  if (desc) {
    out = out.replace(/(<meta name="description" content=")[^"]*(")/, `$1${escapeAttr(desc)}$2`);
    out = out.replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${escapeAttr(desc)}$2`);
  }
  const ld = JSON.stringify(profileLd(p, url)).replace(/</g, '\\u003c');
  out = out.replace('</head>', `<link rel="canonical" href="${escapeAttr(url)}">\n<script type="application/ld+json">${ld}</script>\n</head>`);
  out = addAttr(out, 'pm-loading', 'hidden');
  out = fillContainer(out, 'pm-header-block', profileHeaderHtml(p));
  out = fillContainer(out, 'pm-bio', escapeHtml(profileBioText(p)));
  out = fillContainer(out, 'pm-price-comment', escapeHtml(profilePriceCommentText(p)));
  if (hasRating(p)) out = fillContainer(out, 'pm-rating-line', profileRatingLineHtml(p));
  out = fillContainer(out, 'pm-plans', isBookablePhotographer(p) ? profilePlansHtml(p, plans, planName) : profilePausedHtml());
  if (reviews.length) {
    out = removeAttr(out, 'pm-reviews-section', 'hidden');
    out = fillContainer(out, 'pm-reviews', profileReviewsHtml(reviews));
  }
  return out;
}

export async function onRequestGet(context) {
  const res = await context.next();
  const query = new URL(context.request.url).searchParams;
  const id = query.get('id');
  if (!id || res.status !== 200 || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  const original = await res.text();
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  try {
    const p = await getPublicPhotographer(id);
    if (!p) return new Response(original, { status: 200, headers });
    const [plans, reviews] = await Promise.all([getPublicPlans(id), getPublicReviews(id)]);
    return new Response(renderProfilePage(original, p, plans, reviews, query.get('plan')), { status: 200, headers });
  } catch (err) {
    console.error('profile prerender failed', err);
    return new Response(original, { status: 200, headers });
  }
}
