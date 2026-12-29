// カメラマンの報酬明細（payslip.html）の作り方。カメラマン本人の管理画面と、運営の
// 売上管理の両方から同じ明細を開くので、計算はここにまとめてテストする。
// 明細の単位は「撮影月」（管理画面の「報酬」・売上管理と同じ）。
//
// 報酬の内訳は photographerPayoutFor（js/data.js）と同じルール：
//   未送金・PAYOUT_FIXED_FROM 以降に送金した分：プランごとの定額（インボイス登録者／未登録者で額が違う）
//     ＋ 報酬対象のオプションがあれば1予約1回のオプション報酬。明細では、その人の額をそのまま出す
//     （未登録者との差額を「差し引き」としては見せない）。
//   それより前に送金済みの分：プラン料金 × 50%（モニター価格は実際のプラン料金の50%）＋ 報酬対象のオプション1件 ¥1,500。
//   どちらも、あんしん振替プラン・異性スタッフ写真セレクトは対象外。
//   キャンセルは補償（前日¥1,000、当日・遅刻キャンセル¥2,000）のみ。
// 支払予定日は「納品月末締め・翌月25日払い」：納品した月の翌月25日、キャンセルの補償は
// 撮影月の翌月25日（payoutBasisDate）。撮影前は納品期限の月の翌月25日を目安として出す。
// 送金の保留・未納品があると、後になる。
// 異性スタッフ写真セレクトの報酬（staff_pick_rewards。担当スタッフの受取先がこのカメラマンの分）も
// 同じ明細に載せる。月は「送った日」（日本時間）、支払は送った月の翌月25日。行は { reward } を持ち、
// booking は持たない。
import {
  photographerPayoutFor, PHOTOGRAPHER_PAYOUT_RATE, OPTION_PAYOUT_PER_ITEM, payoutOptionCount, isPayoutOption, payoutBasisDate, deliveryDueDate, jstDateIso,
  withholdingTaxFor, allocateWithholding, bookedOptionLabel, recordedOrEstimatedTaxDeduction, usesFixedPayout, fixedPayoutParts, onceOptionPayoutCount,
  staffRewardBasisDate, JP_HOLIDAYS,
} from './data.js';

export const ISSUER = 'PhotoMatch運営事務局';

// 撮影月 "YYYY-MM" の翌月25日など、日付 "YYYY-MM-DD" の翌月25日。
// 25日が金融機関の休業日（土日・祝日・12/31〜1/3）なら、その前の営業日（契約「6. 報酬」）。
export function nextMonth25(iso) {
  let [y, m] = iso.split('-').map(Number);
  m += 1;
  if (m === 13) { m = 1; y += 1; }
  const d = new Date(Date.UTC(y, m - 1, 25));
  const closed = (x) => {
    const s = x.toISOString().slice(0, 10), md = s.slice(5);
    return [0, 6].includes(x.getUTCDay()) || JP_HOLIDAYS.includes(s) || md === '12-31' || md <= '01-03';
  };
  while (closed(d)) d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

// unregistered：インボイス未登録者の額で計算するか（定額ルールだけで使う）。
export function payoutBreakdown(b, { unregistered = false } = {}) {
  if (b.status === 'canceled') {
    const comp = b.photographer_cancel_comp || 0;
    return { planPart: 0, optionCount: 0, optionPart: 0, excludedOptions: [], comp, total: comp };
  }
  const excluded = () => (b.options || []).filter((o) => !isPayoutOption(o))
    .map((o) => bookedOptionLabel(o) || o.key);
  if (usesFixedPayout(b)) {
    const f = fixedPayoutParts(b);
    const tier = unregistered ? 'unregistered' : 'registered';
    const planPart = f ? f.plan[tier] : 0;
    const optionPart = f && f.option ? f.option[tier] : 0;
    const extendCount = f && f.extend ? f.extend.count : 0;
    const extendPart = f && f.extend ? f.extend[tier] : 0;
    return { fixed: true, unregistered, planPart, optionCount: onceOptionPayoutCount(b), optionPart, extendCount, extendPart, excludedOptions: excluded(), comp: 0, total: planPart + optionPart + extendPart };
  }
  const planPart = Math.round((b.plan_price || 0) * PHOTOGRAPHER_PAYOUT_RATE);
  const optionCount = payoutOptionCount(b);
  const optionPart = OPTION_PAYOUT_PER_ITEM * optionCount;
  // 報酬の対象外のオプション（明細に「対象外」と出す）。
  const excludedOptions = excluded();
  return { planPart, optionCount, optionPart, excludedOptions, comp: 0, total: planPart + optionPart };
}

// 明細の1行の状態：送金済み／保留中／未納品／撮影前／支払予定。
export function payoutState(b, today = jstDateIso()) {
  if (b.payout_status === 'released') return { key: 'released', label: '送金済み', date: b.payout_released_at ? jstDateIso(new Date(b.payout_released_at)) : null };
  if (b.payout_hold) return { key: 'held', label: '保留中', note: b.payout_hold_reason || '' };
  if (b.status === 'canceled') return { key: 'scheduled', label: '支払予定', date: nextMonth25(payoutBasisDate(b)) };
  if (b.booking_date > today) return { key: 'before', label: '撮影前', date: nextMonth25(deliveryDueDate(b).date) };
  if (!b.delivered_at) return { key: 'undelivered', label: '未納品', note: '納品すると、納品した月の翌月25日に支払います' };
  return { key: 'scheduled', label: '支払予定', date: nextMonth25(payoutBasisDate(b)) };
}

// 異性スタッフ写真セレクトの報酬の行の状態（保留・未納品はない）。
export function rewardState(r) {
  if (r.payout_status === 'released') return { key: 'released', label: '送金済み', date: r.payout_released_at ? jstDateIso(new Date(r.payout_released_at)) : null };
  return { key: 'scheduled', label: '支払予定', date: nextMonth25(staffRewardBasisDate(r)) };
}

const rowSortKey = (r) => (r.reward ? `${staffRewardBasisDate(r.reward)}~${r.reward.picked_at}` : `${r.booking.booking_date}${r.booking.start_time}`);

// その月（撮影月）に報酬・補償が出る予約の明細（＋その月に送ったセレクト報酬 rewards）。決済待ち・報酬0円（無料の再撮影、
// 補償のないキャンセル）は載せない。
// 源泉徴収：送金済みの行は、送金時に記録した額（payout_withholding）。未送金の行は、
// 未送金分をまとめて1回で振り込むとした場合の見込み額を割り振る（withholdingApplies が
// false のカメラマン〈法人など〉は0円）。
// 消費税相当額の控除（旧ルールのインボイス未登録の人）：送金済みは記録した額（payout_tax_deduction）、
// 未送金は photographer の今の設定での見込み。源泉徴収は控除後の額を基準にする。
export function statementFor(bookings, month, today = jstDateIso(), { withholdingApplies = true, photographer = null, rewards = [] } = {}) {
  const bookingRows = bookings
    .filter((b) => String(b.booking_date).slice(0, 7) === month && b.status !== 'pending_payment' && photographerPayoutFor(b) > 0)
    .map((b) => {
      const deduction = recordedOrEstimatedTaxDeduction(b, photographer);
      // 定額ルールは、未登録者の額そのものを報酬として出す（差し引きの列には入れない）。
      if (usesFixedPayout(b) && b.status !== 'canceled') {
        return { booking: b, ...payoutBreakdown(b, { unregistered: deduction > 0 }), taxDeduction: 0, state: payoutState(b, today) };
      }
      return { booking: b, ...payoutBreakdown(b), taxDeduction: deduction, state: payoutState(b, today) };
    });
  const rewardRows = (rewards || [])
    .filter((r) => staffRewardBasisDate(r).slice(0, 7) === month && r.amount > 0)
    .map((r) => ({ reward: r, booking: null, total: r.amount, taxDeduction: 0, state: rewardState(r) }));
  const rows = [...bookingRows, ...rewardRows].sort((a, b) => (rowSortKey(a) < rowSortKey(b) ? -1 : 1));
  const unpaidRows = rows.filter((r) => r.state.key !== 'released');
  const unpaidBase = unpaidRows.reduce((n, r) => n + r.total - r.taxDeduction, 0);
  const estimate = withholdingApplies ? withholdingTaxFor(unpaidBase) : 0;
  const shares = allocateWithholding(unpaidRows.map((r) => r.total - r.taxDeduction), estimate);
  unpaidRows.forEach((r, i) => { r.withholding = shares[i]; r.withholdingEstimated = true; });
  rows.forEach((r) => { if (r.state.key === 'released') r.withholding = (r.reward || r.booking).payout_withholding || 0; });
  const sum = (pred) => rows.filter(pred).reduce((n, r) => n + r.total, 0);
  const withholding = rows.reduce((n, r) => n + r.withholding, 0);
  const taxDeduction = rows.reduce((n, r) => n + r.taxDeduction, 0);
  return {
    withholding,
    taxDeduction,
    net: rows.reduce((n, r) => n + r.total, 0) - taxDeduction - withholding,
    withholdingApplies,
    month,
    rows,
    total: sum(() => true),
    released: sum((r) => r.state.key === 'released'),
    unpaid: sum((r) => r.state.key !== 'released'),
    held: sum((r) => r.state.key === 'held'),
    count: rows.filter((r) => r.booking && r.booking.status !== 'canceled').length,
    compCount: rows.filter((r) => r.booking && r.booking.status === 'canceled').length,
    rewardCount: rows.filter((r) => r.reward).length,
  };
}
