import { trackEvent, trackEventOnce } from '../analytics.js';
import { mountLayout } from '../layout.js';
import { getSession, getProfile, signInOrSignUp, resendSignupEmail } from '../auth.js';
import { getPhotographer, getPlans, getBooking, getTakenSlots, getOpenShifts, isBookable, callApi, hasUnusedMonitorPrice } from '../repo.js';
import { mountSheetModal } from '../sheet.js';
import { loadDailyWeather } from '../weather.js';
import { takenIntervalsFrom, openSetFrom, isSlotTaken, canStartAt } from '../availability.js';
import { escapeHtml, safePhotoUrl, hasRating } from '../util.js';
import { seasonNoteHtml } from '../topSections.js';
import {
  AREAS, optionsForPlan, bookingOptionItems, SLOT_TIMES, TOTAL_BOOKING_DAYS, buildBookingDays, addMinutes, weatherIconFor,
  REFERRAL_SOURCES, MONITOR_PLAN_NAMES, monitorPriceFor, areasFor, meetingPointForArea, mapUrlFor, seasonalMeetingList, shootingSpotFor, upcomingSeasonChange,
  CUSTOMER_GENDERS, needsGenderForOptions, normalizePhone, isValidPhone, bookingCalendarEvent, googleCalendarUrl,
  EXTEND_OPTION_KEY, EXTEND_UNIT_MIN, EXTEND_MAX_COUNT, extendLabel, extendLabelEn, COORDINATE_OPTION_KEY, coordinateBookableFor,
} from '../data.js';
import { t, tf, L, getLang, areaText, weekdayText, planNameText, planDescText, discountLabelText, taxIncludedSuffix, reviewsCountLabel } from '../i18n.js';

mountLayout();

const params = new URLSearchParams(location.search);
// カメラマンの指定がないときは、カメラマン一覧へ（以前はサンプルのカメラマン p1 を出していた）。
const photographerId = params.get('id');
if (!photographerId) { location.replace('search.html'); throw new Error('no photographer id'); }
// 選んで来たプラン。一覧からは名前、プロフィールからは並び順の番号で来る。
const planParam = params.get('plan');
const fromList = params.get('from') === 'list';
function chosenPlanIndex(plans) {
  if (planParam == null) return -1;
  const byName = plans.findIndex((pl) => pl.name === planParam);
  if (byName >= 0) return byName;
  return /^\d+$/.test(planParam) && plans[Number(planParam)] ? Number(planParam) : -1;
}
const DRAFT_KEY = 'pm_booking_draft';

const steps = ['plan', 'slot', 'contact', 'confirm'];
function showStep(name) {
  steps.forEach((s) => { document.getElementById('step-' + s).style.display = s === name ? '' : 'none'; });
  // アクセス解析：どのステップまで進んだか（離脱の把握用。セッションごとに各1回）。完了は purchase で数える。
  if (name !== 'confirm') trackEventOnce(`booking_step_${name}`, `booking_${name}`);
  // The running-total bar only applies to the contact step (where options are
  // still being chosen); other steps show their own totals inline.
  document.getElementById('contact-sticky-bar').style.display = name === 'contact' ? '' : 'none';
  window.scrollTo({ top: 0 });
}

const sheetModal = mountSheetModal(document.getElementById('pm-sheet-mount'));

const state = {
  photographer: null,
  plans: [],
  selectedArea: 'nagoya',
  planIndex: null,
  dayIndex: null,
  slotIndex: null,
  options: [], // 個数のないオプションの key（撮影延長は extendCount）
  extendCount: 0, // 撮影延長（15分）の個数
  name: '',
  email: '',
  phone: '',
  gender: '',
  resumeToPayment: false,
  hasMonitorPrice: false, // signed-in customer has an unused モニター価格 (checked at the payment step)
  weather: null,
  days: buildBookingDays(TOTAL_BOOKING_DAYS),
  takenIntervals: {}, // iso -> [[startMin,endMin], ...]
  openSet: new Set(), // `${iso}|${time}` the photographer has opened (closed by default)
  lastBooking: null,
};

// The draft lives in localStorage (not sessionStorage) so it survives the
// sign-up confirmation link opening in a new tab. It expires after a day so a
// stale selection doesn't reappear on some later visit. The password is never
// stored.
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;
function saveDraft() {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({
      savedAt: Date.now(),
      photographerId, planIndex: state.planIndex, planName: (state.plans[state.planIndex] || {}).name || null, dayIndex: state.dayIndex, slotIndex: state.slotIndex,
      options: state.options, extendCount: state.extendCount, name: state.name, email: state.email, phone: state.phone, gender: state.gender, source: state.source,
      selectedArea: state.selectedArea, resumeToPayment: state.resumeToPayment, agreed: agreeBox.checked,
    }));
  } catch (e) { /* storage unavailable: the flow still works, just without restore */ }
}
function restoreDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return false;
    const { savedAt, ...d } = JSON.parse(raw);
    if (!savedAt || Date.now() - savedAt > DRAFT_TTL_MS) { clearDraft(); return false; }
    if (d.photographerId !== photographerId) return false;
    // Day/slot indexes are relative to today's booking window, so a draft from
    // an earlier day would point at a different date — drop the slot then.
    if (new Date(savedAt).toDateString() !== new Date().toDateString()) {
      d.dayIndex = null; d.slotIndex = null;
    }
    // プランは名前で探し直す（運営がプランを非表示にすると、並び順の番号がずれるため）。
    // 選んでいたプランが受付終了になっていたら、下書きは使わずプラン選びからやり直す。
    if (d.planName) d.planIndex = state.plans.findIndex((pl) => pl.name === d.planName);
    if (d.planIndex == null || !state.plans[d.planIndex]) { clearDraft(); return false; }
    delete d.planName;
    Object.assign(state, d);
    return true;
  } catch (e) { return false; }
}
function clearDraft() {
  try { localStorage.removeItem(DRAFT_KEY); sessionStorage.removeItem(DRAFT_KEY); } catch (e) { /* ignore */ }
}

function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

// Logged-in customers only confirm what's already known (name from their
// profile, email from their account) — the password field disappears and the
// email is fixed to the account's address, which is where notifications go.
async function syncAuthFields() {
  const session = await getSession();
  const emailEl = document.getElementById('f-email');
  const hintEl = document.getElementById('email-hint');
  document.getElementById('password-field').style.display = session ? 'none' : '';
  updateGenderRequirement(session);
  if (session) {
    state.email = session.user.email || state.email;
    emailEl.value = state.email;
    emailEl.readOnly = true;
    hintEl.textContent = t('booking.contact.loggedInEmailHint');
    if (!state.name || !state.gender) {
      const profile = await getProfile();
      if (profile && profile.name && !state.name) {
        state.name = profile.name;
        document.getElementById('f-name').value = state.name;
      }
      if (profile && profile.gender && !state.gender) {
        state.gender = profile.gender;
        document.getElementById('f-gender').value = state.gender;
      }
    }
  } else {
    emailEl.readOnly = false;
    hintEl.textContent = t('booking.contact.emailHint');
  }
  return session;
}

// The gender dropdown is filled once. It is required when registering (the
// password field is showing) or when the 異性スタッフ写真セレクト option is chosen.
const genderEl = document.getElementById('f-gender');
genderEl.innerHTML = `<option value="">${t('login.gender.placeholder')}</option>`
  + CUSTOMER_GENDERS.map((g) => `<option value="${g.key}">${getLang() === 'en' ? g.labelEn : g.label}</option>`).join('');
genderEl.addEventListener('change', () => { state.gender = genderEl.value; document.getElementById('err-gender').style.display = 'none'; });

// 「PhotoMatchを何で知りましたか？」（任意）。
const sourceEl = document.getElementById('f-source');
sourceEl.innerHTML = `<option value="">${t('booking.contact.sourcePlaceholder')}</option>`
  + REFERRAL_SOURCES.map((r) => `<option value="${r.key}">${getLang() === 'en' ? r.labelEn : r.label}</option>`).join('');
sourceEl.addEventListener('change', () => { state.source = sourceEl.value; saveDraft(); });

function genderRequired(session) {
  return !session || needsGenderForOptions(state.options);
}

function updateGenderRequirement(session) {
  document.getElementById('gender-req').style.display = genderRequired(session) ? '' : 'none';
}

// Returns an error message, or '' when the gender entered is acceptable.
function genderProblem(session) {
  if (genderRequired(session) && !state.gender) return t('booking.contact.genderError');
  if (needsGenderForOptions(state.options) && !['male', 'female'].includes(state.gender)) return t('booking.contact.genderOptionError');
  return '';
}

function showAuthNotice(html) {
  const el = document.getElementById('auth-notice');
  el.innerHTML = html;
  el.style.display = html ? 'block' : 'none';
}

async function loadAvailability() {
  const fromIso = state.days[0].iso;
  const toIso = state.days[state.days.length - 1].iso;
  const [taken, shifts] = await Promise.all([
    getTakenSlots(photographerId, fromIso, toIso),
    getOpenShifts(photographerId, fromIso, toIso),
  ]);
  state.takenIntervals = takenIntervalsFrom(taken);
  state.openSet = openSetFrom(shifts);
}

async function loadWeather() {
  state.weather = null;
  const area = AREAS.find((a) => a.key === state.selectedArea) || AREAS[0];
  state.weather = await loadDailyWeather(area, state.days);
}

// ---------- render: plan select ----------
function renderPlanStep() {
  document.getElementById('plan-back-link').href = `profile.html?id=${photographerId}`;
  document.getElementById('plan-intro').textContent = tf('booking.plan.intro', { name: state.photographer.name });
  document.getElementById('plan-list').innerHTML = state.plans.map((plan, idx) => `
    <button type="button" data-idx="${idx}" class="plan-card pm-card pm-unbutton" style="cursor:pointer;border-radius:14px;padding:20px">
      <div style="font:600 13px var(--pm-font-body);color:var(--pm-text-3);margin-bottom:6px">${planNameText(plan.name)}</div>
      ${plan.original_price ? `<div style="display:flex;align-items:center;gap:6px;margin-bottom:2px">
        <span style="font:600 12px var(--pm-font-num);color:var(--pm-text-muted);text-decoration:line-through">¥${plan.original_price.toLocaleString()}</span>
        <span style="font:700 10px var(--pm-font-body);color:#fff;background:var(--pm-warn);padding:2px 7px;border-radius:100px">${discountLabelText(plan.discount_label) || ''}</span>
      </div>` : ''}
      <div style="font:700 20px var(--pm-font-body);margin-bottom:2px">¥${plan.price.toLocaleString()}<span style="font:11px var(--pm-font-body);color:var(--pm-text-3)">${taxIncludedSuffix()}</span></div>
      <div style="font:12px/1.6 var(--pm-font-body);color:var(--pm-text-3)">${planDescText(plan.description) || ''}</div>
    </button>`).join('');
  document.querySelectorAll('.plan-card').forEach((el) => {
    el.addEventListener('click', () => {
      state.planIndex = Number(el.dataset.idx);
      state.dayIndex = null; state.slotIndex = null;
      goSlotStep();
    });
  });
}

// ---------- render: slot select ----------
// プランを選んで来た人（?plan=）は、そのプランを選んだままプロフィールへ戻る。それ以外はプラン選びへ。
const profileHref = () => `profile.html?id=${encodeURIComponent(photographerId)}&plan=${encodeURIComponent(state.plans[state.planIndex].name)}`;

// 日時選びの上に、だれの・どのプランの予約かを出す（一覧から直接来た人は、ここで初めて確認できる）。
function renderSlotWho() {
  const p = state.photographer;
  const plan = state.plans[state.planIndex];
  const photo = safePhotoUrl(p.photo_url);
  document.getElementById('slot-who').innerHTML = `
    ${photo ? `<span class="pm-slot-who-photo" style="background-image:url(${photo})"></span>` : ''}
    <div>
      <div class="pm-slot-who-name">${escapeHtml(p.name)}${hasRating(p) ? `<span><span style="color:var(--pm-star)">★</span>${p.rating}${reviewsCountLabel(p.reviews_count)}</span>` : ''}</div>
      <div id="slot-plan-line">${tf('booking.slot.planLine', { plan: planNameText(plan.name), duration: plan.duration_min, price: `¥${plan.price.toLocaleString()}` })}</div>
      <a href="${escapeHtml(profileHref())}">${t('booking.slot.profileLink')}</a>
    </div>`;
}

function bindSlotBackLink() {
  const link = document.getElementById('slot-back-link');
  if (planParam != null) {
    link.textContent = t(fromList ? 'booking.slot.backToList' : 'booking.plan.back');
    link.href = fromList ? `search.html?plan=${encodeURIComponent(state.plans[state.planIndex].name)}` : profileHref();
    return;
  }
  link.href = '#';
  link.onclick = (e) => { e.preventDefault(); renderPlanStep(); showStep('plan'); };
}

async function goSlotStep() {
  showStep('slot');
  bindSlotBackLink();
  renderSlotWho();
  renderAreaChips();
  await Promise.all([loadAvailability(), loadWeather()]);
  renderSlotGrid();
}

// Only the photographer's own area can be booked (a Nagoya photographer
// can't be booked for Gifu). Also fixes up a default/restored area that
// isn't one of theirs.
function allowedAreas() {
  const allowed = areasFor(state.photographer && state.photographer.area);
  if (!allowed.some((a) => a.key === state.selectedArea)) state.selectedArea = allowed[0].key;
  return allowed;
}

function renderAreaChips() {
  const allowed = allowedAreas();
  document.querySelector('[data-i18n="booking.slot.areaHeading"]').textContent = t(allowed.length > 1 ? 'booking.slot.areaHeading' : 'booking.slot.areaHeadingFixed');
  document.getElementById('area-chips').innerHTML = allowed.map((a) => `
    <span data-key="${a.key}" class="pm-chip ${a.key === state.selectedArea ? 'is-active' : ''}">${areaText(a.label)}</span>`).join('');
  renderAreaInfo();
  if (allowed.length < 2) return;
  document.querySelectorAll('#area-chips .pm-chip').forEach((el) => {
    el.addEventListener('click', async () => {
      state.selectedArea = el.dataset.key;
      renderAreaChips();
      document.getElementById('slot-weather-line').textContent = t('booking.slot.weatherLoading');
      await loadWeather();
      renderSlotGrid();
    });
  });
}

// What the selected area means on the day — where to meet — shown right
// under the area chips so nobody books the wrong city by mistake.
function renderAreaInfo() {
  const el = document.getElementById('area-info');
  const area = AREAS.find((a) => a.key === state.selectedArea);
  const mp = area && meetingPointForArea(area.label);
  if (!area || !mp) { el.style.display = 'none'; return; }
  el.style.display = '';
  el.innerHTML = `
    <span class="pm-note-title">${tf('booking.slot.areaInfoTitle', { area: areaText(area.label) })}</span>
    <div style="font:12px/1.7 var(--pm-font-body);color:var(--pm-text-3);margin-bottom:6px">${L(area, 'desc')}</div>
    ${mp.seasonal
    ? `<div style="font:13px/1.7 var(--pm-font-body);color:oklch(0.3 0.02 235)"><b>${t('booking.slot.meetingPoint')}</b>${t('booking.slot.meetingSeasonal')}</div>${(() => { const up = upcomingSeasonChange(); const nx = up && seasonalMeetingList(mp).find((x) => x.season === up.season.key); return nx ? seasonNoteHtml('meeting', [L(nx, 'detail')]) : ''; })()}
      <ul style="margin:4px 0 0;padding-left:1.2em;font:12px/1.8 var(--pm-font-body);color:oklch(0.3 0.02 235)">${seasonalMeetingList(mp).map((s) => `<li>${escapeHtml(L(s, 'label'))}（${escapeHtml(L(s, 'range'))}）：${escapeHtml(L(s, 'detail'))} <a href="${mapUrlFor(s)}" target="_blank" rel="noopener noreferrer" style="color:oklch(0.45 0.14 210);font-weight:700;white-space:nowrap">${t('booking.slot.meetingMap')} ↗</a></li>`).join('')}</ul>`
    : `<div style="font:13px/1.7 var(--pm-font-body);color:oklch(0.3 0.02 235)"><b>${t('booking.slot.meetingPoint')}</b>${escapeHtml(L(mp, 'detail'))}</div>`}
    ${mp.evening ? `<div style="font:700 12px/1.7 var(--pm-font-body);color:oklch(0.4 0.1 215);margin-top:4px">${escapeHtml(L(mp, 'evening'))}</div>` : ''}
    <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font:700 12px var(--pm-font-body)">
      ${mp.seasonal ? '' : `<a href="${mapUrlFor(mp)}" target="_blank" rel="noopener noreferrer" style="color:oklch(0.45 0.14 210)">${t('booking.slot.meetingMap')} ↗</a>`}
      <a href="meeting-points.html" target="_blank" rel="noopener" style="color:oklch(0.45 0.14 210)">${t('booking.slot.meetingMore')} ↗</a>
    </div>
    <div style="font:11px/1.7 var(--pm-font-body);color:var(--pm-text-muted);margin-top:6px">${t('booking.slot.meetingNote')}</div>`;
}

function renderSlotGrid() {
  const areaLabel = (AREAS.find((a) => a.key === state.selectedArea) || AREAS[0]).label;
  const weatherNote = state.weather ? tf('booking.slot.weatherFor', { area: areaText(areaLabel) }) : t('booking.slot.weatherFailed');
  // English needs a space between the two sentences; Japanese reads fine
  // running straight from one full stop into the next.
  const sep = getLang() === 'en' ? ' ' : '';
  document.getElementById('slot-weather-line').textContent = `${weatherNote}${sep}${t('booking.slot.windowNote')}`;

  const plan = state.plans[state.planIndex];
  const grid = document.getElementById('slot-grid');
  grid.style.gridTemplateColumns = `48px repeat(${state.days.length}, minmax(44px,1fr))`;
  grid.style.minWidth = (48 + state.days.length * 46) + 'px';

  let html = '<div></div>';
  state.days.forEach((d, i) => {
    const w = state.weather && state.weather[i];
    const wi = weatherIconFor(w ? w.code : null);
    const pop = w && w.pop != null ? w.pop + '%' : '';
    html += `<div class="pm-cal-daylabel" style="color:${d.labelColor}">${weekdayText(d.label)}<br><span style="font:400 11px var(--pm-font-num);color:var(--pm-text-3)">${d.dateLabel}</span><br><span style="font:700 17px var(--pm-font-body);color:${wi.color}">${wi.icon}</span> <span style="font:600 11px var(--pm-font-body);color:var(--pm-text-3)">${pop}</span></div>`;
  });

  SLOT_TIMES.forEach((time, slotIndex) => {
    html += `<div class="pm-cal-time">${time}</div>`;
    state.days.forEach((d) => {
      // taken = already booked; a slot the photographer hasn't opened (or that
      // is too short for this plan) is just "not available", shown as −.
      const taken = isSlotTaken(state.takenIntervals, d.iso, time);
      const bookable = canStartAt(state.takenIntervals, state.openSet, d.iso, slotIndex, plan.duration_min);
      const bg = taken ? 'oklch(0.92 0.008 220)' : (bookable ? 'var(--pm-accent-grad)' : 'oklch(0.97 0.006 220)');
      const color = taken ? 'oklch(0.62 0.02 220)' : (bookable ? '#fff' : 'oklch(0.8 0.01 220)');
      const mark = bookable ? '○' : (taken ? '×' : '−');
      // Only the bookable cells are real (focusable, keyboard-activatable)
      // buttons — the rest are informational, not actions, so they stay plain
      // divs and don't add noise to the tab order.
      html += bookable
        ? `<button type="button" class="pm-cal-cell pm-unbutton" data-day="${d.index}" data-slot="${slotIndex}" data-bookable="true" aria-label="${getLang() === 'en' ? `${d.dateLabel} (${weekdayText(d.label)}) ${time}` : `${d.dateLabel}（${d.label}） ${time}〜`}" style="background:${bg};color:${color};cursor:pointer;font-weight:700;border:0;padding:0;width:100%">${mark}</button>`
        : `<div class="pm-cal-cell" style="background:${bg};color:${color};cursor:not-allowed;font-weight:400">${mark}</div>`;
    });
  });
  grid.innerHTML = html;

  grid.querySelectorAll('[data-bookable="true"]').forEach((el) => {
    el.addEventListener('click', () => {
      state.dayIndex = Number(el.dataset.day);
      state.slotIndex = Number(el.dataset.slot);
      goContactStep();
    });
  });
}

// ---------- render: contact ----------
function currentSummary() {
  const plan = state.plans[state.planIndex];
  const d = state.days[state.dayIndex];
  const startTime = SLOT_TIMES[state.slotIndex];
  const extendCount = Math.min(state.extendCount || 0, maxExtendCount());
  const duration = (plan.duration_min || 30) + EXTEND_UNIT_MIN * extendCount;
  const endTime = addMinutes(startTime, duration);
  const areaLabel = (AREAS.find((a) => a.key === state.selectedArea) || AREAS[0]).label;
  const selectedOptions = optionsForPlan(plan).flatMap((o) => {
    if (o.perUnit) return extendCount ? [{ ...o, label: extendLabel(extendCount), labelEn: extendLabelEn(extendCount), price: o.price * extendCount }] : [];
    return state.options.includes(o.key) ? [o] : [];
  });
  const optionsTotal = selectedOptions.reduce((sum, o) => sum + o.price, 0);
  const monitor = state.hasMonitorPrice && MONITOR_PLAN_NAMES.includes(plan.name);
  const planPrice = monitor ? monitorPriceFor(plan.price, plan.name) : plan.price;
  const grandTotal = planPrice + optionsTotal;
  // 岐阜は撮影日の季節（と17時以降かどうか）で集合場所が変わる。
  const meeting = meetingPointForArea(areaLabel, d && d.iso, startTime);
  return { plan, d, startTime, endTime, duration, extendCount, areaLabel, selectedOptions, optionsTotal, grandTotal, monitor, planPrice, meeting };
}

// 選んだ開始時間から、撮影延長を何個まで付けられるか（後ろの枠がカメラマンの受付中で、空いている分だけ）。
function maxExtendCount() {
  const plan = state.plans[state.planIndex];
  const d = state.days[state.dayIndex];
  if (!plan || !d || state.slotIndex == null) return 0;
  for (let n = EXTEND_MAX_COUNT; n > 0; n--) {
    if (canStartAt(state.takenIntervals, state.openSet, d.iso, state.slotIndex, (plan.duration_min || 30) + EXTEND_UNIT_MIN * n)) return n;
  }
  return 0;
}

function updateContactStickyTotal() {
  const total = `¥${currentSummary().grandTotal.toLocaleString()}`;
  document.getElementById('contact-sticky-total').textContent = total;
  renderPaymentSummary();
}

function goContactStep() {
  showStep('contact');
  document.getElementById('contact-back-link').onclick = (e) => { e.preventDefault(); goSlotStep(); };
  state.extendCount = Math.min(state.extendCount || 0, maxExtendCount());
  renderContactSummary();
  document.getElementById('f-name').value = state.name;
  document.getElementById('f-email').value = state.email;
  document.getElementById('f-phone').value = state.phone;
  genderEl.value = state.gender || '';
  sourceEl.value = state.source || '';
  document.getElementById('err-gender').style.display = 'none';
  document.getElementById('f-password').value = '';
  document.getElementById('err-password').style.display = 'none';
  showAuthNotice('');
  renderOptionTiles();
  document.getElementById('err-payment').style.display = 'none';
  document.getElementById('err-agree').style.display = 'none';
  updateContactStickyTotal();
  syncAuthFields().then(checkMonitorPrice).catch((err) => console.error(err));
}

// ログイン中のお客様がモニター価格を使えるなら、合計に反映する（サーバーでも自動で適用される）。
async function checkMonitorPrice(session) {
  if (!session) return;
  const has = await hasUnusedMonitorPrice();
  if (has === state.hasMonitorPrice) return;
  state.hasMonitorPrice = has;
  updateContactStickyTotal();
}

// 決済ページから戻ったとき・メールの確認から戻ったとき：入力は済んでいるので、お支払いの確認まで送る。
function scrollToPayment() {
  document.getElementById('pay-block').scrollIntoView({ block: 'start' });
}

function renderContactSummary() {
  const s = currentSummary();
  document.getElementById('contact-summary').innerHTML = tf('booking.contact.summary', {
    // 延長があるときは「45分＋延長30分」のように分けて見せる。
    name: state.photographer.name, plan: planNameText(s.plan.name),
    duration: s.extendCount ? tf('booking.option.extendDuration', { base: s.plan.duration_min, ext: s.extendCount * EXTEND_UNIT_MIN }) : s.plan.duration_min,
    date: s.d.dateLabel, day: weekdayText(s.d.label), start: s.startTime, end: s.endTime, area: areaText(s.areaLabel),
  });
}

// 撮影延長：個数を −／＋ で選ぶ。選んだ開始時間の後ろが埋まっていると、付けられる個数が減る。
function extendTileHtml(o) {
  const max = maxExtendCount();
  const n = Math.min(state.extendCount || 0, max);
  const active = n > 0;
  const stepBtn = (dir, disabled, label) => `<button type="button" class="extend-step pm-unbutton" data-dir="${dir}" aria-label="${label}" ${disabled ? 'disabled' : ''} style="width:36px;height:36px;border-radius:50%;border:1.5px solid ${disabled ? 'oklch(0.9 0.01 220)' : 'oklch(0.62 0.14 210)'};background:#fff;color:${disabled ? 'oklch(0.8 0.01 220)' : 'oklch(0.45 0.14 210)'};font:700 18px/1 var(--pm-font-num);cursor:${disabled ? 'default' : 'pointer'}">${dir < 0 ? '−' : '＋'}</button>`;
  const note = max === 0 ? t('booking.option.extendBlocked')
    : max < EXTEND_MAX_COUNT ? tf('booking.option.extendMax', { min: max * EXTEND_UNIT_MIN }) : '';
  return `<div class="option-tile option-extend" data-key="${o.key}" style="width:100%;border:${active ? '2px solid oklch(0.62 0.14 210)' : '1px solid var(--pm-border)'};border-radius:12px;padding:14px 16px;background:${active ? 'var(--pm-bg-mint)' : '#fff'};box-sizing:border-box">
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px">
      <div style="font:700 13px var(--pm-font-body);color:oklch(0.3 0.02 235)">${L(o, 'label')}</div>
      <div style="font:700 14px var(--pm-font-num);color:oklch(0.4 0.03 220);white-space:nowrap">+¥${o.price.toLocaleString()}<span style="font:600 11px var(--pm-font-body);color:var(--pm-text-3)">${t('booking.option.extendPer')}</span></div>
    </div>
    <div style="font:11px/1.6 var(--pm-font-body);color:var(--pm-text-3);margin-top:2px">${L(o, 'desc')}</div>
    <div style="display:flex;align-items:center;gap:10px;margin-top:10px">
      ${stepBtn(-1, n <= 0, t('booking.option.extendDec'))}
      <span id="extend-value" aria-live="polite" style="min-width:84px;text-align:center;white-space:nowrap;font:700 14px var(--pm-font-body);color:oklch(0.3 0.02 235)">${n ? tf('booking.option.extendValue', { min: n * EXTEND_UNIT_MIN, n }) : t('booking.option.extendNone')}</span>
      ${stepBtn(1, n >= max, t('booking.option.extendInc'))}
      ${n ? `<span style="margin-left:auto;white-space:nowrap;font:700 14px var(--pm-font-num);color:oklch(0.4 0.03 220)">+¥${(o.price * n).toLocaleString()}</span>` : ''}
    </div>
    ${note ? `<div style="font:11px/1.6 var(--pm-font-body);color:var(--pm-warn-text);margin-top:8px">${note}</div>` : ''}
  </div>`;
}

function renderOptionTiles() {
  // 服装コーディネートは、撮影日の5日前までの予約だけ（選んだ日が近いときは外して、選べない理由を出す）。
  const dayIso = state.days && state.dayIndex != null ? (state.days[state.dayIndex] || {}).iso : null;
  const coordinateOk = !dayIso || coordinateBookableFor(dayIso);
  if (!coordinateOk) state.options = state.options.filter((k) => k !== COORDINATE_OPTION_KEY);
  document.getElementById('option-tiles').innerHTML = optionsForPlan(state.plans[state.planIndex]).map((o) => {
    if (o.perUnit) return extendTileHtml(o);
    if (o.key === COORDINATE_OPTION_KEY && !coordinateOk) {
      return `<div class="option-tile" aria-disabled="true" style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:12px;border:1.5px dashed oklch(0.88 0.01 220);border-radius:14px;padding:14px 16px;background:oklch(0.98 0.004 220);opacity:.75">
        <div style="padding-left:32px">
          <div style="font:700 13px var(--pm-font-body);color:oklch(0.45 0.02 235)">${L(o, 'label')}</div>
          <div style="font:11px/1.6 var(--pm-font-body);color:var(--pm-warn-text)">${t('booking.option.coordinateTooLate')}</div>
        </div>
        <div style="font:700 14px var(--pm-font-num);color:oklch(0.6 0.02 220);white-space:nowrap">+¥${o.price.toLocaleString()}</div>
      </div>`;
    }
    const active = state.options.includes(o.key);
    return `<button type="button" data-key="${o.key}" class="option-tile pm-unbutton" aria-pressed="${active}" style="cursor:pointer;width:100%;display:flex;justify-content:space-between;align-items:center;gap:12px;border:${active ? '2px solid oklch(0.62 0.14 210)' : '1px solid var(--pm-border)'};border-radius:12px;padding:14px 16px;background:${active ? 'var(--pm-bg-mint)' : '#fff'}">
      <div style="display:flex;align-items:center;gap:12px">
        <span style="width:20px;height:20px;border-radius:6px;flex-shrink:0;${active ? 'background:var(--pm-brand-grad);color:#fff;display:flex;align-items:center;justify-content:center;font:700 12px sans-serif' : 'border:1.5px solid oklch(0.8 0.02 220)'}">${active ? '✓' : ''}</span>
        <div>
          <div style="font:700 13px var(--pm-font-body);color:oklch(0.3 0.02 235)">${L(o, 'label')}</div>
          <div style="font:11px var(--pm-font-body);color:var(--pm-text-3)">${L(o, 'desc')}</div>
        </div>
      </div>
      <div style="font:700 14px var(--pm-font-num);color:oklch(0.4 0.03 220);white-space:nowrap">+¥${o.price.toLocaleString()}</div>
    </button>`;
  }).join('');
  document.querySelectorAll('.extend-step').forEach((el) => {
    el.addEventListener('click', () => {
      const dir = Number(el.dataset.dir);
      state.extendCount = Math.max(0, Math.min(maxExtendCount(), (state.extendCount || 0) + dir));
      renderOptionTiles();
      renderContactSummary();
      updateContactStickyTotal();
      // 押したボタンが使えなくなったら、もう一方のボタンへフォーカスを移す。
      const same = document.querySelector(`.extend-step[data-dir="${dir}"]`);
      (same && !same.disabled ? same : document.querySelector(`.extend-step[data-dir="${-dir}"]`))?.focus();
    });
  });
  document.querySelectorAll('button.option-tile').forEach((el) => {
    el.addEventListener('click', () => {
      const key = el.dataset.key;
      state.options = state.options.includes(key) ? state.options.filter((k) => k !== key) : [...state.options, key];
      renderOptionTiles();
      updateContactStickyTotal();
      getSession().then(updateGenderRequirement);
      // renderOptionTiles() rebuilds every tile's markup, which would
      // otherwise drop keyboard focus off the tile the person just toggled —
      // restore it to the (new) element for the same option key.
      document.querySelector(`.option-tile[data-key="${key}"]`)?.focus();
    });
  });
}

function confirmRedirectUrl() {
  return `${location.origin}${location.pathname}?id=${encodeURIComponent(photographerId)}`;
}

// フォームの最後のボタンも、画面下の固定バーのボタンと同じ処理にする。
document.getElementById('contact-submit-inline').addEventListener('click', () => document.getElementById('contact-submit').click());

// 二度押しで、決済の呼び出しが2回起きないようにする。
let submitting = false;
document.getElementById('contact-submit').addEventListener('click', async () => {
  if (submitting) return;
  submitting = true;
  try { await submitContact(); } finally { submitting = false; }
});

async function submitContact() {
  const name = document.getElementById('f-name').value.trim();
  const email = document.getElementById('f-email').value.trim();
  const phone = normalizePhone(document.getElementById('f-phone').value);
  const passwordEl = document.getElementById('f-password');
  const passwordErr = document.getElementById('err-password');
  document.getElementById('err-name').style.display = name ? 'none' : 'block';
  document.getElementById('err-email').style.display = isValidEmail(email) ? 'none' : 'block';
  document.getElementById('err-phone').style.display = isValidPhone(phone) ? 'none' : 'block';
  passwordErr.style.display = 'none';
  showAuthNotice('');
  // The submit button is now a fixed bar at the bottom of the screen, so a
  // field error further up the form could otherwise go unseen — scroll it
  // into view rather than relying on the button and the error being adjacent.
  if (!name) { document.getElementById('f-name').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  if (!isValidEmail(email)) { document.getElementById('f-email').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  if (!isValidPhone(phone)) { document.getElementById('f-phone').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  state.name = name; state.email = email; state.phone = phone;

  const session = await getSession();
  const genderError = genderProblem(session);
  const genderErrEl = document.getElementById('err-gender');
  genderErrEl.textContent = genderError;
  genderErrEl.style.display = genderError ? 'block' : 'none';
  if (genderError) { genderEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  const password = passwordEl.value;
  if (!session && password.length < 6) {
    passwordErr.textContent = t('booking.contact.passwordTooShort');
    passwordErr.style.display = 'block';
    passwordEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }
  // 利用規約などへの同意（サーバーでも確かめ、同意日時を記録する）。
  if (!agreeBox.checked) {
    document.getElementById('err-agree').style.display = 'block';
    document.querySelector('.pm-agree').scrollIntoView({ block: 'center', behavior: 'smooth' });
    return;
  }

  setSubmitting(true);
  if (session) { await startCheckout(); return; }
  let leaving = false; // 決済ページへ移るあいだは、ボタンを押せないままにする
  try {
    // Saved before signing up so the confirmation link (which may open in a
    // new tab) lands back here with everything still filled in.
    state.resumeToPayment = false;
    saveDraft();
    const result = await signInOrSignUp({ email, password, name, gender: state.gender, redirectTo: confirmRedirectUrl() });
    if (result.status === 'signed_in') {
      leaving = true;
      syncAuthFields();
      await startCheckout();
    } else if (result.status === 'wrong_password') {
      passwordErr.textContent = t('booking.contact.wrongPassword');
      passwordErr.style.display = 'block';
      // Reset link returns here with the draft intact and goes straight to
      // payment, so forgetting the password doesn't mean starting over.
      const resetUrl = new URL('reset-password.html', location.href);
      resetUrl.searchParams.set('email', email);
      resetUrl.searchParams.set('next', confirmRedirectUrl());
      showAuthNotice(`<span class="pm-note-title">${t('booking.contact.forgotTitle')}</span><a href="${resetUrl.href}" id="forgot-in-booking" style="color:oklch(0.45 0.14 210);font-weight:700">${t('booking.contact.forgotLink')}</a>${t('booking.contact.forgotSuffix')}`);
      document.getElementById('forgot-in-booking').onclick = () => { state.resumeToPayment = true; saveDraft(); };
    } else {
      // confirm_email / email_not_confirmed: the account exists but the
      // session only starts once the emailed link is opened.
      state.resumeToPayment = true;
      saveDraft();
      showAuthNotice(`<span class="pm-note-title">${t('booking.contact.confirmEmailTitle')}</span>${tf('booking.contact.confirmEmailBody', { email: email.replace(/[<>&"]/g, '') })}<br><a href="#" id="resend-confirm" style="color:oklch(0.45 0.14 210);font-weight:700">${t('booking.contact.resendLink')}</a>`);
      document.getElementById('resend-confirm').onclick = async (e) => {
        e.preventDefault();
        try {
          await resendSignupEmail(email, confirmRedirectUrl());
          e.target.textContent = t('booking.contact.resendDone');
        } catch (err) {
          e.target.textContent = t('booking.contact.resendFailed');
          console.error(err);
        }
      };
    }
  } catch (err) {
    passwordErr.textContent = /rate limit|too many/i.test(err.message || '')
      ? t('booking.contact.rateLimited')
      : t('booking.contact.authFailed');
    passwordErr.style.display = 'block';
    console.error(err);
  } finally {
    if (!leaving) setSubmitting(false);
  }
}

// ---------- payment（連絡先の画面の最後） ----------
function renderPaymentSummary() {
  const s = currentSummary();
  const optionsHtml = s.selectedOptions.map((o) => `
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px">
      <span style="font:12px var(--pm-font-body);color:oklch(0.5 0.03 220)">${tf('booking.payment.optionLine', { label: L(o, 'label') })}</span>
      <span style="font:600 13px var(--pm-font-num);color:oklch(0.4 0.03 230)">+¥${o.price.toLocaleString()}</span>
    </div>`).join('');
  document.getElementById('payment-summary').innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px">
      <span style="font:13px var(--pm-font-body);color:oklch(0.45 0.03 220)">${tf('booking.payment.summaryDuration', { plan: planNameText(s.plan.name), duration: s.plan.duration_min })}</span>
      <span style="font:700 16px var(--pm-font-num);color:oklch(0.3 0.03 240)">${s.monitor ? `<span style="font:600 12px var(--pm-font-num);color:var(--pm-text-muted);text-decoration:line-through;margin-right:6px">¥${s.plan.price.toLocaleString()}</span>` : ''}¥${s.planPrice.toLocaleString()}</span>
    </div>
    ${s.monitor ? `<div style="font:700 12px var(--pm-font-body);color:oklch(0.45 0.14 160);margin-bottom:8px">${t('booking.payment.monitorApplied')}</div>` : ''}
    ${optionsHtml}
    <div style="border-top:1px solid oklch(0.88 0.02 210);margin:10px 0 8px"></div>
    <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px">
      <span style="font:700 13px var(--pm-font-body);color:oklch(0.35 0.03 220)">${t('booking.contact.total')}</span>
      <span style="font:700 22px var(--pm-font-num);color:oklch(0.3 0.03 240)">¥${s.grandTotal.toLocaleString()}</span>
    </div>
    ${s.meeting ? `<div style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-bottom:4px">${tf('booking.payment.meetingLine', { detail: escapeHtml(L(s.meeting, 'detail')) })} <a href="${mapUrlFor(s.meeting)}" target="_blank" rel="noopener noreferrer" style="color:oklch(0.45 0.14 210);font-weight:700">${t('booking.slot.meetingMap')} ↗</a></div>` : ''}
    <div style="font:12px var(--pm-font-body);color:var(--pm-text-3)">${tf('booking.payment.locationLine', { name: escapeHtml(state.photographer.name), area: areaText(s.areaLabel), date: s.d.dateLabel, day: weekdayText(s.d.label), start: s.startTime, end: s.endTime })}</div>`;
}

const agreeBox = document.getElementById('agree-terms');
agreeBox.addEventListener('change', () => { if (agreeBox.checked) document.getElementById('err-agree').style.display = 'none'; });

const submitButtons = ['contact-submit', 'contact-submit-inline'].map((id) => document.getElementById(id));
function setSubmitting(on) { submitButtons.forEach((b) => { b.disabled = on; }); }
// 決済ページからブラウザの「戻る」で戻ったときに、押せないままにならないようにする。
window.addEventListener('pageshow', (e) => { if (e.persisted) setSubmitting(false); });

// 予約を仮押さえして、Stripe の決済ページへ移る。
async function startCheckout() {
  const errorEl = document.getElementById('err-payment');
  errorEl.style.display = 'none';
  // 以前の「お支払い」画面にあたる段階（アクセス解析の数え方を変えないため、名前はそのまま）。
  trackEventOnce('booking_step_payment', 'booking_payment');
  const s = currentSummary();
  try {
    const session = await getSession();
    if (!session) throw new Error(t('booking.payment.loginRequired'));
    if (!state.email) state.email = session.user.email || '';
    // Saved so a canceled/abandoned Stripe Checkout can restore this exact
    // slot/contact selection instead of losing it on the redirect back.
    saveDraft();
    // アクセス解析：決済へ進んだ（個人情報は送らない）。
    trackEvent('begin_checkout', {
      currency: 'JPY',
      value: s.grandTotal,
      items: [{ item_id: s.plan.name, item_name: s.plan.name, price: s.planPrice },
        ...s.selectedOptions.map((o) => ({ item_id: o.key, item_name: o.label, price: o.price }))],
    });
    const data = await callApi('/api/checkout/create-session', {
      photographer_id: photographerId,
      plan_name: s.plan.name,
      booking_date: s.d.iso,
      start_time: s.startTime,
      area: state.selectedArea,
      customer_name: state.name,
      // Photographers see this in their booking list (and need the phone
      // number for day-of contact), so it is "email / phone". The phone is
      // required; the server rejects a booking without a valid one.
      customer_contact: `${state.email} / ${state.phone}`,
      option_keys: state.options.filter((k) => k !== EXTEND_OPTION_KEY),
      extend_count: s.extendCount,
      customer_gender: state.gender || undefined,
      referral_source: state.source || undefined,
      terms_agreed: agreeBox.checked,
    }, t('booking.payment.checkoutFailed'), t('booking.payment.checkoutFailedRetry'));
    location.href = data.url;
  } catch (err) {
    errorEl.textContent = err.message || t('booking.payment.checkoutFailedRetry');
    errorEl.style.display = 'block';
    scrollToPayment();
    console.error(err);
    setSubmitting(false);
  }
}

// ---------- render: confirm ----------
// Rendered only after returning from Stripe Checkout with `?paid_booking=`,
// using the real booking row (the webhook is what actually marks it paid —
// this page never trusts the redirect alone).
function showConfirmForBooking(booking) {
  showStep('confirm');
  // アクセス解析：予約（決済）完了。再読み込みで二重に数えないよう、予約ごとに1回だけ。
  trackEventOnce(`purchase_${booking.id}`, 'purchase', {
    transaction_id: booking.order_number || booking.id,
    currency: 'JPY',
    value: booking.total_price,
    items: [{ item_id: booking.plan_name, item_name: booking.plan_name, price: booking.plan_price },
      ...bookingOptionItems(booking).map((o) => ({ item_id: o.key || o.label, item_name: o.label, price: o.price }))],
  });
  document.getElementById('confirm-lead').textContent = tf('booking.confirm.lead', { name: state.photographer.name });
  const options = bookingOptionItems(booking);
  const optionsHtml = options.map((o) => `<div>${tf('booking.confirm.optionLine', { label: L(o, 'label'), price: o.price.toLocaleString() })}</div>`).join('');
  const dateLabel = `${Number(booking.booking_date.slice(5, 7))}/${Number(booking.booking_date.slice(8, 10))}`;
  document.getElementById('confirm-details').innerHTML = `
    ${booking.order_number ? `<div style="font:700 14px var(--pm-font-num);color:oklch(0.3 0.02 235)">${tf('booking.confirm.orderNumber', { n: escapeHtml(booking.order_number) })}</div>` : ''}
    <div>${tf('booking.confirm.photographer', { name: escapeHtml(state.photographer.name) })}</div>
    <div>${tf('booking.confirm.area', { area: areaText(booking.area) })}</div>
    <div>${tf('booking.confirm.datetime', { date: dateLabel, start: booking.start_time.slice(0, 5), end: booking.end_time.slice(0, 5) })}</div>
    <div>${tf('booking.confirm.plan', { plan: planNameText(booking.plan_name), price: booking.plan_price.toLocaleString() })}</div>
    ${optionsHtml}
    <div style="font:700 14px var(--pm-font-body);color:oklch(0.3 0.02 235)">${tf('booking.confirm.total', { total: booking.total_price.toLocaleString() })}</div>
    <div>${t('booking.confirm.paidVia')}</div>
    <div>${tf('booking.confirm.customerName', { name: booking.customer_name })}</div>
    <div>${tf('booking.confirm.customerContact', { contact: booking.customer_contact })}</div>
    <div style="margin-top:6px"><a href="${escapeHtml(googleCalendarUrl(bookingCalendarEvent(booking, { audience: 'customer', photographerName: state.photographer.name, origin: location.origin })))}" target="_blank" rel="noopener noreferrer" style="font:700 13px var(--pm-font-body);color:oklch(0.45 0.14 210);text-decoration:underline">${t('booking.confirm.gcal')}</a></div>`;
  renderConfirmPlace(booking);
  document.getElementById('confirm-sheet-btn').onclick = () => {
    sheetModal.open(booking.id, tf('booking.confirm.sheetOpenTitle', { date: dateLabel, start: booking.start_time.slice(0, 5), name: state.photographer.name }));
  };
}

// 予約完了ページの「撮影場所・集合場所」：撮影日の季節（17時以降は固定エリア）のスポットの写真と、
// 集合場所の写真（無ければ地図）。どちらも撮影日・開始時刻から決める（確定メールと同じ判定）。
function renderConfirmPlace(booking) {
  const el = document.getElementById('confirm-place');
  const spot = shootingSpotFor(booking.area, booking.booking_date, booking.start_time);
  const mp = meetingPointForArea(booking.area, booking.booking_date, booking.start_time);
  if (!spot && !mp) { el.style.display = 'none'; return; }
  const mapLink = (href) => `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="pm-confirm-place-map">${t('booking.slot.meetingMap')} ↗</a>`;
  const spotHtml = spot ? `
    <figure class="pm-confirm-place-item">
      ${spot.img ? `<img src="${escapeHtml(spot.img)}" alt="${escapeHtml(L(spot, 'imgAlt') || L(spot, 'name'))}" width="1200" height="800" loading="lazy">` : ''}
      <figcaption>
        <span class="pm-confirm-place-kind">${t('booking.confirm.spotLabel')}</span>
        <b>${escapeHtml(L(spot, 'name'))}</b>
        ${spot.evening ? `<span class="pm-confirm-place-note">${tf('booking.confirm.eveningNote', { place: escapeHtml(L(spot, 'eveningPlace')) })}</span>` : ''}
        ${spot.mapUrl ? mapLink(spot.mapUrl) : ''}
      </figcaption>
    </figure>` : '';
  const meetHtml = mp ? `
    <figure class="pm-confirm-place-item">
      ${mp.img
    ? `<img src="${escapeHtml(mp.img)}" alt="${escapeHtml(L(mp, 'detail'))}" width="1200" height="800" loading="lazy">`
    : `<iframe title="${escapeHtml(L(mp, 'detail'))}" src="https://www.google.com/maps?q=${encodeURIComponent(mp.mapQuery)}&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`}
      <figcaption>
        <span class="pm-confirm-place-kind">${t('booking.confirm.meetLabel')}</span>
        <b>${escapeHtml(L(mp, 'detail'))}</b>
        <span class="pm-confirm-place-note">${t('booking.confirm.meetNote')}</span>
        ${mapLink(mapUrlFor(mp))}
      </figcaption>
    </figure>` : '';
  el.innerHTML = `
    <div style="font:700 14px var(--pm-font-body);margin-bottom:14px">${t('booking.confirm.placeTitle')}</div>
    <div class="pm-confirm-place-grid">${spotHtml}${meetHtml}</div>`;
  el.style.display = '';
}

// ---------- init ----------
(async () => {
  try {
    const [photographer, plans, session] = await Promise.all([
      getPhotographer(photographerId), getPlans(photographerId), getSession(),
    ]);
    state.photographer = photographer;
    state.plans = plans;

    // Returning from Stripe Checkout takes priority over everything else,
    // including the is_visible gate below — a booking that already succeeded
    // must still be viewable even if the photographer went unavailable since.
    const paidBookingId = params.get('paid_booking');
    const canceled = params.get('canceled');
    // アクセス解析：Stripe の決済画面から戻ってきた（決済をやめた）。
    if (canceled) trackEvent('checkout_canceled');
    if (paidBookingId) {
      document.getElementById('pm-loading').remove();
      clearDraft();
      // The redirect back from Stripe can arrive before the webhook has
      // marked the booking paid: wait for it instead of claiming success.
      let booking = await getBooking(paidBookingId);
      if (booking.status === 'pending_payment') {
        showStep('confirm');
        document.querySelector('[data-i18n="booking.confirm.title"]').textContent = t('booking.confirm.checkingTitle');
        document.getElementById('confirm-lead').textContent = t('booking.confirm.checkingLead');
        for (let i = 0; i < 20 && booking.status === 'pending_payment'; i++) {
          await new Promise((r) => setTimeout(r, 3000));
          booking = await getBooking(paidBookingId);
        }
      }
      if (booking.status === 'pending_payment' || booking.status === 'canceled') {
        showStep('confirm');
        document.querySelector('[data-i18n="booking.confirm.title"]').textContent = t(booking.status === 'canceled' ? 'booking.confirm.failedTitle' : 'booking.confirm.slowTitle');
        document.getElementById('confirm-lead').textContent = t(booking.status === 'canceled' ? 'booking.confirm.failedLead' : 'booking.confirm.slowLead');
        document.getElementById('confirm-details').closest('.pm-card').style.display = 'none';
        return;
      }
      document.querySelector('[data-i18n="booking.confirm.title"]').textContent = t('booking.confirm.title');
      showConfirmForBooking(booking);
      return;
    }

    if (!isBookable(photographer)) {
      document.getElementById('pm-loading').textContent = t('booking.paused');
      return;
    }
    document.getElementById('pm-loading').remove();

    // Set the expectation early that login is a one-time step at the end, so
    // hitting the auth gate mid-flow isn't a surprise. Pointless once signed in.
    if (!session) {
      document.querySelectorAll('.pm-login-hint').forEach((el) => { el.style.display = 'block'; });
    }

    const restored = restoreDraft();
    const chosen = chosenPlanIndex(plans);
    allowedAreas();
    // 同意のチェックは、同じ予約の途中で戻ってきたとき（決済のキャンセル・メールの確認）だけ引き継ぐ。
    if (canceled && restored) {
      agreeBox.checked = !!state.agreed;
      await goSlotStepFromRestore();
      const errorEl = document.getElementById('err-payment');
      errorEl.textContent = t('booking.payment.canceledNotice');
      errorEl.style.display = 'block';
      scrollToPayment();
    } else if (restored && chosen >= 0 && chosen !== state.planIndex) {
      // 前に途中まで進めた下書きと、今回選んで来たプランが違うとき：今回のプランを優先し、日時は選び直す
      // （ご連絡先の入力は下書きのまま使う）。
      state.planIndex = chosen;
      state.dayIndex = null; state.slotIndex = null; state.resumeToPayment = false;
      goSlotStep();
    } else if (restored && state.resumeToPayment && session && state.dayIndex != null && state.slotIndex != null) {
      // Back from the sign-up confirmation or password-reset link: everything
      // was already entered, so go straight to the payment part.
      state.resumeToPayment = false;
      agreeBox.checked = !!state.agreed;
      saveDraft();
      await goSlotStepFromRestore();
      scrollToPayment();
    } else if (restored) {
      goSlotStepFromRestore();
    } else if (chosen >= 0) {
      state.planIndex = chosen;
      goSlotStep();
    } else {
      renderPlanStep();
      showStep('plan');
    }
  } catch (err) {
    const loadingEl = document.getElementById('pm-loading');
    if (loadingEl) loadingEl.textContent = t('booking.loadError');
    console.error(err);
  }
})();

async function goSlotStepFromRestore() {
  showStep('slot');
  bindSlotBackLink();
  renderSlotWho();
  await Promise.all([loadAvailability(), loadWeather()]);
  renderAreaChips();
  renderSlotGrid();
  if (state.dayIndex != null && state.slotIndex != null) {
    goContactStep();
  }
}
