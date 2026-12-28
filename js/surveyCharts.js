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

// ツヴァイ会員全体の重視度と、女性会員が最も重視した項目の上位3つ。
export function photoSurveyHtml(area, en = false) {
  const source = area ? SURVEY_SOURCES.zweiWomen : SURVEY_SOURCES.zweiAll;
  const title = area
    ? (en ? 'What matters most to women in a profile photo?' : '女性が写真で最も重視するのは？')
    : (en ? 'How many members value photos when looking for a spouse?' : '婚活でプロフィール写真を重視する人は？');
  const note = area
    ? (en ? 'The three most popular answers from women at ZWEI across Japan, ranked by what mattered most in a potential partner’s photo.' : '全国のツヴァイ女性会員が、相手の婚活写真で最も重視すると答えた項目の上位3つです。')
    : (en ? 'ZWEI members who said a profile photo matters when choosing a potential marriage partner.' : '結婚相談所ツヴァイの会員に、相手を選ぶ際にプロフィール写真を重視するかを聞きました。');
  const charts = area
    ? [
        ['31.1', en ? 'Overall feel' : '雰囲気の良さ'],
        ['27.6', en ? 'Face I like' : '好みの顔'],
        ['11.5', en ? 'Expression' : '表情の良さ'],
      ].map(([value, label]) => percentChart(value, label, 'bar')).join('')
    : percentChart('92.2');
  return `<aside class="pm-photo-survey${area ? ' is-area' : ''}">
    <div class="pm-photo-question">
      <span class="pm-photo-kicker"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 15V9m6 6V3m6 12V6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
      ${en ? 'ZWEI member survey' : 'ツヴァイ会員アンケート'}</span>
      <h3>${title}</h3><p>${note}</p>
    </div>
    <div class="pm-photo-charts">${charts}</div>
    <p class="pm-photo-source">
      ${en ? source.sampleEn : source.sample}
      <a href="${source.url}">${en ? 'Source · ' + source.nameEn : '出典　' + source.name} ↗</a>
    </p>
  </aside>`;
}
