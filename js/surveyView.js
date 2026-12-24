// 撮影後のアンケートの回答を見る（カメラマンの管理画面・運営画面）。質問と選択肢は js/data.js の SURVEYS。
import { SURVEYS, surveyAnswerText } from './data.js';
import { escapeHtml } from './util.js';

const KIND_LABEL = { delivery: '撮影についてのアンケート（納品後）', day30: '写真を使ってみてのアンケート（撮影から30日後）' };

// 1つのアンケートの回答（質問：答え の一覧）。答えのない質問は出さない。
export function surveyAnswersHtml(kind, row) {
  const def = SURVEYS[kind];
  if (!def || !row) return '';
  const items = def.questions.map((q) => {
    const text = surveyAnswerText(kind, q, row.answers ? row.answers[q.id] : null);
    return text ? `<div style="display:grid;gap:2px"><span style="font:11px var(--pm-font-body);color:var(--pm-text-muted)">${escapeHtml(q.label)}</span><span style="font:13px/1.7 var(--pm-font-body);color:oklch(0.3 0.02 240);white-space:pre-wrap">${escapeHtml(text)}</span></div>` : '';
  }).filter(Boolean);
  return `<div style="display:grid;gap:8px">${items.join('')}</div>`;
}

// 予約カードに入れる、折りたたみの「お客様アンケート」。回答がなければ ''。
export function surveyDetailsHtml(surveys) {
  if (!surveys) return '';
  const kinds = ['delivery', 'day30'].filter((k) => surveys[k]);
  if (!kinds.length) return '';
  const head = (() => {
    const d = surveys.delivery && surveys.delivery.answers;
    return d && d.overall ? `（満足度 ${'★'.repeat(d.overall)}${'☆'.repeat(5 - d.overall)}）` : '';
  })();
  return `<details style="margin-top:12px;padding:10px 14px;border-radius:12px;background:oklch(0.975 0.012 210)">
    <summary style="cursor:pointer;font:700 13px var(--pm-font-body);color:oklch(0.38 0.08 225)">お客様アンケート${head}</summary>
    ${kinds.map((k) => `<div style="margin-top:12px"><div style="font:700 12px var(--pm-font-body);color:oklch(0.4 0.03 235);margin-bottom:8px">${KIND_LABEL[k]}</div>${surveyAnswersHtml(k, surveys[k])}</div>`).join('')}
  </details>`;
}
