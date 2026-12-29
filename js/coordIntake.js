// 服装コーディネートの「はじめの質問」（依頼者だけ）。コーデのチャット（js/coordChat.js）の中に出す。
// 質問の中身と入力の決まりは js/data.js の COORD_INTAKE_FIELDS / normalizeCoordIntake（サーバーと共用）。
import { t, tf } from './i18n.js';
import { COORD_INTAKE_FIELDS, COORD_INTAKE_MAX_PHOTOS, normalizeCoordIntake } from './data.js';
import { escapeHtml } from './util.js';

export function mountCoordIntake(el) {
  let photos = [];

  function close() { el.innerHTML = ''; photos = []; }

  // answers：前の回答（直すとき）。photos：写真の欄を出すか。onSubmit は送れなかった写真の枚数を返す。
  function open({ answers, photos: askPhotos, lang, onSubmit, onDone, onSkip }) {
    photos = [];
    const en = lang === 'en';
    const values = answers || {};
    const label = (f) => (en ? f.en : f.ja);
    const field = (f) => {
      const head = `${escapeHtml(label(f))}${f.required ? ` <span class="pm-req">${t('coord.intake.required')}</span>` : ''}`;
      if (f.options) {
        const picked = [].concat(values[f.key] === undefined ? [] : values[f.key]);
        return `<div class="pm-field" role="group" aria-labelledby="ci-l-${f.key}"><label id="ci-l-${f.key}">${head}</label><div class="pm-coord-chips" data-key="${f.key}">${f.options.map(([k, ja, enText]) => `<button type="button" class="pm-chip ${picked.includes(k) ? 'is-active' : ''}" aria-pressed="${picked.includes(k)}" data-value="${k}">${escapeHtml(en ? enText : ja)}</button>`).join('')}</div></div>`;
      }
      const value = values[f.key] === undefined ? '' : escapeHtml(String(values[f.key]));
      const ph = f.placeholder ? ` placeholder="${escapeHtml(f.placeholder[en ? 1 : 0])}"` : '';
      const input = f.type === 'number'
        ? `<input class="pm-input" id="ci-${f.key}" type="text" inputmode="numeric" maxlength="3" value="${value}" placeholder="170" style="max-width:120px">`
        : f.max > 100 ? `<textarea class="pm-textarea" id="ci-${f.key}" rows="2" maxlength="${f.max}"${ph}>${value}</textarea>`
          : `<input class="pm-input" id="ci-${f.key}" type="text" maxlength="${f.max}" value="${value}"${ph}>`;
      return `<div class="pm-field"><label for="ci-${f.key}">${head}</label>${input}</div>`;
    };
    el.innerHTML = `
      <div style="font:700 16px var(--pm-font-body)">${t('coord.intake.title')}</div>
      <div class="pm-coord-rules">${t('coord.intake.lead')}<ul>${['rule1', 'rule2', 'rule3'].map((k) => `<li>${t(`coord.intake.${k}`)}</li>`).join('')}</ul></div>
      ${COORD_INTAKE_FIELDS.map(field).join('')}
      ${askPhotos ? `<div class="pm-field"><label for="ci-photos">${t('coord.intake.photos')}</label>
        <div style="font:12px/1.7 var(--pm-font-body);color:var(--pm-text-3);margin-bottom:8px">${t('coord.intake.photosHint')}</div>
        <label class="pm-btn-outline pm-coord-pick"><input type="file" id="ci-photos" accept="image/*" multiple>${t('coord.intake.pick')}</label>
        <div id="ci-picked" aria-live="polite" style="font:12px/1.7 var(--pm-font-body);margin-top:6px"></div></div>` : ''}
      <div class="pm-error-text" id="ci-error" role="alert" style="display:none"></div>
      <div class="pm-coord-intake-foot"><button type="button" class="pm-btn-outline" id="ci-skip">${t(answers ? 'coord.intake.cancel' : 'coord.intake.later')}</button><button type="button" class="pm-btn pm-btn-primary" id="ci-send">${t('coord.intake.send')}</button></div>`;
    el.scrollTop = 0;

    el.querySelectorAll('.pm-coord-chips').forEach((group) => {
      const f = COORD_INTAKE_FIELDS.find((x) => x.key === group.dataset.key);
      const set = (chip, on) => { chip.classList.toggle('is-active', on); chip.setAttribute('aria-pressed', String(on)); };
      group.querySelectorAll('.pm-chip').forEach((chip) => chip.addEventListener('click', () => {
        const on = !chip.classList.contains('is-active');
        if (on && f.type === 'single') group.querySelectorAll('.pm-chip').forEach((c) => set(c, false));
        if (on && f.type === 'multi' && group.querySelectorAll('.is-active').length >= f.maxPick) return;
        set(chip, on);
      }));
    });
    const file = el.querySelector('#ci-photos');
    if (file) file.addEventListener('change', () => {
      const all = [...file.files];
      photos = all.slice(0, COORD_INTAKE_MAX_PHOTOS);
      el.querySelector('#ci-picked').textContent = all.length > COORD_INTAKE_MAX_PHOTOS ? t('coord.intake.tooMany') : photos.length ? tf('coord.intake.picked', { n: photos.length }) : '';
    });
    el.querySelector('#ci-skip').addEventListener('click', onSkip);

    const send = el.querySelector('#ci-send');
    const error = el.querySelector('#ci-error');
    const fail = (text) => { error.textContent = text; error.style.display = 'block'; error.scrollIntoView({ block: 'nearest' }); };
    send.addEventListener('click', async () => {
      const input = {};
      COORD_INTAKE_FIELDS.forEach((f) => {
        if (f.options) {
          const picked = [...el.querySelectorAll(`.pm-coord-chips[data-key="${f.key}"] .is-active`)].map((c) => c.dataset.value);
          input[f.key] = f.type === 'multi' ? picked : picked[0];
        } else input[f.key] = el.querySelector(`#ci-${f.key}`).value;
      });
      const { answers: clean, missing } = normalizeCoordIntake(input);
      error.style.display = 'none';
      if (missing.length) { fail(tf('coord.intake.missing', { list: COORD_INTAKE_FIELDS.filter((f) => missing.includes(f.key)).map(label).join(en ? ', ' : '、') })); return; }
      send.disabled = true;
      el.querySelector('#ci-skip').disabled = true;
      send.textContent = t('coord.intake.sending');
      try {
        const left = await onSubmit(clean, photos, (i, n) => { send.textContent = tf('coord.intake.sendingPhoto', { i, n }); });
        onDone(left);
      } catch (err) {
        fail(err.message);
        send.disabled = false;
        el.querySelector('#ci-skip').disabled = false;
        send.textContent = t('coord.intake.send');
      }
    });
  }

  return { open, close };
}
