// 生成済みのエリア別ページ（nagoya.html / gifu.html。scripts/area-pages.mjs）用。
// 本文は静的HTMLなので、共通ヘッダー／フッターを差し込み、今の季節のスポットに印を付ける。
// 「そのエリアのカメラマン」はサーバー（functions/nagoya.js・gifu.js）でも入れているが、
// ここで最新の一覧を読み直して同じカード（js/photographerHtml.js）で描き直す。
import { mountLayout } from '../layout.js';
import { seasonForMonth, jstDateIso, HIDDEN_AREAS } from '../data.js';
import { listPhotographers } from '../repo.js';
import { photographerCardHtml } from '../photographerHtml.js';

mountLayout();

const now = seasonForMonth(Number(jstDateIso().slice(5, 7))).key;
document.querySelectorAll(`.pm-loc-card[data-season="${now}"]`).forEach((card) => {
  card.classList.add('is-now');
  const row = card.querySelector('.pm-loc-season')?.parentElement;
  if (row) row.insertAdjacentHTML('beforeend', '<span class="pm-loc-now">今の季節</span>');
});

const grid = document.getElementById('pm-area-photographers');
if (grid) {
  listPhotographers().then((all) => {
    const mine = all.filter((p) => p.area === grid.dataset.area && !HIDDEN_AREAS.includes(p.area));
    const section = document.getElementById('pm-area-photographers-section');
    if (!mine.length) { section.hidden = true; return; }
    grid.innerHTML = mine.map((p) => photographerCardHtml(p)).join('');
    section.hidden = false;
  }).catch((err) => console.error(err)); // 読めなければ、サーバーが入れた内容のまま
}
