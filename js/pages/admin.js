import { surveyDetailsHtml } from '../surveyView.js';
import { mountLayout } from '../layout.js';
import { requireRole, signOut } from '../auth.js';
import {
  getMyPhotographerRow, getOpenShifts, openShifts, closeShifts,
  getPhotographerBookings, getMessageCounts, getReadTimestamps, getStaffRewardsForPhotographer,
  getBankAccount, saveBankAccount, getCounselingSheetsForBookings, getSurveysForBookings, getCustomerHistory, saveCustomerNote, deliverBooking, ackBooking, lineLink, calendarFeed,
  sendMessage, notifyNewMessage, getBooking,
} from '../repo.js';
import { mountChatModal } from '../chat.js';
import { loadDailyWeather } from '../weather.js';
import { mountProfileEditor } from '../profileEditor.js';
import {
  AREAS, SLOT_TIMES, TOTAL_BOOKING_DAYS, WEEKDAY_JP, PENDING_PAYMENT_HOLD_MIN, buildBookingDays, weatherIconFor,
  EXTRA_OPTIONS, bookedOptionLabel, COUNSELING_QUESTIONS, meetingPointForArea, deliveryDueDate, photographerPayoutFor, recordedOrEstimatedTaxDeduction, isPayoutOption, staffRewardBasisDate, isValidDeliveryUrl, jstDateIso,
  awaitingPhotographerAck, PHOTOGRAPHER_ACK_HOURS, bookingCalendarEvent, googleCalendarUrl, addonWindowOpen,
} from '../data.js';
import { takenIntervalsFrom, openSetFrom, cellState as slotState } from '../availability.js';
import { escapeHtml } from '../util.js';

mountLayout();

const chatModal = mountChatModal(document.getElementById('pm-chat-mount'), { onClose: () => renderBookings().catch(console.error) });

const STATUS_LABEL = { paid: '確定', confirmed: '確定', requested: '依頼中', completed: '完了', canceled: 'キャンセル済' };
const STATUS_STYLE = {
  '確定': 'background:oklch(0.94 0.06 200);color:oklch(0.4 0.14 200)',
  '依頼中': 'background:oklch(0.95 0.05 85);color:oklch(0.5 0.13 75)',
  '完了': 'background:oklch(0.93 0.01 220);color:oklch(0.45 0.02 235)',
  'キャンセル済': 'background:oklch(0.93 0.008 220);color:oklch(0.55 0.02 220)',
};

const state = {
  photographerId: null,
  days: buildBookingDays(TOTAL_BOOKING_DAYS), // the same 30 days customers can book
  takenIntervals: {}, // iso -> [[startMin,endMin], ...]
  openSet: new Set(), // `${iso}|${time}` slots the photographer has opened (closed by default)
  bookings: [],
  staffRewards: [], // 異性スタッフ写真セレクトの報酬（このカメラマンが受取先のもの）
  area: AREAS[0],
  weather: null, // per-day { code, pop } aligned with `days`, or null if unavailable
};

// The forecast follows the photographer's own area (falling back to Nagoya
// while it's still 未設定), since the grid has no per-booking area.
async function loadWeather() {
  state.weather = await loadDailyWeather(state.area, state.days);
  document.getElementById('shift-weather-line').textContent = state.weather
    ? `天気予報は「${state.area.label}」の予報です。`
    : '天気予報を取得できませんでした。';
}

async function loadShifts() {
  const fromIso = state.days[0].iso;
  const toIso = state.days[state.days.length - 1].iso;
  state.openSet = openSetFrom(await getOpenShifts(state.photographerId, fromIso, toIso));
}

// Bookings that hold a slot: not canceled, and not an unpaid checkout that has
// already timed out (those slots are given back to customers, so the grid
// must show them as free too).
function computeTakenIntervals() {
  const holdMs = PENDING_PAYMENT_HOLD_MIN * 60 * 1000;
  state.takenIntervals = takenIntervalsFrom(state.bookings.filter((b) => {
    if (b.status === 'canceled') return false;
    if (b.status === 'pending_payment' && Date.now() - new Date(b.created_at).getTime() > holdMs) return false;
    return true;
  }));
}

function cellState(iso, time) {
  return slotState(state.takenIntervals, state.openSet, iso, time);
}

// 枠の見た目（予約済み／休み／受付中）。全体の描画と、1マスだけの更新の両方で使う。
function cellLook(st) {
  if (st === 'booked') return { mark: '予約', style: 'background:oklch(0.9 0.02 260);color:oklch(0.4 0.06 260);cursor:not-allowed;font-weight:600' };
  if (st === 'closed') return { mark: '休', style: 'background:oklch(0.96 0.006 220);color:oklch(0.55 0.02 220);border:1px dashed oklch(0.85 0.02 220);cursor:pointer;font-weight:600' };
  return { mark: '○', style: 'background:var(--pm-accent-grad);color:#fff;cursor:pointer;font-weight:700' };
}
const slotKey = (iso, time) => `${iso}|${time}`;
const updateOpenCount = () => {
  let n = 0;
  state.days.forEach((d) => SLOT_TIMES.forEach((time) => { if (cellState(d.iso, time) === 'open') n++; }));
  document.getElementById('open-count-line').textContent = `受付中の枠：${n}`;
};
// 1マスだけ、画面の見た目を今の状態に合わせる（全体を描き直さない）。
function paintCell(el) {
  const st = cellState(el.dataset.day, el.dataset.time);
  const v = cellLook(st);
  el.dataset.state = st;
  el.setAttribute('style', v.style);
  el.textContent = v.mark;
}
// 開く／休みにする：先に画面と手元の状態を変え（すぐ反応する）、保存は裏で行う。失敗したら元に戻す。
function applyLocally(rows, open) {
  const before = rows.map((r) => [slotKey(r.shift_date, r.start_time), state.openSet.has(slotKey(r.shift_date, r.start_time))]);
  rows.forEach((r) => { const k = slotKey(r.shift_date, r.start_time); if (open) state.openSet.add(k); else state.openSet.delete(k); });
  return () => before.forEach(([k, was]) => { if (was) state.openSet.add(k); else state.openSet.delete(k); });
}

// 保存は1つずつ順番に行う（開く→すぐ休みに、のように続けて押しても、順番が入れ替わらないように）。
let writeChain = Promise.resolve();
const enqueueWrite = (fn) => { const run = writeChain.then(fn); writeChain = run.catch(() => {}); return run; };
// 保存に失敗したとき：サーバーの状態を読み直して、画面を合わせる。
async function resyncShifts() {
  try { await loadShifts(); renderGrid(); } catch (err) { console.error(err); }
}

function renderGrid() {
  const grid = document.getElementById('shift-grid');
  grid.style.gridTemplateColumns = `48px repeat(${state.days.length}, minmax(44px,1fr))`;
  grid.style.minWidth = (48 + state.days.length * 46) + 'px';

  let html = '<div></div>';
  state.days.forEach((d, i) => {
    const w = state.weather && state.weather[i];
    const wi = weatherIconFor(w ? w.code : null);
    const pop = w && w.pop != null ? w.pop + '%' : '';
    html += `<div class="pm-cal-daylabel" style="color:${d.labelColor}">${d.label}<br><span style="font:400 11px var(--pm-font-num);color:var(--pm-text-3)">${d.dateLabel}</span><br><span style="font:700 17px var(--pm-font-body);color:${wi.color}">${wi.icon}</span> <span style="font:600 11px var(--pm-font-body);color:var(--pm-text-3)">${pop}</span></div>`;
  });

  let openCount = 0;
  SLOT_TIMES.forEach((time) => {
    html += `<div class="pm-cal-time">${time}</div>`;
    state.days.forEach((d) => {
      const st = cellState(d.iso, time);
      if (st === 'open') openCount++;
      const v = cellLook(st);
      html += `<div class="pm-cal-cell" data-day="${d.iso}" data-time="${time}" data-state="${st}" style="${v.style}">${v.mark}</div>`;
    });
  });
  grid.innerHTML = html;
  document.getElementById('open-count-line').textContent = `受付中の枠：${openCount}`;
}

// マスのタップは、グリッドに1つだけ付ける（780個にそれぞれ付けない）。
// 押した瞬間に見た目を切り替え、保存は裏で行う。通信を待たないので、軽く動く。
document.getElementById('shift-grid').addEventListener('click', async (e) => {
  const el = e.target.closest('.pm-cal-cell[data-state]');
  if (!el || el.dataset.state === 'booked') return;
  const row = [{ shift_date: el.dataset.day, start_time: el.dataset.time }];
  const open = el.dataset.state !== 'open';
  applyLocally(row, open);
  paintCell(el);
  updateOpenCount();
  try {
    await enqueueWrite(() => (open ? openShifts(state.photographerId, row) : closeShifts(state.photographerId, row)));
  } catch (err) {
    console.error(err);
    alert('更新に失敗しました。通信を確認して、もう一度お試しください。');
    await resyncShifts();
  }
});

// ---- 「まとめて設定する」: time range × weekdays over the 30 displayed days ----
const tplFrom = document.getElementById('tpl-from');
const tplTo = document.getElementById('tpl-to');
tplFrom.innerHTML = SLOT_TIMES.map((t) => `<option value="${t}">${t}</option>`).join('');
tplTo.innerHTML = SLOT_TIMES.concat(['22:00']).map((t) => `<option value="${t}">${t}</option>`).join('');
tplFrom.value = '10:00';
tplTo.value = '18:00';
// Monday first reads more naturally than Sunday first for a work schedule.
const TPL_DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
document.getElementById('tpl-days').innerHTML = TPL_DAY_ORDER.map((dow) => `
  <label style="display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="tpl-day" value="${dow}" ${dow === 0 || dow === 6 ? 'checked' : ''}>${WEEKDAY_JP[dow]}</label>`).join('');

// Slots (not already booked) matching the chosen time range and weekdays.
function templateRows() {
  const days = new Set([...document.querySelectorAll('.tpl-day:checked')].map((el) => Number(el.value)));
  const from = tplFrom.value;
  const to = tplTo.value;
  const rows = [];
  state.days.forEach((d) => {
    if (!days.has(d.date.getDay())) return;
    SLOT_TIMES.forEach((time) => {
      if (time >= from && time < to && cellState(d.iso, time) !== 'booked') rows.push({ shift_date: d.iso, start_time: time });
    });
  });
  return rows;
}

async function applyTemplate(btn, apply, emptyMessage) {
  if (tplFrom.value >= tplTo.value) { alert('終了時刻は開始時刻より後にしてください。'); return; }
  const rows = templateRows();
  if (!rows.length) { alert(emptyMessage); return; }
  btn.disabled = true;
  try {
    // 先に画面を切り替え、保存が終わったら完了（読み直しはしない）。失敗したときだけ読み直す。
    applyLocally(rows, apply === openShifts);
    renderGrid();
    await enqueueWrite(() => apply(state.photographerId, rows));
  } catch (err) {
    alert('更新に失敗しました。');
    console.error(err);
    await resyncShifts();
  } finally {
    btn.disabled = false;
  }
}

document.getElementById('btn-tpl-open').addEventListener('click', (e) => applyTemplate(e.currentTarget, openShifts, '曜日を1つ以上選んでください。'));
document.getElementById('btn-tpl-close').addEventListener('click', (e) => applyTemplate(e.currentTarget, closeShifts, '曜日を1つ以上選んでください。'));

document.getElementById('btn-all-closed').addEventListener('click', async () => {
  if (!confirm('表示中の30日間の受付中の枠を、すべて休みに設定します。よろしいですか？')) return;
  const btn = document.getElementById('btn-all-closed');
  btn.disabled = true;
  try {
    const rows = [];
    state.days.forEach((d) => {
      SLOT_TIMES.forEach((time) => {
        if (cellState(d.iso, time) === 'open') rows.push({ shift_date: d.iso, start_time: time });
      });
    });
    applyLocally(rows, false);
    renderGrid();
    await enqueueWrite(() => closeShifts(state.photographerId, rows));
  } catch (err) {
    alert('更新に失敗しました。');
    console.error(err);
    await resyncShifts();
  } finally {
    btn.disabled = false;
  }
});

const CANCEL_REASON_TEXT = { customer: 'お客様がキャンセル', no_show: '遅刻（15分以上）のため当日キャンセル扱い', system: '決済の取り消し', ops: '運営がキャンセル' };
const yen = (n) => `¥${Number(n || 0).toLocaleString()}`;
const fmtDate = (iso) => `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}`;
const shootStarted = (b) => new Date(`${b.booking_date}T${b.start_time.slice(0, 5)}:00+09:00`) <= new Date();

// What the photographer sees for one booking: everything needed for the day
// (time, place, plan, options, contact), the counseling answers, delivery.
function displayStatus(b) {
  if (b.status === 'canceled') return 'キャンセル済';
  if (b.delivered_at) return '納品済み';
  if (shootStarted(b)) return '撮影済み（未納品）';
  return STATUS_LABEL[b.status] || b.status;
}

// 撮影日以降に追加して支払われたオプション。支払いごとに「支払い済み 14:05」を付けて、ひと目で分かるようにする。
function addedOptionsHtml(added) {
  const groups = [];
  added.forEach((o) => {
    const g = groups.find((x) => x.id === o.addon_id);
    if (g) g.items.push(o); else groups.push({ id: o.addon_id, paidAt: o.paid_at, items: [o] });
  });
  return groups.map((g) => {
    const at = g.paidAt ? new Date(g.paidAt).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
    const names = g.items.map((o) => `${escapeHtml(o.label.replace('（当日追加）', ''))}${isPayoutOption(o) ? '' : '（報酬対象外）'}`).join('、');
    return `<div style="margin-top:4px;padding:8px 12px;border-radius:10px;background:oklch(0.95 0.06 150);color:oklch(0.3 0.09 155);font:700 12px/1.7 var(--pm-font-body)">✓ 追加オプション・お支払い済み${at ? `（${at}）` : ''}<div style="font-weight:600">${names}</div></div>`;
  }).join('');
}

// 「オプション追加のリンクを送る」のあと、支払いが反映されるまで予約を数秒おきに確かめる（最長30分）。
// 反映されたら予約カードを更新して、カメラマンに知らせる。予約ID -> { known: Set(addon_id), until }
const addonWatch = {};
const ADDON_WATCH_MS = 30 * 60 * 1000;
const ADDON_POLL_MS = 5000;
let addonPoll = null;
const addonIdsOf = (b) => new Set((b.options || []).filter((o) => o.addon_id).map((o) => o.addon_id));

function watchAddon(b) {
  addonWatch[b.id] = { known: addonIdsOf(b), until: Date.now() + ADDON_WATCH_MS };
  if (!addonPoll) addonPoll = setInterval(checkAddonWatch, ADDON_POLL_MS);
}

let addonChecking = false;
async function checkAddonWatch() {
  if (addonChecking) return;
  const ids = Object.keys(addonWatch);
  if (!ids.length) { clearInterval(addonPoll); addonPoll = null; return; }
  addonChecking = true;
  try {
    let changed = false;
    const paidNotes = [];
    for (const id of ids) {
      const w = addonWatch[id];
      let fresh;
      try { fresh = await getBooking(id); } catch (err) { continue; }
      const newly = (fresh.options || []).filter((o) => o.addon_id && !w.known.has(o.addon_id));
      if (newly.length || fresh.status === 'canceled' || Date.now() > w.until) {
        delete addonWatch[id];
        changed = true;
      }
      const i = state.bookings.findIndex((x) => x.id === id);
      if (i >= 0) state.bookings[i] = fresh;
      if (newly.length) paidNotes.push(`${fresh.customer_name || '依頼者'} 様：${newly.map((o) => bookedOptionLabel(o)).join('、')}`);
    }
    if (changed) await renderBookings();
    if (paidNotes.length) alert(`お支払いが確認できました。\n\n${paidNotes.join('\n')}\n\n予約カードに「追加オプション・お支払い済み」と表示されています。`);
  } finally {
    addonChecking = false;
  }
}
// 画面に戻ってきたら（スマホでほかのアプリを見ていた後など）、すぐに確かめる。
document.addEventListener('visibilitychange', () => { if (!document.hidden && Object.keys(addonWatch).length) checkAddonWatch(); });

// 新規・リピートの札（同じ電話番号の予約を、キャンセルを除いて数える）
function visitPillHtml(b, h) {
  if (!h || !h.known || b.status === 'canceled') return '';
  const style = 'padding:3px 10px;border-radius:100px;font:700 11px var(--pm-font-body);white-space:nowrap';
  return h.visit > 1
    ? `<span style="${style};background:oklch(0.94 0.06 300);color:oklch(0.45 0.15 300)">リピート（${h.visit}回目）</span>`
    : `<span style="${style};background:oklch(0.95 0.05 140);color:oklch(0.42 0.12 150)">新規</span>`;
}

// お客様メモ（カメラマン用。お客様には見えない）。前回までのメモと、この予約のメモ。
function customerNotesHtml(b, h) {
  if (!h || b.status === 'canceled') return '';
  const past = (h.notes || []).map((n) => `<li style="margin:0 0 6px"><span style="color:var(--pm-text-3)">${escapeHtml(n.date)}　${n.mine ? 'あなた' : escapeHtml(n.photographer || 'カメラマン')}</span><div style="white-space:pre-wrap;color:oklch(0.3 0.03 235)">${escapeHtml(n.note)}</div></li>`).join('');
  const open = past || h.note ? ' open' : '';
  return `<details class="pm-cnote"${open} style="margin-top:12px;border-top:1px dashed oklch(0.88 0.02 220);padding-top:10px;font:12px/1.7 var(--pm-font-body)">
    <summary style="cursor:pointer;font-weight:700;color:oklch(0.4 0.08 235)">お客様メモ（カメラマン用）${past ? `<span style="font-weight:400;color:var(--pm-text-3)">　前回までのメモ ${h.notes.length}件</span>` : ''}</summary>
    ${past ? `<div style="background:oklch(0.97 0.02 300);border-radius:10px;padding:10px 12px;margin:8px 0"><div style="font-weight:700;margin-bottom:6px;color:oklch(0.45 0.12 300)">前回までのメモ</div><ul style="list-style:none;margin:0;padding:0">${past}</ul></div>` : ''}
    <label style="display:block;margin:8px 0 4px;color:oklch(0.4 0.02 235)">この撮影のメモ（次に撮るときの参考に）</label>
    <textarea class="pm-input pm-cnote-text" data-booking-id="${b.id}" rows="3" maxlength="1000" placeholder="例）左側からの角度が好み／笑顔は少し控えめが好き／前回はカフェで撮影" style="width:100%;resize:vertical">${escapeHtml(h.note || '')}</textarea>
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:6px">
      <button type="button" class="pm-btn-outline btn-cnote-save" data-booking-id="${b.id}" style="font-size:12px;padding:6px 14px">メモを保存</button>
      <span class="pm-cnote-status" style="color:var(--pm-text-3)"></span>
    </div>
    <div style="font:11px/1.7 var(--pm-font-body);color:var(--pm-text-3);margin-top:6px">お客様には表示されません。運営と、次にこのお客様（同じ電話番号）を担当するカメラマンが見られます。容姿や体型など、ご本人が見て傷つく内容は書かないでください。</div>
  </details>`;
}

function bookingCardHtml(b, meta) {
  const statusLabel = displayStatus(b);
  const canceled = b.status === 'canceled';
  const optionOf = (o) => { const def = EXTRA_OPTIONS.find((x) => x.key === o.key); return def && { ...def, label: bookedOptionLabel(o), addon_id: o.addon_id, paid_at: o.paid_at }; };
  // 予約時のオプションと、撮影日以降に追加して支払われたオプション（addon_id つき）を分けて見せる。
  const options = (b.options || []).filter((o) => !o.addon_id).map(optionOf).filter(Boolean);
  const added = (b.options || []).filter((o) => o.addon_id).map(optionOf).filter(Boolean);
  const mp = meetingPointForArea(b.area, b.booking_date, b.start_time);
  const due = deliveryDueDate(b);
  const overdue = !canceled && !b.delivered_at && jstDateIso() > due.date;
  const lines = [
    `${b.booking_date}（${b.start_time.slice(0, 5)}〜${b.end_time.slice(0, 5)}）${b.order_number ? `<span style="font:11px var(--pm-font-num);color:var(--pm-text-muted);margin-left:8px">注文番号 ${escapeHtml(b.order_number)}</span>` : ''}`,
    `${escapeHtml(b.plan_name || '')}${b.monitor_application_id ? '（モニター価格）' : ''}${options.length ? `　オプション：${options.map((o) => `${escapeHtml(o.label)}${isPayoutOption(o) ? '' : '<span style="color:var(--pm-text-muted)">（報酬対象外）</span>'}`).join('、')}` : added.length ? '' : '　オプションなし'}`,
    `${escapeHtml(b.area || '')}${mp ? `　集合：${escapeHtml(mp.detail)}` : ''}`,
    `連絡先：${escapeHtml(b.customer_contact || '-')}`,
  ];
  if (added.length) lines.splice(2, 0, addedOptionsHtml(added));
  if (!canceled && addonWatch[b.id]) lines.splice(2, 0, '<span style="display:inline-block;margin-top:2px;padding:6px 10px;border-radius:10px;background:oklch(0.96 0.05 80);color:oklch(0.42 0.1 60);font-weight:700">お支払い待ち… お客様が支払うと、ここに自動で表示されます（この画面を開いたままにしてください）</span>');
  if (b.rescheduled_count) lines.push(`日程変更あり（変更前：${b.previous_booking_date} ${String(b.previous_start_time || '').slice(0, 5)}〜）`);
  if (canceled) {
    lines.push(`${CANCEL_REASON_TEXT[b.cancel_reason] || 'キャンセル'}${b.photographer_cancel_comp ? `　補償 ${yen(b.photographer_cancel_comp)}` : ''}`);
  } else {
    lines.push(b.delivered_at
      ? `納品済み（${b.delivered_at.slice(0, 10)}）`
      : `<span style="${overdue ? 'color:var(--pm-warn-text);font-weight:700' : ''}">納品期限：${fmtDate(due.date)}${due.speed ? '（スピード納品）' : ''}${overdue ? '　期限を過ぎています' : ''}</span>`);
  }
  // インボイス未登録の人は、未登録者の報酬額（明細と同じ）。
  const payout = photographerPayoutFor(b) - recordedOrEstimatedTaxDeduction(b, state.photographer);
  if (payout) lines.push(`報酬：${yen(payout)}　${b.payout_status === 'released' ? '送金済み' : '未送金'}`);
  const awaitingAck = awaitingPhotographerAck(b);
  if (awaitingAck) lines.push(`<b style="color:var(--pm-warn-text)">未確認：内容を確認したら「確認しました」を押してください（${PHOTOGRAPHER_ACK_HOURS}時間以内に確認がない場合、運営からご連絡します）</b>`);
  else if (b.photographer_ack_at && !canceled) lines.push(`確認済み（${new Date(b.photographer_ack_at).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}）`);

  const btn = 'display:flex;align-items:center;gap:6px;border-radius:100px;padding:9px 14px;font:700 12px var(--pm-font-body);cursor:pointer;white-space:nowrap';
  const actions = [];
  if (awaitingAck) actions.push(`<button data-booking-id="${b.id}" class="btn-ack" style="${btn};background:var(--pm-brand-grad);border:none;color:#fff">確認しました</button>`);
  actions.push(`<button data-booking-id="${b.id}" class="btn-chat" style="position:relative;${btn};background:var(--pm-brand-grad-soft);border:none;color:#fff">
      メッセージ${meta.hasUnread ? `<span class="pm-unread-badge">${meta.unreadLabel}</span>` : ''}
    </button>`);
  if (!canceled) {
    actions.push(`<button data-booking-id="${b.id}" class="btn-sheet-view" style="${btn};background:#fff;border:1.5px solid oklch(0.86 0.03 215);color:oklch(0.4 0.06 235)">カウンセリング${meta.sheetDone ? '（回答あり）' : '（未回答）'}</button>`);
    // 撮影日から納品前まで：お客様に「オプション追加」のリンクをメッセージで送る（支払いはお客様のマイページで）。
    if (addonWindowOpen(b)) actions.push(`<button data-booking-id="${b.id}" class="btn-addon-link" style="${btn};background:#fff;border:1.5px solid oklch(0.86 0.03 215);color:oklch(0.4 0.06 235)">オプション追加のリンクを送る</button>`);
    if (shootStarted(b)) actions.push(`<button data-booking-id="${b.id}" class="btn-deliver" style="${btn};background:#fff;border:1.5px solid oklch(0.62 0.14 210);color:oklch(0.4 0.12 215)">${b.delivered_at ? '納品リンクを変更' : '納品する'}</button>`);
    else {
      const gcal = googleCalendarUrl(bookingCalendarEvent(b, { audience: 'photographer', origin: location.origin }));
      actions.push(`<a href="${escapeHtml(gcal)}" target="_blank" rel="noopener noreferrer" style="${btn};background:#fff;border:1.5px solid oklch(0.86 0.03 215);color:oklch(0.4 0.06 235);text-decoration:none">Googleカレンダーに追加</a>`);
    }
  }
  return `
  <div class="pm-card" style="padding:18px 20px;${canceled ? 'background:var(--pm-bg)' : ''}">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap">
      <span style="font:700 15px var(--pm-font-body)">${escapeHtml(b.customer_name || '依頼者')}</span>
      ${visitPillHtml(b, meta.history)}
      ${awaitingAck ? '<span style="padding:3px 10px;border-radius:100px;font:700 11px var(--pm-font-body);white-space:nowrap;background:oklch(0.95 0.06 70);color:oklch(0.45 0.13 55)">未確認</span>' : ''}
      <span style="padding:3px 10px;border-radius:100px;font:700 11px var(--pm-font-body);white-space:nowrap;${STATUS_STYLE[statusLabel] || 'background:oklch(0.94 0.04 210);color:oklch(0.4 0.1 220)'}">${escapeHtml(statusLabel)}</span>
    </div>
    <div style="font:12px/1.8 var(--pm-font-body);color:var(--pm-text-3)">${lines.map((l, i) => `<div style="${i === 0 ? 'font:13px var(--pm-font-body);color:oklch(0.35 0.02 235)' : ''}">${l}</div>`).join('')}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">${actions.join('')}</div>
    ${customerNotesHtml(b, meta.history)}
    ${surveyDetailsHtml(meta.surveys)}
  </div>`;
}

// Upcoming first (soonest first), then past shoots (newest first). Unpaid
// checkouts aren't bookings yet, so they're not listed.
function sortedBookings() {
  const list = state.bookings.filter((b) => b.status !== 'pending_payment');
  const today = jstDateIso();
  const upcoming = list.filter((b) => b.booking_date >= today && b.status !== 'canceled');
  const rest = list.filter((b) => !upcoming.includes(b)).sort((a, b) => (a.booking_date < b.booking_date ? 1 : -1));
  return [...upcoming, ...rest];
}

let sheetsByBooking = {};

async function renderBookings() {
  const el = document.getElementById('pm-bookings');
  const list = sortedBookings();
  renderEarnings();
  if (!list.length) {
    el.innerHTML = '<div class="pm-empty">予約はまだありません。</div>';
    return;
  }
  const ids = list.map((b) => b.id);
  // お客様メモは、データベースの準備（supabase/schema.sql の「お客様メモ」）前などで読めなくても、予約一覧は出す
  const [counts, reads, sheets, surveys, history] = await Promise.all([getMessageCounts(ids), getReadTimestamps(ids), getCounselingSheetsForBookings(ids), getSurveysForBookings(ids).catch(() => ({})), getCustomerHistory(ids).catch((err) => { console.warn('customer notes', err); return {}; })]);
  sheetsByBooking = sheets;

  function metaFor(id) {
    const msgs = counts[id] || [];
    const lastRead = (reads[id] && reads[id].pro) || '1970-01-01T00:00:00Z';
    const unread = msgs.filter((m) => m.sender_role === 'client' && m.created_at > lastRead).length;
    const sheet = sheets[id];
    return { hasUnread: unread > 0, unreadLabel: unread > 9 ? '9+' : String(unread), sheetDone: !!(sheet && sheet.submitted_at), surveys: surveys[id] || null, history: history[id] || null };
  }

  el.innerHTML = list.map((b) => bookingCardHtml(b, metaFor(b.id))).join('');
  const find = (btn) => state.bookings.find((x) => x.id === btn.dataset.bookingId);
  el.querySelectorAll('.btn-chat').forEach((btn) => {
    btn.addEventListener('click', () => {
      const b = find(btn);
      chatModal.open(b.id, 'pro', b.customer_name || '依頼者', `${b.booking_date} ${b.start_time.slice(0, 5)}〜`);
    });
  });
  el.querySelectorAll('.btn-ack').forEach((btn) => btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      await ackBooking(btn.dataset.bookingId);
      state.bookings = await getPhotographerBookings(state.photographerId);
      await renderBookings();
    } catch (err) {
      alert(err.message || '確認の登録に失敗しました。');
      btn.disabled = false;
    }
  }));
  el.querySelectorAll('.btn-sheet-view').forEach((btn) => btn.addEventListener('click', () => openSheetView(find(btn))));
  el.querySelectorAll('.btn-cnote-save').forEach((btn) => btn.addEventListener('click', async () => {
    const box = btn.closest('.pm-cnote');
    const text = box.querySelector('.pm-cnote-text');
    const status = box.querySelector('.pm-cnote-status');
    btn.disabled = true;
    status.textContent = '保存しています…';
    try {
      await saveCustomerNote(btn.dataset.bookingId, text.value);
      status.textContent = '保存しました';
      setTimeout(() => { status.textContent = ''; }, 2000);
    } catch (err) {
      status.textContent = err.message || 'メモを保存できませんでした。';
    } finally {
      btn.disabled = false;
    }
  }));
  el.querySelectorAll('.btn-addon-link').forEach((btn) => btn.addEventListener('click', async () => {
    const b = find(btn);
    const url = `${location.origin}/mypage.html?addon=${encodeURIComponent(b.id)}`;
    const text = `オプションの追加はこちらから、カードでお支払いいただけます（ログインが必要です）。\n${url}\n\n※撮影延長・スピード納品は撮影日の当日のみ、そのほかのオプションは納品前まで追加できます。`;
    if (!confirm(`${b.customer_name || '依頼者'} 様に、メッセージで次の案内を送ります。\n\n${text}\n\n送信しますか？`)) return;
    btn.disabled = true;
    try {
      await sendMessage(b.id, 'pro', text);
      notifyNewMessage(b.id);
      watchAddon(b);
      await renderBookings();
      alert('送信しました。お客様がお支払いを済ませると、この画面に自動で「お支払い済み」と表示されます（画面を開いたままにしてください）。メールでもお知らせします。');
    } catch (err) {
      alert('送信できませんでした。時間をおいて、もう一度お試しください。');
      console.error(err);
    } finally {
      btn.disabled = false;
    }
  }));
  el.querySelectorAll('.btn-deliver').forEach((btn) => btn.addEventListener('click', async () => {
    const b = find(btn);
    const url = prompt(`${b.customer_name || '依頼者'} 様（${b.booking_date}）の撮影データのGoogleドライブのフォルダのリンク（https://drive.google.com/… 共有：リンクを知っている全員が閲覧可）を入力してください。\nお客様にメールで届き、マイページにも表示されます。`, b.delivery_url || '');
    if (url === null) return;
    if (!isValidDeliveryUrl(url.trim())) { alert('「https://」から始まるURLを入力してください。'); return; }
    btn.disabled = true;
    try {
      await deliverBooking(b.id, url.trim());
      alert(b.delivered_at ? '納品リンクを更新しました。お客様にメールでお知らせしました。' : '納品済みにしました。お客様にリンクをメールでお送りしました。');
      state.bookings = await getPhotographerBookings(state.photographerId);
      await renderBookings();
    } catch (err) {
      alert(err.message || '納品の登録に失敗しました。');
      btn.disabled = false;
    }
  }));
}

// ---- 事前カウンセリングの回答（読み取り専用） ----
const sheetMount = document.getElementById('pm-sheetview-mount');
sheetMount.innerHTML = `
  <div class="pm-modal-overlay" id="sv-overlay">
    <div class="pm-modal-backdrop" id="sv-backdrop"></div>
    <div class="pm-modal-sheet pm-sheet-modal" style="height:auto;max-height:92vh" role="dialog" aria-modal="true" aria-labelledby="sv-title">
      <div class="pm-modal-head">
        <div style="min-width:0">
          <div id="sv-title" style="font:700 16px var(--pm-font-body);color:oklch(0.24 0.02 245)">事前カウンセリングの回答</div>
          <div id="sv-label" style="font:11px var(--pm-font-body);color:var(--pm-text-3)"></div>
        </div>
        <button class="pm-modal-close" id="sv-close" aria-label="閉じる">×</button>
      </div>
      <div class="pm-sheet-body" id="sv-body"></div>
    </div>
  </div>`;
const svOverlay = document.getElementById('sv-overlay');
const closeSheetView = () => svOverlay.classList.remove('is-open');
document.getElementById('sv-close').addEventListener('click', closeSheetView);
document.getElementById('sv-backdrop').addEventListener('click', closeSheetView);

function openSheetView(b) {
  const sheet = sheetsByBooking[b.id];
  const answers = (sheet && sheet.answers) || {};
  document.getElementById('sv-label').textContent = `${b.customer_name || '依頼者'} 様 ・ ${b.booking_date} ${b.start_time.slice(0, 5)}〜`;
  const answered = COUNSELING_QUESTIONS.filter((q) => {
    const v = answers[q.id];
    return Array.isArray(v) ? v.length : v && String(v).trim();
  });
  document.getElementById('sv-body').innerHTML = answered.length
    ? answered.map((q) => {
      const v = answers[q.id];
      return `<div style="margin-bottom:16px"><div style="font:700 12px var(--pm-font-body);color:var(--pm-text-3);margin-bottom:4px">${escapeHtml(q.label)}</div>
        <div style="font:14px/1.7 var(--pm-font-body);color:oklch(0.3 0.02 235);white-space:pre-wrap">${escapeHtml(Array.isArray(v) ? v.join('、') : v)}</div></div>`;
    }).join('')
    : '<div class="pm-empty">まだ回答がありません。お客様が回答すると、ここに表示されます。</div>';
  svOverlay.classList.add('is-open');
}

// ---- 報酬（撮影月ごと） ----
function renderEarnings() {
  const el = document.getElementById('pm-earnings');
  const rows = state.bookings.filter((b) => photographerPayoutFor(b) > 0 && b.status !== 'pending_payment' && (b.status === 'canceled' || shootStarted(b)));
  if (!rows.length && !state.staffRewards.length) { el.innerHTML = '<div class="pm-empty">まだ報酬の対象になる撮影はありません。</div>'; return; }
  const months = {};
  rows.forEach((b) => {
    const m = b.booking_date.slice(0, 7);
    const g = (months[m] = months[m] || { total: 0, released: 0, count: 0, undelivered: 0 });
    // インボイス未登録の人は、未登録者の報酬額（旧ルールは消費税相当額を差し引いた後の額。明細と同じ）。
    const amount = photographerPayoutFor(b) - recordedOrEstimatedTaxDeduction(b, state.photographer);
    g.total += amount; g.count += 1;
    if (b.payout_status === 'released') g.released += amount;
    if (b.status !== 'canceled' && !b.delivered_at) g.undelivered += 1;
  });
  // 異性スタッフ写真セレクトの報酬は、送った日の月に入れる（件数には数えない。明細と同じ）。
  state.staffRewards.forEach((r) => {
    const m = staffRewardBasisDate(r).slice(0, 7);
    const g = (months[m] = months[m] || { total: 0, released: 0, count: 0, undelivered: 0 });
    g.total += r.amount; g.selects = (g.selects || 0) + 1;
    if (r.payout_status === 'released') g.released += r.amount;
  });
  el.innerHTML = `<div class="pm-card" style="padding:6px 0;overflow-x:auto"><table style="width:100%;border-collapse:collapse;font:13px var(--pm-font-body)">
    <thead><tr style="color:var(--pm-text-3);font-size:12px;text-align:left"><th style="padding:10px 16px">撮影月</th><th>件数</th><th>報酬の見込み</th><th>送金済み</th><th>未納品</th><th style="padding-right:16px"></th></tr></thead>
    <tbody>${Object.keys(months).sort().reverse().map((m) => {
      const g = months[m];
      return `<tr style="border-top:1px solid var(--pm-border-faint)"><td style="padding:10px 16px">${m.replace('-', '年')}月</td><td>${g.count}件${g.selects ? `<br><span style="font-size:11px;color:var(--pm-text-3)">＋セレクト${g.selects}件</span>` : ''}</td><td>${yen(g.total)}</td><td>${yen(g.released)}</td><td style="${g.undelivered ? 'color:var(--pm-warn-text);font-weight:700' : ''}">${g.undelivered}件</td><td style="padding-right:16px;white-space:nowrap"><a href="payslip.html?month=${m}" style="color:oklch(0.45 0.14 210);font-weight:700">明細</a></td></tr>`;
    }).join('')}</tbody></table></div>`;
}

document.getElementById('logout-btn').addEventListener('click', async () => {
  await signOut();
  location.href = 'index.html';
});

// ---------- 報酬振込先の登録 ----------
function bankAccountFormHtml(account) {
  const a = account || {};
  return `
    <div style="font:700 15px var(--pm-font-body);margin-bottom:6px">報酬の振込先を登録する</div>
    <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 14px">お客様からのお支払いは一旦PhotoMatchでお預かりし、納品月末締め・翌月25日払い（納品した月の翌月25日）で運営より銀行振込にてお支払いします。報酬（税込）は撮影1件につき、スマホプラン¥3,000、スタンダード・スタンダードプラス・結婚相談所プラン¥4,000で、オプションのある予約は1予約につき¥1,500を加算します（「あんしん振替プラン」「異性スタッフ写真セレクト」「服装コーディネート」は対象外）。撮影延長は別に、延長15分ごとに¥1,500を加算します（インボイス登録の有無にかかわらず同額です）。お客様都合のキャンセルの場合は、補償として前日¥1,000・当日¥2,000（税込）をお支払いします。</p>
    <p style="font:11px/1.7 var(--pm-font-body);color:var(--pm-text-muted);margin:-8px 0 14px">※25日が土日・祝日の場合は、前の営業日にお振込みします。振込先がPayPay銀行以外の場合は、振込手数料（金融機関所定の額）を差し引いてお振込みします。</p>
    <div style="display:flex;flex-direction:column;gap:14px;max-width:400px">
      <div class="pm-field">
        <label>金融機関名</label>
        <input class="pm-input" type="text" id="f-bank-name" placeholder="例）〇〇銀行" value="${a.bank_name ? escapeAttr(a.bank_name) : ''}">
      </div>
      <div class="pm-field">
        <label>支店名</label>
        <input class="pm-input" type="text" id="f-branch-name" placeholder="例）〇〇支店" value="${a.branch_name ? escapeAttr(a.branch_name) : ''}">
      </div>
      <div class="pm-field">
        <label>口座種別</label>
        <select class="pm-select" id="f-account-type">
          <option value="ordinary" ${a.account_type !== 'checking' ? 'selected' : ''}>普通</option>
          <option value="checking" ${a.account_type === 'checking' ? 'selected' : ''}>当座</option>
        </select>
      </div>
      <div class="pm-field">
        <label>口座番号</label>
        <input class="pm-input" type="text" inputmode="numeric" id="f-account-number" placeholder="1234567" value="${a.account_number ? escapeAttr(a.account_number) : ''}">
      </div>
      <div class="pm-field">
        <label>口座名義（カタカナ）</label>
        <input class="pm-input" type="text" id="f-account-holder" placeholder="例）ヤマダ タロウ" value="${a.account_holder_name ? escapeAttr(a.account_holder_name) : ''}">
      </div>
      <div class="pm-error-text" id="bank-account-error" style="display:none"></div>
      <button class="pm-btn pm-btn-primary" id="bank-account-save-btn" style="align-self:flex-start">${account ? '更新する' : '登録する'}</button>
      <div id="bank-account-saved-note" style="display:none;font:12px var(--pm-font-body);color:oklch(0.5 0.14 160)">保存しました。</div>
    </div>`;
}

const escapeAttr = escapeHtml;

// ---- LINE通知（予約や依頼者からのメッセージをLINEでも受け取る） ----
// Hidden until LINE is set up on the server (/api/line/link reports it).
let linePoll = null;

async function renderLineSection() {
  const el = document.getElementById('pm-line-section');
  let status;
  try {
    status = await lineLink('status');
  } catch (err) {
    return; // keep the section hidden; email notifications still work
  }
  if (!status.configured) return;
  el.style.display = 'block';
  const title = '<div style="font:700 15px var(--pm-font-body);margin-bottom:6px">LINE通知</div>';
  const note = (t) => `<p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 12px">${t}</p>`;
  if (status.linked) {
    if (linePoll) { clearInterval(linePoll); linePoll = null; }
    el.innerHTML = `${title}
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="padding:3px 10px;border-radius:100px;font:700 11px var(--pm-font-body);background:oklch(0.94 0.07 150);color:oklch(0.4 0.12 155)">連携済み</span>
      <span style="font:12px var(--pm-font-body);color:var(--pm-text-3)">${escapeHtml(new Date(status.linked_at).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }))}</span></div>
      ${note('予約の確定・日程変更・キャンセル、依頼者からのメッセージをLINEでもお知らせします（メールも引き続き届きます）。予約の通知の「確認しました」ボタンは、LINEからも押せます。')}
      ${status.last_error_at ? `<p style="font:12px/1.7 var(--pm-font-body);color:var(--pm-warn-text);margin:0 0 12px">最近のLINE通知が届けられませんでした（${escapeHtml(new Date(status.last_error_at).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' }))}）。PhotoMatchのLINEをブロックしていないか確認してください。届かない場合は、連携を解除して設定し直してください。</p>` : ''}
      <button class="pm-btn-outline" id="line-unlink-btn" style="font-size:12px">連携を解除する</button>`;
    document.getElementById('line-unlink-btn').addEventListener('click', async (e) => {
      if (!confirm('LINE通知の連携を解除します。よろしいですか？（メールの通知は引き続き届きます）')) return;
      e.currentTarget.disabled = true;
      try { await lineLink('unlink'); } catch (err) { alert(err.message); }
      renderLineSection();
    });
    return;
  }
  el.innerHTML = `${title}
    ${note('予約や依頼者からのメッセージを、LINEでも受け取れます。メールに気づきにくい方はぜひ設定してください。')}
    <div id="line-steps"></div>
    <button class="pm-btn pm-btn-primary" id="line-start-btn" style="align-self:flex-start">LINEと連携する</button>`;
  document.getElementById('line-start-btn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    let issued;
    try {
      issued = await lineLink('code');
    } catch (err) {
      alert(err.message);
      btn.disabled = false;
      return;
    }
    btn.style.display = 'none';
    const linkBtn = (href, label) => (href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener" class="pm-btn-outline" style="display:inline-flex;font-size:13px;text-decoration:none">${label}</a>` : '');
    document.getElementById('line-steps').innerHTML = `
      <ol style="font:13px/1.9 var(--pm-font-body);color:oklch(0.35 0.02 235);margin:0 0 12px;padding-left:20px">
        <li style="margin-bottom:10px">PhotoMatchのLINE公式アカウントを友だち追加します。<div style="margin-top:6px">${linkBtn(issued.add_friend_url, '友だち追加')}</div></li>
        <li>下のコードを、トークでそのまま送信します（30分有効）。<div style="font:800 24px/1.4 var(--pm-font-num);letter-spacing:2px;margin:6px 0">${escapeHtml(issued.code)}</div>${linkBtn(issued.send_code_url, 'LINEでコードを送信')}</li>
      </ol>
      <p id="line-waiting" style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin:0">送信すると、この画面が自動で「連携済み」に切り替わります。</p>`;
    // Watch for the webhook to finish linking (up to the code's 30 minutes).
    const until = Date.now() + 30 * 60e3;
    if (linePoll) clearInterval(linePoll);
    linePoll = setInterval(async () => {
      if (Date.now() > until) { clearInterval(linePoll); linePoll = null; return; }
      try {
        const s = await lineLink('status');
        if (s.linked) renderLineSection();
      } catch (err) { /* keep waiting */ }
    }, 4000);
  });
}

// ---- カレンダー連携（予約を、Googleカレンダー・iPhoneのカレンダーに自動で反映する） ----
// The calendar URL is served by /api/calendar/feed/<token>.ics; calendar apps
// re-read it on their own schedule (Google: every several hours).
async function renderCalendarSection() {
  const el = document.getElementById('pm-calendar-section');
  const title = '<div style="font:700 15px var(--pm-font-body);margin-bottom:6px">カレンダー連携</div>';
  const note = (t) => `<p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 12px">${t}</p>`;
  const fmt = (iso) => new Date(iso).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  let status;
  try {
    status = await calendarFeed('status');
  } catch (err) {
    el.innerHTML = `${title}${note(escapeHtml(err.message))}`;
    return;
  }
  const run = async (btn, action, confirmText) => {
    if (confirmText && !confirm(confirmText)) return;
    btn.disabled = true;
    try { await calendarFeed(action); } catch (err) { alert(err.message); btn.disabled = false; return; }
    renderCalendarSection();
  };
  if (!status.enabled) {
    el.innerHTML = `${title}
      ${note('専用のURLをGoogleカレンダー（またはiPhoneのカレンダー）に一度登録すると、新しい予約・日程変更・キャンセルが自動でカレンダーに反映されます。')}
      <button class="pm-btn pm-btn-primary" id="cal-create-btn">カレンダー連携を始める</button>`;
    document.getElementById('cal-create-btn').addEventListener('click', (e) => run(e.currentTarget, 'create'));
    return;
  }
  const linkBtn = (href, label, primary) => `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="${primary ? 'pm-btn pm-btn-primary' : 'pm-btn-outline'}" style="display:inline-flex;font-size:13px;text-decoration:none">${label}</a>`;
  el.innerHTML = `${title}
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap"><span style="padding:3px 10px;border-radius:100px;font:700 11px var(--pm-font-body);background:oklch(0.94 0.07 150);color:oklch(0.4 0.12 155)">URL発行済み</span>
      <span style="font:12px var(--pm-font-body);color:var(--pm-text-3)">${status.last_fetched_at ? `カレンダーが最後に読み込んだ日時：${escapeHtml(fmt(status.last_fetched_at))}` : 'まだカレンダーに読み込まれていません'}</span></div>
    ${note('<b>Googleカレンダー：</b>パソコンで「Googleカレンダーに追加」を押し、表示された画面で「追加」を押します（スマホのアプリでは登録できないため、パソコンのブラウザで一度だけ行ってください。登録後はスマホのアプリにも表示されます）。<br><b>iPhone：</b>「iPhoneのカレンダーに追加」を押し、「照会」を押します。')}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">${linkBtn(status.google_url, 'Googleカレンダーに追加', true)}${linkBtn(status.webcal_url, 'iPhoneのカレンダーに追加')}</div>
    <label for="cal-url" style="display:block;font:700 12px var(--pm-font-body);color:var(--pm-text-3);margin-bottom:4px">カレンダーのURL（他のカレンダーアプリでは「URLで追加」にこれを貼り付けます）</label>
    <div style="display:flex;gap:8px;margin-bottom:12px">
      <input id="cal-url" type="text" readonly value="${escapeHtml(status.url)}" style="flex:1;min-width:0;padding:9px 12px;border:1.5px solid var(--pm-border);border-radius:10px;font:12px var(--pm-font-num);color:oklch(0.35 0.02 235);background:var(--pm-bg)">
      <button class="pm-btn-outline" id="cal-copy-btn" style="font-size:12px;white-space:nowrap">コピー</button>
    </div>
    ${note('カレンダーへの反映は、カレンダーアプリが定期的に読み込んだときです（Googleカレンダーは数時間〜1日ほどかかることがあります）。急ぎのお知らせは、これまでどおりメール（とLINE）で届きます。依頼者の連絡先はカレンダーには載りません（管理画面で確認してください）。このURLを知っている人は予定を見られるため、他の人に教えないでください。')}
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="pm-btn-outline" id="cal-reset-btn" style="font-size:12px">URLを作り直す</button>
      <button class="pm-btn-outline" id="cal-delete-btn" style="font-size:12px">連携をやめる</button>
    </div>`;
  document.getElementById('cal-copy-btn').addEventListener('click', async (e) => {
    const input = document.getElementById('cal-url');
    try { await navigator.clipboard.writeText(input.value); } catch (err) { input.select(); document.execCommand('copy'); }
    e.currentTarget.textContent = 'コピーしました';
  });
  document.getElementById('cal-reset-btn').addEventListener('click', (e) => run(e.currentTarget, 'reset', 'URLを作り直します。今のURLは使えなくなるので、カレンダーに登録し直してください。よろしいですか？'));
  document.getElementById('cal-delete-btn').addEventListener('click', (e) => run(e.currentTarget, 'delete', 'カレンダー連携をやめます。カレンダーに登録したURLは使えなくなります（カレンダーアプリ側の登録も削除してください）。よろしいですか？'));
}

async function renderBankAccountSection(photographer) {
  const el = document.getElementById('pm-bank-account-section');
  const account = await getBankAccount(photographer.id);
  el.innerHTML = bankAccountFormHtml(account);

  document.getElementById('bank-account-save-btn').addEventListener('click', async () => {
    const btn = document.getElementById('bank-account-save-btn');
    const errorEl = document.getElementById('bank-account-error');
    const savedNote = document.getElementById('bank-account-saved-note');
    errorEl.style.display = 'none';
    savedNote.style.display = 'none';

    const fields = {
      bank_name: document.getElementById('f-bank-name').value.trim(),
      branch_name: document.getElementById('f-branch-name').value.trim(),
      account_type: document.getElementById('f-account-type').value,
      account_number: document.getElementById('f-account-number').value.trim(),
      account_holder_name: document.getElementById('f-account-holder').value.trim(),
    };
    if (Object.values(fields).some((v) => !v)) {
      errorEl.textContent = 'すべての項目をご入力ください。';
      errorEl.style.display = 'block';
      return;
    }
    // Full-width digits are common on phones; normalize, then check the shape
    // banks expect (振込に使う口座番号は7桁、名義はカタカナ).
    fields.account_number = fields.account_number.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
    if (!/^\d{7}$/.test(fields.account_number)) {
      errorEl.textContent = '口座番号は7桁の数字で入力してください（7桁未満の場合は、先頭に0を付けてください）。';
      errorEl.style.display = 'block';
      return;
    }
    if (!/^[ァ-ヶー　 （）()．.・ヴ]+$/.test(fields.account_holder_name)) {
      errorEl.textContent = '口座名義は、通帳の表記どおりカタカナで入力してください（例：ヤマダ タロウ）。';
      errorEl.style.display = 'block';
      return;
    }

    btn.disabled = true;
    try {
      await saveBankAccount(photographer.id, fields);
      savedNote.style.display = 'block';
      btn.textContent = '更新する';
    } catch (err) {
      errorEl.textContent = '保存に失敗しました。時間をおいて再度お試しください。';
      errorEl.style.display = 'block';
      console.error(err);
    } finally {
      btn.disabled = false;
    }
  });
}

async function init() {
  const profile = await requireRole('photographer', 'pro-login.html');
  if (!profile) return;

  const photographer = await getMyPhotographerRow();
  document.getElementById('pm-loading').style.display = 'none';

  if (!photographer) {
    const emptyEl = document.getElementById('pm-empty-state');
    emptyEl.style.display = 'block';
    emptyEl.textContent = 'カメラマンプロフィールがまだ設定されていません。運営にお問い合わせください。';
    return;
  }

  state.photographerId = photographer.id;
  state.photographer = photographer;
  state.area = AREAS.find((a) => a.label === photographer.area) || AREAS[0];
  document.getElementById('pm-admin').style.display = 'block';
  mountProfileEditor(document.getElementById('pm-profile-section'), photographer, profile.id);
  renderBankAccountSection(photographer);
  renderLineSection();
  renderCalendarSection();

  const [bookings, staffRewards] = await Promise.all([getPhotographerBookings(state.photographerId), getStaffRewardsForPhotographer(state.photographerId), loadShifts(), loadWeather()]);
  state.bookings = bookings;
  state.staffRewards = staffRewards;
  computeTakenIntervals();
  renderGrid();
  await renderBookings();
}

init().catch((err) => {
  document.getElementById('pm-loading').textContent = 'データの取得に失敗しました。';
  console.error(err);
});
