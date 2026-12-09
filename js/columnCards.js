// コラムへのリンクカード（挿し絵のサムネイルつき）。トップページ・コラム一覧・記事末尾の
// 「あわせて読みたい」・エリアページで同じものを使う。DOM に触らないので Node（書き出し）でも動く。
//
// data-col-card / data-col-title / data-col-tag / data-col-readmin は、記事ページで英語表示に
// 切り替えるとき（js/pages/column-article.js）の目印。
import { COLUMN_ARTICLES } from './data.js';
import { getLang } from './i18n.js';
import { tagText, readMinText } from './i18n/columns.js';
import { COLUMN_EN } from './i18n/columns-en.js';
import { escapeHtml } from './util.js';

export const thumbOf = (src) => String(src).replace(/\.(webp|jpe?g)$/, '-thumb.webp');

const byId = (id) => COLUMN_ARTICLES.find((a) => a.id === id);
const textOf = (a, field) => (getLang() === 'en' && COLUMN_EN[a.id]?.[field]) || a[field];

// ids の順に記事を返す（存在しない id は飛ばす）。
export const columnsByIds = (ids) => ids.map(byId).filter(Boolean);

// サムネイルつきの小さなカード。スマホは「画像左・文字右」の横並び、広い画面では縦並び（CSS: .pm-colcard）。
// withLead: リード文も出す（コラム一覧用）。
export function columnCardHtml(a, { withLead = false } = {}) {
  const en = getLang() === 'en';
  const tag = en ? tagText(a.tag) : a.tag;
  const readMin = en ? readMinText(a.readMin) : `読了 約${a.readMin}分`;
  // カードは小さく表示するので、480px のサムネイル（scripts/make-webp.sh が作る column-<id>-thumb.webp）を使う。
  const img = a.image
    ? `<img class="pm-colcard-img" src="${escapeHtml(thumbOf(a.image.src))}" alt="" width="480" height="480" loading="lazy" decoding="async">`
    : '';
  return `
  <a href="column-${a.id}.html" data-col-card="${a.id}" class="pm-card pm-colcard${withLead ? ' has-lead' : ''}">
    ${img}<div class="pm-colcard-body">
      <div class="pm-colcard-meta"><span data-col-tag class="pm-colcard-tag">${escapeHtml(tag)}</span><span data-col-readmin="${a.readMin}">${escapeHtml(readMin)}</span></div>
      <div data-col-title class="pm-colcard-title">${escapeHtml(textOf(a, 'title'))}</div>${withLead ? `
      <p class="pm-colcard-lead">${escapeHtml(textOf(a, 'lead'))}</p>` : ''}
    </div>
  </a>`;
}

export const columnCardsHtml = (articles, opts) => articles.map((a) => columnCardHtml(a, opts)).join('');
