// 報酬明細（撮影月ごと）。カメラマン本人は自分の明細だけ（URLの photographer は無視）、
// 運営は ?photographer=ID で任意のカメラマンの明細を開ける。
//   payslip.html?month=2026-10                    カメラマン本人
//   payslip.html?month=2026-10&photographer=p1    運営（売上管理から）
import { mountLayout } from '../layout.js';
import { getProfile } from '../auth.js';
import { getMyPhotographerRow, getPhotographer, getPhotographerBookings, getStaffRewardsForPhotographer } from '../repo.js';
import { jstDateIso, PHOTOGRAPHER_PAYOUT_RATE, OPTION_PAYOUT_PER_ITEM, isInvoiceRegistered, usesFixedPayout, INVOICE_DEDUCTION_ENABLED, PAYOUT_FIXED_FROM, FIXED_PLAN_PAYOUT, FIXED_OPTION_PAYOUT, EXTEND_PAYOUT_PER_UNIT, EXTEND_UNIT_MIN, cancelCompLabel, SAME_DAY_CANCEL_COMPENSATION, DAY_BEFORE_CANCEL_COMPENSATION, STAFF_PICK_REWARD } from '../data.js';
import { statementFor, ISSUER } from '../payslip.js';
import { recentMonths } from '../sales.js';

mountLayout();

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yen = (n) => `¥${Math.round(n || 0).toLocaleString()}`;
const monthLabel = (m) => `${m.slice(0, 4)}年${Number(m.slice(5))}月`;
const md = (iso) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : '');
const jpDate = (iso) => `${iso.slice(0, 4)}年${Number(iso.slice(5, 7))}月${Number(iso.slice(8, 10))}日`;

const params = new URLSearchParams(location.search);
const months = recentMonths(jstDateIso(), 12);
let month = /^\d{4}-\d{2}$/.test(params.get('month') || '') ? params.get('month') : months[months.length - 1];
if (!months.includes(month)) months.push(month);

function fail(text) {
  document.getElementById('pm-loading').style.display = 'none';
  const el = document.getElementById('ps-error');
  el.textContent = text;
  el.style.display = 'block';
}

function stateCell(s) {
  if (s.key === 'released') return `送金済み${s.date ? `（${md(s.date)}）` : ''}`;
  if (s.key === 'held') return `<span style="color:var(--pm-warn-text)">保留中</span>${s.note ? `<br><span style="color:var(--pm-text-muted)">${esc(s.note)}</span>` : ''}`;
  if (s.key === 'undelivered') return '<span style="color:var(--pm-warn-text)">未納品</span>';
  return `${esc(s.label)}${s.date ? `<br><span style="color:var(--pm-text-muted)">${md(s.date)}頃</span>` : ''}`;
}

function render(photographer, bookings, rewards) {
  const st = statementFor(bookings, month, jstDateIso(), { withholdingApplies: photographer.withholding_tax !== false, photographer, rewards });
  // 以前のルールで送金済みの行・定額ルールの行があるか（下の説明文の出し分け）。
  const hasOldRule = st.rows.some((r) => r.booking && !usesFixedPayout(r.booking));
  const hasFixed = st.rows.some((r) => r.booking && usesFixedPayout(r.booking) && r.booking.status !== 'canceled') || !st.rows.length;
  // 消費税相当額の控除の列・欄は、以前のルールで実際に差し引いた分がある月だけ出す。
  const showTax = st.taxDeduction > 0;
  const estimated = (r) => (r.state.key !== 'released' ? '<br><span style="color:var(--pm-text-muted);font-size:11px">見込み</span>' : '');
  const rows = st.rows.map((r) => {
    if (r.reward) {
      const w = r.reward;
      return `<tr><td style="white-space:nowrap">${md(jstDateIso(new Date(w.picked_at)))}</td><td style="white-space:nowrap">${esc(w.order_number || '—')}</td>
      <td>—</td><td>異性スタッフ写真セレクト報酬<br><span style="color:var(--pm-text-muted)">おすすめ3枚の選定（${md(jstDateIso(new Date(w.picked_at)))}に送信）</span></td><td class="num"><b>${yen(r.total)}</b></td>${showTax ? '<td class="num">—</td>' : ''}<td class="num">${r.withholding ? `−${yen(r.withholding)}${r.withholdingEstimated ? '<br><span style="color:var(--pm-text-muted);font-size:11px">見込み</span>' : ''}` : '—'}</td><td style="white-space:nowrap">${stateCell(r.state)}</td></tr>`;
    }
    const b = r.booking;
    const detail = b.status === 'canceled'
      ? cancelCompLabel(b)
      : r.fixed
        ? `${esc(b.plan_name)}${b.monitor_application_id ? '（モニター価格）' : ''}<br><span style="color:var(--pm-text-muted)">${b.reshoot_of ? '無料再撮影（報酬の対象外）' : `プラン報酬 ${yen(r.planPart)}${r.optionPart ? ` ／ オプション報酬 ${yen(r.optionPart)}${r.optionCount > 1 ? `（${r.optionCount}件・1予約1回）` : ''}` : ''}${r.extendPart ? ` ／ 撮影延長 ${r.extendCount * EXTEND_UNIT_MIN}分 ${yen(r.extendPart)}（15分ごと ${yen(r.extendPart / r.extendCount)}）` : ''}${INVOICE_DEDUCTION_ENABLED ? `（インボイス${r.unregistered ? '未登録' : '登録'}者の額）` : ''}`}${r.excludedOptions.length ? `<br>${r.excludedOptions.map(esc).join('・')}：報酬の対象外` : ''}</span>`
        : `${esc(b.plan_name)}${b.monitor_application_id ? '（モニター価格）' : ''}<br><span style="color:var(--pm-text-muted)">プラン料金 ${yen(b.plan_price)} × ${Math.round(PHOTOGRAPHER_PAYOUT_RATE * 100)}% ＝ ${yen(r.planPart)}${r.optionCount ? ` ／ オプション ${r.optionCount}件 × ${yen(OPTION_PAYOUT_PER_ITEM)} ＝ ${yen(r.optionPart)}` : ''}${r.excludedOptions.length ? `<br>${r.excludedOptions.map(esc).join('・')}：報酬の対象外` : ''}</span>`;
    return `<tr><td style="white-space:nowrap">${md(b.booking_date)} ${esc(String(b.start_time).slice(0, 5))}</td><td style="white-space:nowrap">${esc(b.order_number || '—')}</td>
      <td>${esc(b.customer_name || '')} 様</td><td>${detail}</td><td class="num"><b>${yen(r.total)}</b></td>${showTax ? `<td class="num">${r.taxDeduction ? `−${yen(r.taxDeduction)}${estimated(r)}` : '—'}</td>` : ''}<td class="num">${r.withholding ? `−${yen(r.withholding)}${r.withholdingEstimated ? '<br><span style="color:var(--pm-text-muted);font-size:11px">見込み</span>' : ''}` : '—'}</td><td style="white-space:nowrap">${stateCell(r.state)}</td></tr>`;
  }).join('');
  const box = (label, value, color) => `<div style="flex:1;min-width:150px;border:1px solid var(--pm-border);border-radius:10px;padding:10px 14px"><div style="font:11px var(--pm-font-body);color:var(--pm-text-3)">${label}</div><div style="font:800 20px var(--pm-font-num);${color ? `color:${color}` : ''}">${value}</div></div>`;
  document.getElementById('ps-doc').innerHTML = `
    <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-start;margin-bottom:18px">
      <div>
        <div style="font:800 22px var(--pm-font-body);letter-spacing:0.08em">報酬明細書</div>
        <div style="font:13px var(--pm-font-body);color:var(--pm-text-3);margin-top:4px">対象：${monthLabel(month)}撮影分${st.rewardCount ? '（異性スタッフ写真セレクトは、送った日の月）' : ''}</div>
      </div>
      <div style="text-align:right;font:12px/1.8 var(--pm-font-body);color:oklch(0.35 0.02 235)">
        発行日：${jpDate(jstDateIso())}<br>発行元：${ISSUER}
      </div>
    </div>
    <div style="font:700 17px var(--pm-font-body);border-bottom:1.5px solid oklch(0.3 0.02 235);display:inline-block;padding:0 24px 4px 0;margin-bottom:16px">${esc(photographer.name)} 様</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px">
      ${box('報酬合計（税込）', yen(st.total))}
      ${showTax ? box('消費税相当額の控除', st.taxDeduction ? `−${yen(st.taxDeduction)}` : '¥0') : ''}
      ${box('源泉徴収税額', st.withholding || st.withholdingApplies ? `−${yen(st.withholding)}` : '対象外')}
      ${box('差引支払額', yen(st.net))}
      ${box('うち未送金', yen(st.unpaid), st.unpaid ? 'var(--pm-warn-text)' : '')}
      ${box('件数', `${st.count}件${st.compCount ? `＋補償${st.compCount}件` : ''}${st.rewardCount ? `＋セレクト${st.rewardCount}件` : ''}`)}
    </div>
    ${st.rows.length ? `<div style="overflow-x:auto"><table class="ps-table">
      <thead><tr><th>撮影日</th><th>注文番号</th><th>お客様</th><th>内容・計算</th><th class="num">報酬</th>${showTax ? '<th class="num">消費税相当額</th>' : ''}<th class="num">源泉徴収</th><th>状態</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr><td colspan="4" style="text-align:right;font-weight:700;padding-top:10px">報酬合計</td><td class="num" style="font-weight:800;padding-top:10px">${yen(st.total)}</td>${showTax ? `<td class="num" style="padding-top:10px">${st.taxDeduction ? `−${yen(st.taxDeduction)}` : '—'}</td>` : ''}<td class="num" style="padding-top:10px">${st.withholding ? `−${yen(st.withholding)}` : '—'}</td><td></td></tr>
        <tr><td colspan="4" style="text-align:right;font-weight:700">差引支払額</td><td class="num" colspan="${showTax ? 3 : 2}" style="font-weight:800;font-size:15px">${yen(st.net)}</td><td></td></tr>
      </tfoot>
    </table></div>` : '<div class="pm-empty" style="margin:8px 0">この月に報酬の対象となる撮影はありません。</div>'}
    <div style="font:11px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin-top:16px;border-top:1px solid var(--pm-border-faint);padding-top:10px">
      ${hasFixed ? `・報酬（税込）は撮影1件につき、スマホプラン ${yen(FIXED_PLAN_PAYOUT.smartphone.registered)}${INVOICE_DEDUCTION_ENABLED ? `（インボイス未登録の方は ${yen(FIXED_PLAN_PAYOUT.smartphone.unregistered)}）` : ''}、スタンダード・スタンダードプラス・結婚相談所プラン ${yen(FIXED_PLAN_PAYOUT.standard.registered)}${INVOICE_DEDUCTION_ENABLED ? `（同 ${yen(FIXED_PLAN_PAYOUT.standard.unregistered)}）` : ''}です。オプションのある予約は、内容・数にかかわらず1予約につき ${yen(FIXED_OPTION_PAYOUT.registered)}${INVOICE_DEDUCTION_ENABLED ? `（同 ${yen(FIXED_OPTION_PAYOUT.unregistered)}）` : ''}を加算します。撮影延長は別に、延長${EXTEND_UNIT_MIN}分ごとに ${yen(EXTEND_PAYOUT_PER_UNIT.registered)}${INVOICE_DEDUCTION_ENABLED ? `（同 ${yen(EXTEND_PAYOUT_PER_UNIT.unregistered)}）` : ''}を加算します。${INVOICE_DEDUCTION_ENABLED ? '' : 'インボイス登録の有無にかかわらず同額です。'}「あんしん振替プラン」「異性スタッフ写真セレクト」は、報酬の対象外のオプションです。お客様都合のキャンセルは、補償のみをお支払いします（前日 ${yen(DAY_BEFORE_CANCEL_COMPENSATION)}、当日・遅刻キャンセル ${yen(SAME_DAY_CANCEL_COMPENSATION)}）。<br>` : ''}
      ${hasOldRule ? `・${jpDate(PAYOUT_FIXED_FROM)}より前に送金済みの分の報酬は「プラン料金の${Math.round(PHOTOGRAPHER_PAYOUT_RATE * 100)}%＋オプション1件につき${yen(OPTION_PAYOUT_PER_ITEM)}」です（モニター価格の予約は、実際のプラン料金の${Math.round(PHOTOGRAPHER_PAYOUT_RATE * 100)}%）。「あんしん振替プラン」「異性スタッフ写真セレクト」は、報酬の対象外のオプションです。お客様都合のキャンセルは、補償のみをお支払いします（前日 ${yen(DAY_BEFORE_CANCEL_COMPENSATION)}、当日・遅刻キャンセル ${yen(SAME_DAY_CANCEL_COMPENSATION)}）。<br>` : ''}
      ・お支払いは納品月末締め・翌月25日に、ご登録の口座へ銀行振込します（納品した月の翌月25日。キャンセルの補償は撮影予定日の月の翌月25日。25日が土日・祝日の場合は前の営業日。振込先がPayPay銀行以外の場合は、振込手数料（金融機関所定の額）を差し引いてお振込みします）。「頃」の日付は目安で、送金の保留・未納品があると後になります。<br>
      ${st.rewardCount ? `・異性スタッフ写真セレクト報酬は、おすすめを送った日の月に載せ、その月の翌月25日に撮影の報酬と一緒に振り込みます（1件 ${yen(STAFF_PICK_REWARD)}）。<br>` : ''}
      ${isInvoiceRegistered(photographer)
    ? `・インボイス登録番号：${esc(photographer.invoice_number)}<br>`
    : `${hasFixed && INVOICE_DEDUCTION_ENABLED ? '・インボイス（適格請求書発行事業者）に未登録のため、未登録者の報酬額で計算しています。登録された場合は、登録番号を運営にお知らせください（お知らせ後に送金する分から、登録者の報酬額になります）。<br>' : ''}${hasOldRule && st.taxDeduction ? '・以前のルールで送金済みの分は、インボイス未登録のため、消費税相当額（報酬の10/110）を差し引いてお支払いしました。<br>' : ''}`}
      ・報酬額は税込です。${st.withholdingApplies ? '源泉徴収税額は、所得税及び復興特別所得税（1回の振込につき100万円以下の部分は10.21%、超える部分は20.42%）です。未送金分は、まとめて1回で振り込む場合の見込みです。' : 'この方の報酬は、源泉徴収の対象外として扱っています。'}
    </div>`;
}

(async () => {
  const profile = await getProfile();
  if (!profile || !['photographer', 'ops'].includes(profile.role)) {
    location.href = profile ? 'index.html' : 'pro-login.html';
    return;
  }
  let photographer;
  if (profile.role === 'photographer') {
    photographer = await getMyPhotographerRow();
    document.getElementById('ps-back').href = 'admin.html';
  } else {
    const id = params.get('photographer');
    if (!id) { fail('カメラマンが指定されていません。売上管理から開いてください。'); return; }
    photographer = await getPhotographer(id).catch(() => null);
    document.getElementById('ps-back').href = 'ops-sales.html';
  }
  if (!photographer) { fail('カメラマンの情報が見つかりません。'); return; }

  let bookings;
  let rewards = [];
  try {
    [bookings, rewards] = await Promise.all([getPhotographerBookings(photographer.id), getStaffRewardsForPhotographer(photographer.id)]);
  } catch (err) {
    console.error(err);
    fail('データの取得に失敗しました。');
    return;
  }

  const monthEl = document.getElementById('ps-month');
  monthEl.innerHTML = [...months].sort().reverse().map((m) => `<option value="${m}">${monthLabel(m)}</option>`).join('');
  monthEl.value = month;
  monthEl.addEventListener('change', () => {
    month = monthEl.value;
    params.set('month', month);
    history.replaceState(null, '', `${location.pathname}?${params.toString()}`);
    render(photographer, bookings, rewards);
  });
  document.getElementById('ps-print').addEventListener('click', () => window.print());

  document.getElementById('pm-loading').style.display = 'none';
  document.getElementById('ps-wrap').style.display = 'block';
  render(photographer, bookings, rewards);
})();
