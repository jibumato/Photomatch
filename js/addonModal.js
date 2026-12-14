// オプション追加のモーダル（マイページ）。撮影日の当日から納品前まで、予約したお客様が
// オプションを追加して、その分だけカードで支払う（/api/addons/create-session → Stripe Checkout）。
// 追加できるもの・期間は js/data.js の addonOptionsFor（サーバーと同じ判定）。撮影延長は、
// この後の時間に別の予約がない分だけ選べる（サーバーでも確かめる）。
import { t, tf, L } from './i18n.js';
import { getTakenSlots, createAddonCheckout } from './repo.js';
import { addonOptionsFor, COORDINATE_OPTION_KEY, EXTEND_OPTION_KEY, EXTEND_UNIT_MIN, extendLabel, extendLabelEn } from './data.js';
import { timeToMinutes } from './availability.js';

export function mountAddonModal(container) {
  container.innerHTML = `
  <div class="pm-modal-overlay" id="addon-overlay">
    <div class="pm-modal-backdrop" id="addon-backdrop"></div>
    <div class="pm-modal-sheet pm-sheet-modal" style="height:auto;max-height:92vh" role="dialog" aria-modal="true" aria-labelledby="addon-title">
      <div class="pm-modal-head">
        <div style="min-width:0">
          <div id="addon-title" style="font:700 16px var(--pm-font-body);color:oklch(0.24 0.02 245)">${t('addon.title')}</div>
          <div id="addon-label" style="font:11px var(--pm-font-body);color:var(--pm-text-3)"></div>
        </div>
        <button class="pm-modal-close" id="addon-close" aria-label="${t('resched.close')}">×</button>
      </div>
      <div class="pm-sheet-body">
        <p id="addon-lead" style="font:12px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 14px;padding:12px 14px;background:oklch(0.97 0.015 210);border-radius:12px">${t('addon.lead')}</p>
        <div id="addon-notice" class="pm-note-box" style="display:none;margin-bottom:12px"></div>
        <div id="addon-list" style="display:flex;flex-direction:column;gap:10px"></div>
        <div class="pm-error-text" id="addon-error" style="display:none;margin-top:10px"></div>
      </div>
      <div class="pm-sheet-foot">
        <div id="addon-total" style="flex:1;align-self:center;font:700 15px var(--pm-font-num);color:oklch(0.3 0.02 235)"></div>
        <button class="pm-btn" id="addon-pay" disabled style="background:var(--pm-brand-grad-soft);border:none;border-radius:100px;padding:13px 22px;font:700 14px var(--pm-font-body);color:#fff;opacity:0.5">${t('addon.pay')}</button>
      </div>
    </div>
  </div>`;

  const $ = (id) => container.querySelector('#' + id);
  const overlay = $('addon-overlay');
  let cur = null; // { booking, options, keys:Set, extend, extendMax }

  const close = () => { overlay.classList.remove('is-open'); cur = null; };
  $('addon-close').addEventListener('click', close);
  $('addon-backdrop').addEventListener('click', close);
  const showError = (msg) => { const el = $('addon-error'); el.textContent = msg; el.style.display = msg ? 'block' : 'none'; };

  // 撮影延長：予約の終了時刻から、次の予約（同じカメラマン・同じ日）までに入る個数。
  async function extendRoom(b, maxQty) {
    const rows = await getTakenSlots(b.photographer_id, b.booking_date, b.booking_date);
    const end = timeToMinutes(b.end_time);
    const own = timeToMinutes(b.start_time);
    const next = rows
      .filter((r) => r.booking_date === b.booking_date && timeToMinutes(r.start_time) !== own)
      .map((r) => timeToMinutes(r.start_time))
      .filter((s) => s >= end)
      .sort((x, y) => x - y)[0];
    const limit = Math.min(next == null ? 24 * 60 : next, 24 * 60);
    return Math.max(0, Math.min(maxQty, Math.floor((limit - end) / EXTEND_UNIT_MIN)));
  }

  function total() {
    return cur.options.reduce((sum, o) => {
      if (o.key === EXTEND_OPTION_KEY) return sum + o.price * cur.extend;
      return sum + (cur.keys.has(o.key) ? o.price : 0);
    }, 0);
  }

  function render() {
    const tile = (o) => {
      if (o.key === EXTEND_OPTION_KEY) {
        const n = cur.extend;
        const max = cur.extendMax;
        const step = (dir, disabled, label) => `<button type="button" class="addon-step pm-unbutton" data-dir="${dir}" aria-label="${label}" ${disabled ? 'disabled' : ''} style="width:36px;height:36px;border-radius:50%;border:1.5px solid ${disabled ? 'oklch(0.9 0.01 220)' : 'oklch(0.62 0.14 210)'};background:#fff;color:${disabled ? 'oklch(0.8 0.01 220)' : 'oklch(0.45 0.14 210)'};font:700 18px/1 var(--pm-font-num);cursor:${disabled ? 'default' : 'pointer'}">${dir < 0 ? '−' : '＋'}</button>`;
        return `<div style="border:${n ? '2px solid oklch(0.62 0.14 210)' : '1px solid var(--pm-border)'};border-radius:12px;padding:14px 16px;background:${n ? 'var(--pm-bg-mint)' : '#fff'}">
          <div style="display:flex;justify-content:space-between;gap:12px;align-items:baseline">
            <div style="font:700 13px var(--pm-font-body);color:oklch(0.3 0.02 235)">${L(o, 'label')}</div>
            <div style="font:700 14px var(--pm-font-num);color:oklch(0.4 0.03 220);white-space:nowrap">+¥${o.price.toLocaleString()}<span style="font:600 11px var(--pm-font-body);color:var(--pm-text-3)">${t('booking.option.extendPer')}</span></div>
          </div>
          <div style="font:11px/1.6 var(--pm-font-body);color:var(--pm-text-3);margin-top:2px">${L(o, 'desc')}</div>
          <div style="display:flex;align-items:center;gap:10px;margin-top:10px">
            ${step(-1, n <= 0, t('booking.option.extendDec'))}
            <span aria-live="polite" style="min-width:84px;text-align:center;white-space:nowrap;font:700 14px var(--pm-font-body)">${n ? tf('booking.option.extendValue', { min: n * EXTEND_UNIT_MIN, n }) : t('booking.option.extendNone')}</span>
            ${step(1, n >= max, t('booking.option.extendInc'))}
          </div>
          ${max < o.maxQty ? `<div style="font:11px/1.6 var(--pm-font-body);color:var(--pm-warn-text);margin-top:8px">${max ? tf('addon.extendMax', { min: max * EXTEND_UNIT_MIN }) : t('addon.extendBlocked')}</div>` : ''}
        </div>`;
      }
      const on = cur.keys.has(o.key);
      return `<button type="button" data-key="${o.key}" class="addon-tile pm-unbutton" aria-pressed="${on}" style="cursor:pointer;width:100%;display:flex;justify-content:space-between;align-items:center;gap:12px;border:${on ? '2px solid oklch(0.62 0.14 210)' : '1px solid var(--pm-border)'};border-radius:12px;padding:14px 16px;background:${on ? 'var(--pm-bg-mint)' : '#fff'};text-align:left">
        <div style="display:flex;align-items:center;gap:12px">
          <span style="width:20px;height:20px;border-radius:6px;flex-shrink:0;${on ? 'background:var(--pm-brand-grad);color:#fff;display:flex;align-items:center;justify-content:center;font:700 12px sans-serif' : 'border:1.5px solid oklch(0.8 0.02 220)'}">${on ? '✓' : ''}</span>
          <div>
            <div style="font:700 13px var(--pm-font-body);color:oklch(0.3 0.02 235)">${L(o, 'label')}</div>
            <div style="font:11px var(--pm-font-body);color:var(--pm-text-3)">${L(o, 'desc')}</div>
          </div>
        </div>
        <div style="font:700 14px var(--pm-font-num);color:oklch(0.4 0.03 220);white-space:nowrap">+¥${o.price.toLocaleString()}</div>
      </button>`;
    };
    $('addon-list').innerHTML = cur.options.map(tile).join('');
    const sum = total();
    $('addon-total').textContent = sum ? tf('addon.total', { amount: sum.toLocaleString() }) : '';
    const btn = $('addon-pay');
    btn.disabled = !sum;
    btn.style.opacity = sum ? '1' : '0.5';
    container.querySelectorAll('.addon-tile').forEach((el) => el.addEventListener('click', () => {
      const k = el.dataset.key;
      if (cur.keys.has(k)) cur.keys.delete(k); else cur.keys.add(k);
      render();
      container.querySelector(`.addon-tile[data-key="${k}"]`)?.focus();
    }));
    container.querySelectorAll('.addon-step').forEach((el) => el.addEventListener('click', () => {
      const dir = Number(el.dataset.dir);
      cur.extend = Math.max(0, Math.min(cur.extendMax, cur.extend + dir));
      render();
      const same = container.querySelector(`.addon-step[data-dir="${dir}"]`);
      (same && !same.disabled ? same : container.querySelector(`.addon-step[data-dir="${-dir}"]`))?.focus();
    }));
  }

  $('addon-pay').addEventListener('click', async () => {
    if (!cur) return;
    const sum = total();
    if (!sum) return;
    const names = [
      ...(cur.extend ? [L({ label: extendLabel(cur.extend), labelEn: extendLabelEn(cur.extend) }, 'label')] : []),
      ...cur.options.filter((o) => cur.keys.has(o.key)).map((o) => L(o, 'label')),
    ];
    if (!confirm(tf('addon.confirm', { names: names.join(t('addon.sep')), amount: sum.toLocaleString() }))) return;
    const btn = $('addon-pay');
    btn.disabled = true;
    showError('');
    try {
      location.href = await createAddonCheckout(cur.booking.id, [...cur.keys], cur.extend);
    } catch (err) {
      showError(err.message || t('addon.failed'));
      btn.disabled = false;
    }
  });

  return {
    // notice：決済をやめて戻ってきたときなどの案内（任意）。
    async open(booking, { notice = '' } = {}) {
      const options = addonOptionsFor(booking);
      if (!options.length) { alert(t('addon.unavailable')); return; }
      cur = { booking, options, keys: new Set(), extend: 0, extendMax: 0 };
      // 撮影前は「服装コーディネート」だけ（撮影日の5日前まで）。
      $('addon-lead').textContent = options.every((o) => o.key === COORDINATE_OPTION_KEY) ? t('addon.leadCoordinate') : t('addon.lead');
      $('addon-label').textContent = tf('addon.label', { name: booking.photographer_name || '', date: booking.booking_date, start: String(booking.start_time).slice(0, 5), end: String(booking.end_time).slice(0, 5) });
      const n = $('addon-notice');
      n.textContent = notice;
      n.style.display = notice ? '' : 'none';
      showError('');
      const ext = options.find((o) => o.key === EXTEND_OPTION_KEY);
      if (ext) {
        try { cur.extendMax = await extendRoom(booking, ext.maxQty); } catch (err) { cur.extendMax = 0; console.error(err); }
      }
      render();
      overlay.classList.add('is-open');
    },
  };
}

