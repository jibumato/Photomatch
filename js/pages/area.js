// 生成済みのエリア別ページ（nagoya.html / gifu.html。scripts/area-pages.mjs）用。
// 本文は静的HTMLなので、共通ヘッダー／フッターを差し込み、今の季節のスポットに印を付ける。
// 「そのエリアのカメラマン」はサーバー（functions/nagoya.js・gifu.js）でも入れているが、
// ここで最新の一覧を読み直して同じカード（js/photographerHtml.js）で描き直す。
import { mountLayout } from '../layout.js';
import { getLang } from '../i18n.js';
import { photoSurveyHtml } from '../surveyCharts.js';
import { seasonForMonth, jstDateIso, HIDDEN_AREAS, SEASONAL_LOCATIONS, MEETING_POINTS, seasonalMeetingList, upcomingSeasonChange } from '../data.js';
import { seasonNoteHtml, nextSeasonSpotNames } from '../topSections.js';
import { trackPricing } from '../analytics.js';
import { initHoursCompare } from '../hoursCompare.js';
import { listPhotographers } from '../repo.js';
import { photographerCardHtml } from '../photographerHtml.js';

mountLayout();
trackPricing();
initHoursCompare();
if (getLang() === 'en') document.getElementById('pm-photo-survey').innerHTML = photoSurveyHtml(true, true);

const now = seasonForMonth(Number(jstDateIso().slice(5, 7))).key;
document.querySelectorAll(`.pm-loc-card[data-season="${now}"]`).forEach((card) => {
  card.classList.add('is-now');
  const row = card.querySelector('.pm-loc-season')?.parentElement;
  if (row) row.insertAdjacentHTML('beforeend', '<span class="pm-loc-now">今の季節</span>');
});

// 季節の最後の月だけ、次の季節のスポットと集合場所を文章で一行知らせる。
const spotNext = document.getElementById('pm-area-next');
const areaLoc = spotNext && SEASONAL_LOCATIONS.find((l) => l.key === spotNext.dataset.areaKey);
if (areaLoc) spotNext.innerHTML = seasonNoteHtml('spots', nextSeasonSpotNames(areaLoc));
const meetNext = document.getElementById('pm-area-meet-next');
const upcoming = upcomingSeasonChange();
if (meetNext && upcoming) {
  const loc = SEASONAL_LOCATIONS.find((l) => l.key === meetNext.dataset.areaKey);
  const mp = loc && MEETING_POINTS.find((m) => m.label === loc.label && m.seasonal);
  const next = mp && seasonalMeetingList(mp).find((s) => s.season === upcoming.season.key);
  if (next) meetNext.innerHTML = seasonNoteHtml('meeting', [next.detail]);
}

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
