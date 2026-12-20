// 集合場所のページ（meeting-points.html）のカード。画面（js/pages/meeting-points.js）と、
// 静的な HTML への書き出し（scripts/prerender.mjs）で同じものを使う。DOM には触らない。
import { t, tf, L } from './i18n.js';
import { MEETING_POINTS, seasonalMeetingList, mapUrlFor, upcomingSeasonChange } from './data.js';
import { seasonalBadgeHtml, seasonNextHtml } from './topSections.js';
import { escapeHtml } from './util.js';

const mapEmbed = (query, title, height) => `<iframe title="${escapeHtml(title)}" src="https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed" width="100%" height="${height}" style="border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;

// 季節で集合場所が変わるエリア（名古屋・岐阜）は、季節ごとに集合場所と地図を並べ、今の季節に印を付ける。
function seasonalHtml(mp, nowSeason) {
  // 季節の変わり目は、次の季節の集合場所も知らせる（nowSeason が null の静的な書き出しでは出さない）。
  const upcoming = nowSeason ? upcomingSeasonChange() : null;
  const next = upcoming && seasonalMeetingList(mp).find((s) => s.season === upcoming.season.key);
  return `
      <div class="pm-seasonal pm-seasonal-inner">
      <div class="pm-seasonal-head">${seasonalBadgeHtml('season')}</div>
      <p style="font:14px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 12px">${t('meeting.seasonalLead')}</p>
      ${next ? seasonNextHtml('meeting', [{ name: L(next, 'detail') }]) : ''}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px">
        ${seasonalMeetingList(mp).map((s) => `
        <div class="pm-meet-season${s.season === nowSeason ? ' is-now' : ''}" data-season="${s.season}" style="border:1px solid var(--pm-border);border-radius:14px;overflow:hidden;background:#fff">
          <div style="padding:12px 14px">
            <div style="font:700 14px/1.6 var(--pm-font-body);color:var(--pm-text-2)">${escapeHtml(L(s, 'label'))}（${escapeHtml(L(s, 'range'))}）${s.season === nowSeason ? ` <span class="pm-badge">${t('meeting.now')}</span>` : ''}</div>
            <div style="font:14px/1.7 var(--pm-font-body);color:var(--pm-text-2)">${escapeHtml(L(s, 'detail'))}</div>
            <a href="${mapUrlFor(s)}" target="_blank" rel="noopener noreferrer" style="font:700 12px var(--pm-font-body);color:oklch(0.45 0.14 210);white-space:nowrap">${t('meeting.openMap')} ↗</a>
          </div>
          ${mapEmbed(s.mapQuery, `${L(s, 'label')}：${L(s, 'detail')}`, 180)}
        </div>`).join('')}
      </div>
      </div>`;
}

// nowSeason が null（静的な書き出し用）のときは「いまの季節」の印を付けない。
export function meetingPointCardHtml(mp, nowSeason) {
  return `
  <div class="pm-card" style="overflow:hidden">
    <div style="padding:20px 24px ${mp.seasonal ? '22px' : '16px'}">
      <h2 style="font:700 17px var(--pm-font-body);margin:0 0 6px">${tf('meeting.areaTitle', { label: L(mp, 'label') })}</h2>
      ${mp.seasonal ? seasonalHtml(mp, nowSeason) : `<p style="font:14px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0">${L(mp, 'detail')}</p>`}
      ${mp.evening ? `<p class="pm-evening-note">${seasonalBadgeHtml('time')}<span>${L(mp, 'evening')}</span></p>` : ''}
    </div>
    ${mp.seasonal ? '' : mapEmbed(mp.mapQuery, L(mp, 'detail'), 220)}
  </div>`;
}

export const meetingPointsHtml = (nowSeason) => MEETING_POINTS.map((mp) => meetingPointCardHtml(mp, nowSeason)).join('');
