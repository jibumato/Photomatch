// 撮影後のアンケート（マイページ）。質問は js/data.js の SURVEYS。回答は surveys テーブルに、選択肢の key で残す。
// 回答できる予約（納品済み・キャンセルでない）は DB でも確かめる。回答のあとは、評価にかかわらず全員に
// Google の口コミもお願いする（評価の高い人だけに頼むのは Google の規約違反になるため）。
import './i18n/mypage.js';
import { t, tf, getLang } from './i18n.js';
import { saveSurvey } from './repo.js';
import { escapeHtml } from './util.js';
import { SURVEYS, SURVEY_RATING_LABELS, GOOGLE_REVIEW_URL } from './data.js';

const L = (o, k) => (getLang() === 'en' && o[`${k}En`]) || o[k] || '';
const RATING_EN = ['Very unhappy', 'Unhappy', 'Okay', 'Happy', 'Very happy'];

export function mountSurveyModal(container) {
  container.innerHTML = `
  <div class="pm-modal-overlay" id="survey-overlay">
    <div class="pm-modal-backdrop" id="survey-backdrop"></div>
    <div class="pm-modal-sheet pm-sheet-modal" role="dialog" aria-modal="true" aria-labelledby="survey-title">
      <div class="pm-modal-head">
        <div style="min-width:0">
          <div id="survey-title" style="font:700 16px var(--pm-font-body);color:oklch(0.24 0.02 245)"></div>
          <div id="survey-booking-label" style="font:11px var(--pm-font-body);color:var(--pm-text-3)"></div>
        </div>
        <button class="pm-modal-close" id="survey-close" aria-label="${t('survey.close')}">×</button>
      </div>
      <div class="pm-sheet-body" id="survey-body"></div>
      <div class="pm-sheet-foot" id="survey-foot">
        <button class="pm-btn" id="survey-save" style="flex:1;background:var(--pm-brand-grad-soft);border:none;border-radius:100px;padding:13px;font:700 14px var(--pm-font-body);color:#fff">${t('survey.submit')}</button>
      </div>
    </div>
  </div>`;

  const $ = (id) => container.querySelector('#' + id);
  const overlay = $('survey-overlay');
  const body = $('survey-body');
  let current = null; // { booking, kind, onSaved }
  let answers = {};

  const chip = (active) => `padding:9px 14px;border-radius:100px;border:1px solid ${active ? 'transparent' : 'var(--pm-border)'};background:${active ? 'var(--pm-brand-grad)' : '#fff'};color:${active ? '#fff' : 'oklch(0.32 0.02 240)'};font:${active ? 700 : 600} 13px var(--pm-font-body);cursor:pointer`;

  function questionHtml(q) {
    const label = `<div style="font:700 14px/1.6 var(--pm-font-body);color:oklch(0.28 0.02 240);margin-bottom:10px">${escapeHtml(L(q, 'label'))}${q.required ? ` <span class="pm-req">${t('survey.required')}</span>` : ''}</div>`;
    const v = answers[q.id];
    if (q.type === 'rating') {
      const names = getLang() === 'en' ? RATING_EN : SURVEY_RATING_LABELS;
      return `<div>${label}<div role="radiogroup" style="display:flex;gap:4px">${[1, 2, 3, 4, 5].map((n) => `<button type="button" role="radio" aria-checked="${v === n}" aria-label="${n}（${escapeHtml(names[n - 1])}）" data-q="${q.id}" data-v="${n}" class="sv-pick" style="background:none;border:none;padding:2px;cursor:pointer;font:30px/1 var(--pm-font-body);color:${v >= n ? 'var(--pm-star)' : 'oklch(0.88 0.01 220)'}">★</button>`).join('')}</div>
        <div style="font:12px var(--pm-font-body);color:var(--pm-text-3);min-height:18px">${v ? escapeHtml(names[v - 1]) : ''}</div></div>`;
    }
    if (q.type === 'scale10') {
      return `<div>${label}<div role="radiogroup" style="display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px">${Array.from({ length: 11 }, (_, n) => `<button type="button" role="radio" aria-checked="${v === n}" data-q="${q.id}" data-v="${n}" class="sv-pick" style="${chip(v === n)};padding:8px 0;font-family:var(--pm-font-num)">${n}</button>`).join('')}</div>
        <div style="display:flex;justify-content:space-between;font:11px var(--pm-font-body);color:var(--pm-text-3);margin-top:4px"><span>${escapeHtml(L(q, 'minLabel'))}</span><span>${escapeHtml(L(q, 'maxLabel'))}</span></div></div>`;
    }
    if (q.type === 'single' || q.type === 'multi') {
      return `<div>${label}<div style="display:flex;gap:8px;flex-wrap:wrap">${q.options.map((o) => {
        const on = q.type === 'multi' ? Array.isArray(v) && v.includes(o.key) : v === o.key;
        return `<button type="button" data-q="${q.id}" data-v="${o.key}" data-kind="${q.type}" class="sv-pick" aria-pressed="${on}" style="${chip(on)}">${escapeHtml(L(o, 'label'))}</button>`;
      }).join('')}</div></div>`;
    }
    if (q.type === 'number') {
      return `<div>${label}<div style="display:flex;align-items:center;gap:8px"><input class="pm-input sv-num" data-q="${q.id}" type="number" inputmode="numeric" min="0" max="999" value="${v ?? ''}" style="width:110px"><span style="font:13px var(--pm-font-body);color:var(--pm-text-3)">${t('survey.numberUnit')}</span></div></div>`;
    }
    return `<div>${label}<textarea class="pm-textarea sv-text" data-q="${q.id}" rows="3" maxlength="1000" placeholder="${escapeHtml(L(q, 'placeholder'))}">${escapeHtml(v || '')}</textarea></div>`;
  }

  function render() {
    const def = SURVEYS[current.kind];
    body.innerHTML = `
      <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 20px">${escapeHtml(L(def, 'lead'))}</p>
      <div style="display:flex;flex-direction:column;gap:24px">${def.questions.map(questionHtml).join('')}</div>
      <p style="font:12px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:22px 0 0;padding:12px 14px;background:oklch(0.97 0.015 210);border-radius:12px">${t('survey.notice')}</p>
      <div class="pm-error-text" id="survey-error" style="display:none;margin-top:10px"></div>`;
    body.querySelectorAll('.sv-pick').forEach((el) => el.addEventListener('click', () => {
      const q = SURVEYS[current.kind].questions.find((x) => x.id === el.dataset.q);
      const raw = el.dataset.v;
      if (q.type === 'multi') {
        const list = Array.isArray(answers[q.id]) ? [...answers[q.id]] : [];
        answers[q.id] = list.includes(raw) ? list.filter((x) => x !== raw) : [...list, raw];
      } else {
        answers[q.id] = q.type === 'rating' || q.type === 'scale10' ? Number(raw) : raw;
      }
      const top = body.scrollTop;
      render();
      body.scrollTop = top;
    }));
    body.querySelectorAll('.sv-num').forEach((el) => el.addEventListener('input', () => {
      const n = el.value === '' ? null : Math.max(0, Math.min(999, Math.round(Number(el.value))));
      if (n == null || Number.isNaN(n)) delete answers[el.dataset.q]; else answers[el.dataset.q] = n;
    }));
    body.querySelectorAll('.sv-text').forEach((el) => el.addEventListener('input', () => { answers[el.dataset.q] = el.value; }));
  }

  function renderThanks() {
    body.innerHTML = `
      <div style="text-align:center;padding:20px 4px">
        <div style="display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;background:var(--pm-brand-grad);color:#fff;margin-bottom:12px"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></div>
        <div style="font:700 17px var(--pm-font-body);margin-bottom:8px">${t('survey.thanksTitle')}</div>
        <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 18px">${t('survey.thanksBody')}</p>
        ${GOOGLE_REVIEW_URL ? `<p style="font:13px/1.8 var(--pm-font-body);color:oklch(0.32 0.02 240);margin:0 0 12px">${t('survey.googleAsk')}</p>
        <a class="pm-btn pm-btn-outline" href="${GOOGLE_REVIEW_URL}" target="_blank" rel="noopener noreferrer">${t('survey.googleBtn')} ↗</a>` : ''}
      </div>`;
    $('survey-foot').innerHTML = `<button class="pm-btn" id="survey-done" style="flex:1;background:#fff;border:1px solid var(--pm-border);border-radius:100px;padding:13px;font:700 14px var(--pm-font-body)">${t('survey.close')}</button>`;
    $('survey-done').addEventListener('click', close);
  }

  function close() { overlay.classList.remove('is-open'); }
  $('survey-close').addEventListener('click', close);
  $('survey-backdrop').addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay.classList.contains('is-open')) close(); });

  async function submit() {
    const def = SURVEYS[current.kind];
    const missing = def.questions.filter((q) => q.required && (answers[q.id] == null || answers[q.id] === '')).map((q) => L(q, 'label'));
    const err = $('survey-error');
    if (missing.length) { err.textContent = tf('survey.requiredError', { list: missing.join(' / ') }); err.style.display = 'block'; return; }
    const btn = $('survey-save');
    btn.disabled = true;
    btn.textContent = t('survey.saving');
    try {
      const clean = Object.fromEntries(Object.entries(answers).filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length)));
      await saveSurvey(current.booking.id, current.kind, clean);
      renderThanks();
      if (current.onSaved) current.onSaved();
    } catch (e) {
      console.error(e);
      err.textContent = t('survey.failed');
      err.style.display = 'block';
      btn.disabled = false;
      btn.textContent = t('survey.submit');
    }
  }

  return {
    open(booking, kind, existing, onSaved) {
      current = { booking, kind, onSaved };
      answers = existing && existing.answers ? { ...existing.answers } : {};
      $('survey-title').textContent = L(SURVEYS[kind], 'title');
      $('survey-booking-label').textContent = `${booking.booking_date} ${String(booking.start_time || '').slice(0, 5)}〜`;
      $('survey-foot').innerHTML = `<button class="pm-btn" id="survey-save" style="flex:1;background:var(--pm-brand-grad-soft);border:none;border-radius:100px;padding:13px;font:700 14px var(--pm-font-body);color:#fff">${t('survey.submit')}</button>`;
      $('survey-save').addEventListener('click', submit);
      render();
      overlay.classList.add('is-open');
      body.scrollTop = 0;
    },
  };
}
