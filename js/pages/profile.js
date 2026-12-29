import { mountLayout } from '../layout.js';
import { trackEvent } from '../analytics.js';
import { getPhotographer, getPlans, getReviews, isBookable } from '../repo.js';
import { t } from '../i18n.js';
import { hasRating } from '../util.js';
import {
  profileTitle, profileDescription, profileHeaderHtml, profileBioText, profilePriceCommentText, profileRatingLineHtml,
  profilePausedHtml, profilePlansHtml, profileReviewsHtml,
} from '../photographerHtml.js';

mountLayout();

const params = new URLSearchParams(location.search);
// カメラマンの指定がないときは、カメラマン一覧へ（以前はサンプルのカメラマン p1 を出していた）。
const id = params.get('id');
if (!id) { location.replace('search.html'); throw new Error('no photographer id'); }
// 一覧へ戻って別のカメラマンを選んでも、選んだプランを引き継ぐ。
if (params.get('plan')) document.querySelector('.pm-back-link').href = `search.html?plan=${encodeURIComponent(params.get('plan'))}`;

// 中身はサーバー（functions/profile.js）でも入れて返している（JavaScript を実行しない AI 検索・検索エンジン向け）。
// ここでは同じ HTML（js/photographerHtml.js）で描き直し、予約ボタンなどの動きを付ける。
(async () => {
  try {
    const [photographer, plans, reviews] = await Promise.all([
      getPhotographer(id), getPlans(id), getReviews(id),
    ]);

    document.getElementById('pm-loading').remove();
    const profileEl = document.getElementById('pm-profile');
    profileEl.style.display = 'flex';

    // 検索結果・SNS共有用に、カメラマンごとのタイトル・説明文・正規URLを付ける（サーバーで付いていれば重ねない）。
    document.title = profileTitle(photographer);
    const desc = profileDescription(photographer);
    if (desc) document.querySelector('meta[name="description"]')?.setAttribute('content', desc);
    if (!document.querySelector('link[rel="canonical"]')) {
      const canonical = document.createElement('link');
      canonical.rel = 'canonical';
      // Cloudflare Pages は /profile.html を /profile へ転送するので、正規URLは拡張子なし。
      canonical.href = `https://photo-match.jp/profile?id=${encodeURIComponent(id)}`;
      document.head.appendChild(canonical);
    }

    document.getElementById('pm-header-block').innerHTML = profileHeaderHtml(photographer);
    document.getElementById('pm-bio').textContent = profileBioText(photographer);
    document.getElementById('pm-price-comment').textContent = profilePriceCommentText(photographer);
    if (hasRating(photographer)) {
      document.getElementById('pm-rating-line').innerHTML = profileRatingLineHtml(photographer);
    } else {
      document.getElementById('pm-rating-line').remove();
    }

    if (!isBookable(photographer)) {
      const bookBtn = document.getElementById('pm-book-btn');
      bookBtn.outerHTML = `<div class="pm-note-box" style="margin-bottom:10px">${t('profile.paused')}</div>`;
      document.getElementById('pm-plans').innerHTML = profilePausedHtml();
    } else {
      // A plan chosen on the top page (?plan=名前) goes straight to that plan.
      const wanted = plans.findIndex((pl) => pl.name === params.get('plan'));
      document.getElementById('pm-book-btn').href = `booking.html?id=${photographer.id}${wanted >= 0 ? `&plan=${wanted}` : ''}`;
      // アクセス解析：予約できるカメラマンのページを見た（離脱の把握用）。
      trackEvent('view_item', { items: [{ item_id: String(photographer.id), item_category: 'photographer' }] });
      document.getElementById('pm-plans').innerHTML = profilePlansHtml(photographer, plans, params.get('plan'));
    }

    document.getElementById('pm-reviews-section').hidden = reviews.length === 0;
    document.getElementById('pm-reviews').innerHTML = profileReviewsHtml(reviews);
  } catch (err) {
    document.getElementById('pm-loading').textContent = t('profile.loadError');
    console.error(err);
  }
})();
