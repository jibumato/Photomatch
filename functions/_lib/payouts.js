// Recording a photographer payout (the money itself goes by bank transfer,
// done by ops). Shared by /api/payouts/release (one booking) and
// /api/payouts/release-batch (the 「まとめて振込済みにする」 button).
import { photographerPayoutFor, taxDeductionFor, withholdingTaxFor, allocateWithholding } from '../../js/data.js';
import { restSelect, restUpdate } from './supabaseAdmin.js';

// Resolves to { ok: true, amount, taxDeduction, booking } or { error, status }.
// amount は報酬（税込。定額ルールは登録者の額）、taxDeduction はインボイス未登録の人から差し引く額
// （定額ルールは未登録者の額との差、旧ルールは消費税相当額。js/data.js の taxDeductionFor）。
export async function releaseOne(env, bookingId, note) {
  const [booking] = await restSelect(env, 'bookings', { id: `eq.${bookingId}`, select: '*' });
  if (!booking) return { error: '予約が見つかりません。', status: 404 };
  // A canceled booking is only paid out when it carries a same-day
  // cancellation compensation; there's no shoot, so nothing to deliver.
  const compensation = booking.status === 'canceled' && booking.photographer_cancel_comp > 0;
  if (booking.status !== 'paid' && !compensation) {
    return { error: booking.status === 'canceled' ? 'このキャンセルにはカメラマンへの支払いがありません。' : 'この予約はまだ決済が完了していません。', status: 400 };
  }
  if (booking.payout_status === 'released') return { error: 'この予約はすでに送金済みです。', status: 400 };
  if (booking.payout_hold) return { error: `この予約の送金は保留中です（${booking.payout_hold_reason || '理由未記入'}）。確認してから、運営画面「予約の管理」で保留を解除してください。`, status: 400 };
  const amount = photographerPayoutFor(booking);
  if (!amount) return { error: '報酬のない予約です（無料再撮影など）。', status: 400 };

  // 納品月末締め・翌月25日払い（js/data.js の payoutBasisDate）。送金できるのは納品済みの
  // 撮影から。マッチング数保証の申請では止めない（承認しても元の撮影の報酬は払うため）。
  if (!compensation && !booking.delivered_at) return { error: 'まだ納品されていない予約です（カメラマンが「納品する」を押すと送金できます）。', status: 400 };

  const [bank] = await restSelect(env, 'photographer_bank_accounts', { photographer_id: `eq.${booking.photographer_id}`, select: 'id' });
  if (!bank) return { error: 'カメラマンの振込先口座がまだ登録されていません。', status: 400 };
  // select '*'：schema.sql の列追加の前でも送金できるように（列がなければ差し引きなし）。
  const [photographer] = await restSelect(env, 'photographers', { id: `eq.${booking.photographer_id}`, select: '*' });
  const taxDeduction = taxDeductionFor(booking, photographer);

  // Conditional, so a double click (or a hold set a moment ago) can't record
  // the same payout twice or release a held one.
  const updated = await restUpdate(env, 'bookings', { id: `eq.${bookingId}`, payout_status: 'eq.pending', payout_hold: 'eq.false' }, {
    payout_status: 'released',
    payout_released_at: new Date().toISOString(),
    payout_note: note,
    ...(taxDeduction ? { payout_tax_deduction: taxDeduction } : {}),
  });
  if (!updated.length) return { error: 'この予約は送金済みか、保留中です。画面を読み込み直してください。', status: 409 };
  return { ok: true, amount, taxDeduction, booking };
}

// 異性スタッフ写真セレクトの報酬（staff_pick_rewards）1件を送金済みにする。受取先のカメラマンの
// 予約の報酬と一緒に振り込む。Resolves to { ok: true, amount, taxDeduction: 0, reward, photographerId } or { error, status }.
export async function releaseReward(env, rewardId, note) {
  const [reward] = await restSelect(env, 'staff_pick_rewards', { id: `eq.${rewardId}`, select: '*' });
  if (!reward) return { error: 'セレクト報酬が見つかりません。', status: 404 };
  if (reward.payout_status === 'released') return { error: 'このセレクト報酬はすでに送金済みです。', status: 400 };
  const [bank] = await restSelect(env, 'photographer_bank_accounts', { photographer_id: `eq.${reward.payee_photographer_id}`, select: 'id' });
  if (!bank) return { error: 'カメラマンの振込先口座がまだ登録されていません。', status: 400 };
  const updated = await restUpdate(env, 'staff_pick_rewards', { id: `eq.${rewardId}`, payout_status: 'eq.pending' }, {
    payout_status: 'released', payout_released_at: new Date().toISOString(), payout_note: note,
  });
  if (!updated.length) return { error: 'このセレクト報酬は送金済みです。画面を読み込み直してください。', status: 409 };
  return { ok: true, amount: reward.amount, taxDeduction: 0, reward, photographerId: reward.payee_photographer_id };
}

// 1回の振込（同じカメラマンの、同時に記録した予約・セレクト報酬）について源泉徴収額を計算し、
// 1件ずつ割り振って bookings.payout_withholding（セレクト報酬は staff_pick_rewards.payout_withholding）
// に記録する。items: releaseOne / releaseReward の成功結果の配列。
// 源泉徴収は、インボイス未登録分を差し引いた後の報酬額を基準にする。
// 返り値 { gross, taxDeduction, withholding, net }（net＝実際に振り込む額）。
export async function recordWithholding(env, photographerId, items) {
  const gross = items.reduce((n, r) => n + r.amount, 0);
  const taxDeduction = items.reduce((n, r) => n + (r.taxDeduction || 0), 0);
  const base = gross - taxDeduction;
  const [photographer] = await restSelect(env, 'photographers', { id: `eq.${photographerId}`, select: 'withholding_tax' });
  const applies = !photographer || photographer.withholding_tax !== false;
  const withholding = applies ? withholdingTaxFor(base) : 0;
  const shares = allocateWithholding(items.map((r) => r.amount - (r.taxDeduction || 0)), withholding);
  for (let i = 0; i < items.length; i++) {
    if (items[i].reward) await restUpdate(env, 'staff_pick_rewards', { id: `eq.${items[i].reward.id}` }, { payout_withholding: shares[i] });
    else await restUpdate(env, 'bookings', { id: `eq.${items[i].booking.id}` }, { payout_withholding: shares[i] });
    items[i].withholding = shares[i];
  }
  return { gross, taxDeduction, withholding, net: base - withholding };
}

