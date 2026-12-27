// 静的HTMLにも確定値を出す。アニメーション中も読み上げ用の数字は変えない。
import { SURVEY_SOURCES } from './columnSurveys.js';

export function percentChart(percent, label = '', type = 'ring') {
  const value = String(percent);
  if (!/^\d+(\.\d+)?$/.test(value) || Number(value) > 100) throw new Error('Invalid survey percentage');
  const graphic = type === 'ring' ? `<svg viewBox="0 0 120 120" aria-hidden="true" fill="none">
      <circle cx="60" cy="60" r="57" stroke="currentColor" opacity=".32" pathLength="100" stroke-dasharray=".35 2.15" stroke-width="2.5"/>
      <circle cx="60" cy="60" r="48" stroke="currentColor" opacity=".11" stroke-width="9"/>
      <circle class="pm-chart-arc" cx="60" cy="60" r="48" stroke="currentColor" stroke-width="9" transform="rotate(-90 60 60)" pathLength="100"/>
      <circle class="pm-chart-dot" cx="60" cy="12" r="3.6" fill="white" stroke="currentColor" stroke-width="2.5"/>
    </svg>` : '<span class="pm-chart-track" aria-hidden="true"></span>';
  return `<span class="pm-chart pm-chart-${type}" data-chart="${value}" style="--share:${value}">
    ${label ? `<span class="pm-chart-label">${label}</span>` : ''}${graphic}
    <span class="pm-visually-hidden">${value}%</span>
    <strong aria-hidden="true"><span data-chart-number>${value}</span><small>%</small></strong>
  </span>`;
}

// ワクワクメール「プロフィール写真に関する意識調査」Q1（2項目の合計）・Q6（単一回答）。
export function photoSurveyHtml(area, en = false) {
  const source = SURVEY_SOURCES.photos;
  const [women, men] = area ? [47, 49] : [69, 64];
  const type = area ? 'bar' : 'ring';
  const title = area
    ? (en ? 'What matters most in a profile photo?' : '写真で一番重視するのは？')
    : (en ? 'How much do profile photos matter?' : 'プロフィール写真を重視する人は？');
  const note = area
    ? (en ? 'The overall impression was the top choice for both women and men when viewing a photo of the opposite sex.' : '異性の写真で「全体の雰囲気」を選んだ割合です。男女ともに最多でした。')
    : (en ? 'The share of respondents who considered profile photos fairly or very important.' : '「ある程度重視する」「かなり重視する」と答えた人の割合です。');
  return `<aside class="pm-photo-survey${area ? ' is-area' : ''}">
    <div class="pm-photo-question">
      <span class="pm-photo-kicker"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 15V9m6 6V3m6 12V6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
      ${en ? 'External survey of 6,981 users' : '外部アンケート調査｜回答者6,981人'}</span>
      <h3>${title}</h3><p>${note}</p>
    </div>
    <div class="pm-photo-charts">
      ${percentChart(women, en ? 'Women' : '女性', type)}
      ${percentChart(men, en ? 'Men' : '男性', type)}
    </div>
    <p class="pm-photo-source">
      ${en ? 'Jan 2026 · Wakuwaku Mail users aged 20–49 (1,136 women, 5,845 men)' : '2026年1月 · ワクワクメールを利用する20〜40代の女性1,136人・男性5,845人'}
      <a href="${source.url}">${en ? 'Source · Wakuwaku Mail' : '出典　ワクワクメール調べ'} ↗</a>
    </p>
  </aside>`;
}
