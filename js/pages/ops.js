import { surveyAnswersHtml } from '../surveyView.js';
import { mountLayout } from '../layout.js';
import { requireRole, signOut, getSession } from '../auth.js';
import {
  getGuaranteeClaimsForReview, reviewGuaranteeClaim,
  getMonitorApplicationsForReview, reviewMonitorApplication,
  getPayoutCandidates, releasePayouts, getPendingStaffRewards, getStaffPickers, createStaffAccount, updateStaffPicker, getMonitorSlotsLeft, getBankAccountsForPhotographers,
  createPhotographerAccount, resetPhotographerPassword, markNoShow, getPhotographersForReview, setPhotographerVisibility, setPhotographerShootCount, setPhotographerInvoice, setPhotographerWithholding,
  getReviewsForModeration, setReviewHidden, getSurveysForOps,
  getBookingsForOps, searchBookingsForOps, getEmailLogs, getBookingsNeedingAttention, opsCancelBooking, markRefunded, setPayoutHold, sendStaffPick,
  getMessageCounts, setPlanActive,
} from '../repo.js';
import {
  AREAS, bookedOptionLabel, OPS_CANCEL_REASONS, RESCHEDULABLE_STATUSES, awaitingPhotographerAck, photographerPayoutFor, noShowQuote, alreadyRefundedTotal, EMAIL_KIND_LABELS, jstDateIso, addDaysToIso,
  payoutBasisDate, payoutMonthClosed, cancelCompLabel, payoutOptionCount, onceOptionPayoutCount, extendCountOf, EXTEND_UNIT_MIN, taxDeductionFor, usesFixedPayout, isInvoiceRegistered, INVOICE_DEDUCTION_ENABLED, guaranteeClaimDeadline, MONITOR_CAPACITY, OPPOSITE_SEX_OPTION_KEY, isValidDeliveryUrl, withholdingTaxFor,
  SLOT_TIMES, WEEKDAY_JP, isActivePlan, referralSourceLabel, meetingPointForArea, staffRewardMonthClosed, STAFF_PICK_REWARD, STAFF_GENDER_LABELS,
} from '../data.js';
import { mountRescheduleModal } from '../rescheduleModal.js';
import { mountChatModal } from '../chat.js';
import { mountStaffPickForm } from '../staffPickForm.js';
import { mountOpsCoordinate } from '../opsCoordinate.js';
import { safePhotoUrl } from '../util.js';

mountLayout();

const CLAIM_STATUS_LABEL = { applied: '申込み済み', claimed: '審査待ち', approved: '承認済み', rejected: '却下' };
const CLAIM_STATUS_STYLE = {
  '申込み済み': 'background:oklch(0.93 0.01 220);color:oklch(0.45 0.02 235)',
  '審査待ち': 'background:oklch(0.95 0.05 85);color:oklch(0.5 0.13 75)',
  '承認済み': 'background:oklch(0.94 0.06 200);color:oklch(0.4 0.14 200)',
  '却下': 'background:oklch(0.93 0.008 220);color:oklch(0.55 0.02 220)',
};

const MONITOR_STATUS_LABEL = { applied: '審査待ち', accepted: '当選', rejected: '落選', completed: '撮影完了' };
const MONITOR_STATUS_STYLE = {
  '審査待ち': 'background:oklch(0.95 0.05 85);color:oklch(0.5 0.13 75)',
  '当選': 'background:oklch(0.94 0.06 200);color:oklch(0.4 0.14 200)',
  '落選': 'background:oklch(0.93 0.008 220);color:oklch(0.55 0.02 220)',
  '撮影完了': 'background:oklch(0.93 0.01 220);color:oklch(0.45 0.02 235)',
};

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function claimCardHtml(claim, { pending }) {
  const booking = claim.bookings || {};
  const photographerName = booking.photographers?.name || booking.photographer_id || '-';
  const statusLabel = CLAIM_STATUS_LABEL[claim.status] || claim.status;
  return `
  <div class="pm-card" style="padding:18px 20px">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:10px">
      <div style="min-width:0">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap">
          <span style="font:700 15px var(--pm-font-body)">${escapeHtml(booking.customer_name || '依頼者')}</span>
          <span style="padding:3px 10px;border-radius:100px;font:700 11px var(--pm-font-body);white-space:nowrap;${CLAIM_STATUS_STYLE[statusLabel] || ''}">${statusLabel}</span>
        </div>
        <div style="font:12px var(--pm-font-body);color:var(--pm-text-3)">連絡先：${escapeHtml(booking.customer_contact || '-')}</div>
        <div style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-top:2px">カメラマン：${escapeHtml(photographerName)} ・ ${booking.plan_name || ''} ・ 撮影日 ${booking.booking_date || '-'}</div>
        <div style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-top:2px">申込み：${(claim.applied_at || '').slice(0, 10)} ・ 申請可能日：${claim.eligible_at}〜${guaranteeClaimDeadline(claim)}${claim.reshoot_booking_id ? ' ・ 再撮影：予約済み' : (claim.status === 'approved' ? ' ・ 再撮影：お客様の日程選択待ち' : '')}</div>
      </div>
    </div>
    ${claim.claim_note ? `<div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.4 0.02 235);background:var(--pm-bg-mint);border-radius:10px;padding:10px 12px;margin-bottom:10px">申請内容：${escapeHtml(claim.claim_note)}</div>` : ''}
    ${claim.review_note ? `<div style="font:12px/1.7 var(--pm-font-body);color:var(--pm-text-3);margin-bottom:10px">審査コメント：${escapeHtml(claim.review_note)}</div>` : ''}
    ${pending ? `
    <div style="display:flex;gap:8px">
      <button data-claim-id="${claim.id}" class="btn-approve" style="background:var(--pm-brand-grad-soft);border:none;border-radius:100px;padding:9px 18px;font:700 12px var(--pm-font-body);color:#fff;cursor:pointer">承認する</button>
      <button data-claim-id="${claim.id}" class="btn-reject pm-btn-danger-outline">却下する</button>
    </div>` : ''}
  </div>`;
}

function monitorCardHtml(app, { pending }) {
  const applicant = app.profiles || {};
  const statusLabel = MONITOR_STATUS_LABEL[app.status] || app.status;
  return `
  <div class="pm-card" style="padding:18px 20px">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:10px">
      <div style="min-width:0">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap">
          <span style="font:700 15px var(--pm-font-body)">${escapeHtml(applicant.name || '応募者')}</span>
          <span style="padding:3px 10px;border-radius:100px;font:700 11px var(--pm-font-body);white-space:nowrap;${MONITOR_STATUS_STYLE[statusLabel] || ''}">${statusLabel}</span>
        </div>
        <div style="font:12px var(--pm-font-body);color:var(--pm-text-3)">連絡先：${escapeHtml(applicant.email || '-')}</div>
        <div style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-top:2px">既存写真：${app.has_existing_photos ? 'あり' : 'なし'} ・ 使用アプリ：${escapeHtml(app.current_apps || '-')} ・ 追跡調査：${app.follow_up_opt_in ? '協力可' : '未回答'}</div>
        <div style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-top:2px">応募日：${(app.applied_at || '').slice(0, 10)}</div>
      </div>
    </div>
    ${app.motivation ? `<div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.4 0.02 235);background:var(--pm-bg-mint);border-radius:10px;padding:10px 12px;margin-bottom:10px">応募理由：${escapeHtml(app.motivation)}</div>` : ''}
    ${app.review_note ? `<div style="font:12px/1.7 var(--pm-font-body);color:var(--pm-text-3);margin-bottom:10px">審査コメント：${escapeHtml(app.review_note)}</div>` : ''}
    ${pending ? `
    <div style="display:flex;gap:8px">
      <button data-app-id="${app.id}" class="btn-monitor-accept" style="background:var(--pm-brand-grad-soft);border:none;border-radius:100px;padding:9px 18px;font:700 12px var(--pm-font-body);color:#fff;cursor:pointer">当選にする</button>
      <button data-app-id="${app.id}" class="btn-monitor-reject pm-btn-danger-outline">落選にする</button>
    </div>` : ''}
  </div>`;
}

async function loadMonitorApplications() {
  const apps = await getMonitorApplicationsForReview();
  const accepted = apps.filter((a) => a.status === 'accepted' || a.status === 'completed').length;
  document.getElementById('pm-monitor-capacity').textContent = `当選 ${accepted} / 定員 ${MONITOR_CAPACITY}名${accepted >= MONITOR_CAPACITY ? '（定員に達しました）' : `（残り ${MONITOR_CAPACITY - accepted}名）`}`;
  const pending = apps.filter((a) => a.status === 'applied');
  const others = apps.filter((a) => a.status !== 'applied');

  const pendingEl = document.getElementById('pm-monitor-pending');
  pendingEl.innerHTML = pending.length
    ? pending.map((a) => monitorCardHtml(a, { pending: true })).join('')
    : '<div class="pm-empty">現在、審査待ちの応募はありません。</div>';

  const othersEl = document.getElementById('pm-monitor-others');
  othersEl.innerHTML = others.length
    ? others.map((a) => monitorCardHtml(a, { pending: false })).join('')
    : '<div class="pm-empty">対象データがありません。</div>';

  pendingEl.querySelectorAll('.btn-monitor-accept').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const note = prompt('当選連絡コメント（応募者に表示されます。任意）', '当選です！通常の予約ページから撮影日をお選びください。モニター価格はお支払い画面で自動で適用されます。');
      if (note === null) return;
      btn.disabled = true;
      try {
        const result = await reviewMonitorApplication(btn.dataset.appId, 'accepted', note);
        if (!result.emailed) alert('記録しましたが、応募者へのメールは送れませんでした。応募者に直接ご連絡ください。');
        loadMonitorApplications();
      } catch (err) {
        alert(err.message || '更新に失敗しました。');
        console.error(err);
        btn.disabled = false;
      }
    });
  });
  pendingEl.querySelectorAll('.btn-monitor-reject').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const note = prompt('落選理由（応募者に表示されます。任意）', '今回は定員に達したため見送りとなりました。');
      if (note === null) return;
      btn.disabled = true;
      try {
        const result = await reviewMonitorApplication(btn.dataset.appId, 'rejected', note);
        if (!result.emailed) alert('記録しましたが、応募者へのメールは送れませんでした。応募者に直接ご連絡ください。');
        loadMonitorApplications();
      } catch (err) {
        alert(err.message || '更新に失敗しました。');
        console.error(err);
        btn.disabled = false;
      }
    });
  });
}

// ---------- システム状態 ----------
// Asks /api/status what the deployed Functions can see. If the request itself
// fails (empty 404/405, HTML error page), the API isn't being served at all —
// typically because the domain still points at a static-only deployment.
const STATUS_OK = 'color:oklch(0.45 0.13 160)';
const STATUS_NG = 'color:oklch(0.5 0.17 25)';

function statusRow(label, ok, text, hint) {
  return `<div style="display:flex;gap:10px;align-items:baseline;padding:4px 0">
    <span style="${ok ? STATUS_OK : STATUS_NG};font:700 13px var(--pm-font-body);width:16px">${ok ? '✓' : '✗'}</span>
    <div style="font:13px/1.7 var(--pm-font-body);flex:1;min-width:0"><b>${label}</b>：<span style="${ok ? STATUS_OK : STATUS_NG}">${text}</span>${!ok && hint ? `<div style="font:12px/1.7 var(--pm-font-body);color:var(--pm-text-3)">${hint}</div>` : ''}</div>
  </div>`;
}

async function loadSystemStatus() {
  const el = document.getElementById('pm-system-status');
  const title = '<div style="font:700 15px var(--pm-font-body);margin-bottom:6px">システム状態</div>';
  el.innerHTML = `${title}<div style="font:12px var(--pm-font-body);color:var(--pm-text-3)">確認しています…</div>`;
  let res = null;
  let data = null;
  try {
    const session = await getSession();
    res = await fetch('/api/status', { headers: { Authorization: `Bearer ${session.access_token}` } });
    data = await res.json();
  } catch (e) { /* handled below */ }

  if (!data || !res || !res.ok || !data.ok) {
    const code = res ? `HTTP ${res.status}` : '接続できません';
    el.innerHTML = `${title}${statusRow('サイトのAPI', false, `応答がありません（${code}）`,
      'カメラマン登録・決済・予約キャンセル・通知メールなどが動きません。ドメイン（photo-match.jp）が、APIに対応した Cloudflare Pages のプロジェクトに向いているか、確認してください（古い「Workers」のままだと、APIは動きません）。')}`;
    return;
  }
  const rows = [
    statusRow('サイトのAPI', true, '動作しています'),
    data.supabase_service_role === 'ok'
      ? statusRow('データベースの管理キー', true, '有効')
      : statusRow('データベースの管理キー', false, data.supabase_service_role === 'missing' ? '未設定' : '無効（値が違う可能性）',
        'Cloudflare Pages の「変数とシークレット」に、SUPABASE_SERVICE_ROLE_KEY（Supabase の service_role キー）を設定し、再デプロイしてください。'),
    data.stripe_secret === 'test' || data.stripe_secret === 'live'
      ? statusRow('Stripe（決済）', true, data.stripe_secret === 'live' ? '本番モード' : 'テストモード（テストカードのみ決済できます）')
      : statusRow('Stripe（決済）', false, data.stripe_secret === 'missing' ? '未設定' : '無効（キーの値が違う可能性）', 'STRIPE_SECRET_KEY を設定してください。'),
    statusRow('Stripe の署名シークレット', data.stripe_webhook_secret === 'set', data.stripe_webhook_secret === 'set' ? '設定済み' : '未設定',
      'STRIPE_WEBHOOK_SECRET（whsec_…）を設定してください。未設定だと、決済しても予約が「支払い済み」になりません。'),
    data.resend_key === 'ok'
      ? statusRow('メール送信（Resend）', true, '有効')
      : statusRow('メール送信（Resend）', false, data.resend_key === 'missing' ? '未設定' : '無効（キーの値が違う可能性）', 'RESEND_API_KEY を設定してください。未設定だと、予約通知メールは送られません。'),
    statusRow('メールの送信元', data.email_from === 'set', data.email_from === 'set' ? '設定済み' : '未設定（初期値を使用）', 'EMAIL_FROM を「PhotoMatch &lt;no-reply@photo-match.jp&gt;」の形式で設定してください。'),
  ];
  el.innerHTML = title + rows.join('') + '<div style="font:11px var(--pm-font-body);color:var(--pm-text-muted);margin-top:6px">※設定の値は表示されません。変更した場合は、再デプロイ後に画面を再読み込みしてください。</div>';
}

// ---------- カメラマンの掲載管理 ----------
// Mirrors the server-side check in functions/api/photographers/visibility.js
// (which is the one that actually enforces it).
function missingForApproval(p) {
  const missing = [];
  if (!p.photo_url) missing.push('プロフィール写真');
  if (!p.name || !p.name.trim()) missing.push('表示名');
  if (!AREAS.some((a) => a.label === p.area)) missing.push('活動エリア');
  if (!p.gender) missing.push('性別');
  if (!p.bio || !p.bio.trim()) missing.push('紹介文');
  return missing;
}

const PILL = 'padding:3px 10px;border-radius:100px;font:700 11px var(--pm-font-body);white-space:nowrap';

// カメラマンを見分けるためのID（photographers.id の先頭8文字。同じ名前のカメラマンがいても区別できる）。
// 全体のIDは「IDをコピー」でコピーできる（SQL や問い合わせで使う）。
const shortPhotographerId = (id) => String(id || '').slice(0, 8);

function listingCardHtml(p) {
  const live = p.is_visible !== false;
  const missing = missingForApproval(p);
  const photo = safePhotoUrl(p.photo_url);
  const gender = p.gender === 'female' ? '女性' : p.gender === 'male' ? '男性' : '未設定';
  const pills = [
    live ? `<span style="${PILL};background:oklch(0.94 0.06 160);color:oklch(0.4 0.12 160)">公開中</span>`
      : `<span style="${PILL};background:oklch(0.95 0.05 85);color:oklch(0.5 0.13 75)">非公開</span>`,
    p.is_paused ? `<span style="${PILL};background:oklch(0.93 0.01 220);color:oklch(0.45 0.02 235)">本人が休止中</span>` : '',
    p.verified_at ? `<span style="${PILL};background:oklch(0.94 0.05 200);color:oklch(0.4 0.14 200)">本人確認・研修済み</span>`
      : `<span style="${PILL};background:oklch(0.93 0.01 220);color:oklch(0.45 0.02 235)">本人確認・研修 未確認</span>`,
    p.speaks_english ? `<span style="${PILL};background:oklch(0.94 0.05 245);color:oklch(0.42 0.14 250)">英語対応</span>` : '',
    p.bankLoaded ? (p.bank ? `<span style="${PILL};background:oklch(0.94 0.06 160);color:oklch(0.4 0.12 160)">口座 登録済み</span>`
      : `<span style="${PILL};background:oklch(0.95 0.05 25);color:oklch(0.5 0.16 25)">口座 未登録</span>`) : '',
    p.plans.length && p.plans.some((pl) => !isActivePlan(pl))
      ? `<span style="${PILL};background:oklch(0.95 0.04 300);color:oklch(0.45 0.13 300)">受付プランを限定中</span>` : '',
  ].join('');
  const activePlanCount = p.plans.filter(isActivePlan).length;
  const action = live
    ? `<button data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name || '')}" class="btn-listing-hide pm-btn-danger-outline">掲載を停止する</button>`
    : `<button data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name || '')}" class="btn-listing-approve" ${missing.length ? 'disabled' : ''} style="background:var(--pm-brand-grad-soft);border:none;border-radius:100px;padding:9px 18px;font:700 12px var(--pm-font-body);color:#fff;cursor:pointer;${missing.length ? 'opacity:0.45;cursor:not-allowed' : ''}">承認して公開する</button>`;
  return `
  <div class="pm-card" style="padding:18px 20px;display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">
    <div style="width:96px;aspect-ratio:4/3;border-radius:10px;flex-shrink:0;${photo
      ? `background-image:url(${photo});background-size:cover;background-position:center`
      : 'background:var(--pm-bg-mint);display:flex;align-items:center;justify-content:center;font:11px var(--pm-font-body);color:var(--pm-text-3)'}">${photo ? '' : '写真なし'}</div>
    <div style="flex:1;min-width:220px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
        <span style="font:700 15px var(--pm-font-body)">${escapeHtml(p.name || '（未設定）')}</span>${pills}
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;font:12px var(--pm-font-body);color:var(--pm-text-3)">
        <span>ID <b style="font:700 13px var(--pm-font-num);letter-spacing:0.04em;color:oklch(0.32 0.04 235);background:oklch(0.95 0.02 220);border-radius:6px;padding:2px 8px" title="${escapeHtml(p.id)}">${escapeHtml(shortPhotographerId(p.id))}</b></span>
        <button type="button" class="pm-btn-outline btn-copy-photographer-id" data-id="${escapeHtml(p.id)}" style="font-size:11px;padding:3px 10px">IDをコピー</button>
        ${p.created_at ? `<span>登録 ${escapeHtml(String(p.created_at).slice(0, 10))}</span>` : ''}
      </div>
      <div style="font:12px var(--pm-font-body);color:var(--pm-text-3)">${escapeHtml(p.area || '未設定')} ・ ${gender} ・ 料金プラン ${activePlanCount === p.planCount ? `${p.planCount}件` : `受付中 ${activePlanCount}／${p.planCount}件`}${p.instagram ? ` ・ Instagram @${escapeHtml(p.instagram)}` : ''}</div>
      ${p.price_comment ? `<div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.4 0.02 235);margin-top:6px">ひとこと：${escapeHtml(p.price_comment)}</div>` : ''}
      ${p.bio ? `<div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.4 0.02 235);background:var(--pm-bg-mint);border-radius:10px;padding:10px 12px;margin-top:8px;white-space:pre-wrap">${escapeHtml(p.bio)}</div>` : ''}
      <label style="display:flex;align-items:center;gap:6px;margin-top:10px;font:12px var(--pm-font-body);color:oklch(0.4 0.02 235);cursor:pointer">
        <input type="checkbox" class="withholding-toggle" data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name || '')}" ${p.withholding_tax === false ? '' : 'checked'}>
        報酬から源泉徴収する（個人の場合。法人などは外す）
      </label>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:10px;font:12px var(--pm-font-body);color:oklch(0.4 0.02 235)">
        インボイス登録番号
        <input class="pm-input invoice-number-input" data-id="${escapeHtml(p.id)}" type="text" value="${escapeHtml(p.invoice_number || '')}" placeholder="T＋13桁（未登録なら空欄）" maxlength="16" style="width:190px;padding:6px 10px">
        <button class="pm-btn-outline btn-invoice-save" data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name || '')}" style="font-size:12px;padding:6px 14px">保存</button>
      </div>
      <div style="font:11px/1.7 var(--pm-font-body);color:var(--pm-text-3);margin-top:4px">${!INVOICE_DEDUCTION_ENABLED ? `インボイス${isInvoiceRegistered(p) ? '登録済み' : '未登録'}：報酬は登録の有無にかかわらず同額です（未登録者からの差し引きは停止中）。` : isInvoiceRegistered(p) ? 'インボイス登録済み：登録者の報酬額で支払います。' : 'インボイス未登録：未登録者の報酬額（契約 第4条）で支払います。'}</div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:10px;font:12px var(--pm-font-body);color:oklch(0.4 0.02 235)">
        撮影実績
        <input class="pm-input shoot-count-input" data-id="${escapeHtml(p.id)}" type="number" min="0" step="1" inputmode="numeric" value="${Number.isInteger(p.shoot_count) ? p.shoot_count : ''}" placeholder="未設定" style="width:96px;padding:6px 10px">
        件（一覧に「実績◯+」と表示。空欄で非表示）
        <button class="pm-btn-outline btn-shoot-count-save" data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name || '')}" style="font-size:12px;padding:6px 14px">保存</button>
      </div>
      ${listingPlansHtml(p)}
      ${listingBankHtml(p)}
      ${!live && missing.length ? `<div class="pm-error-text" style="margin-top:8px">未入力：${missing.join('・')}（本人に入力を依頼してください）</div>` : ''}
      ${!live && !missing.length && !p.planCount ? '<div style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-top:8px">公開すると、標準の4プランを登録します。</div>' : ''}
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
        ${action}
        <a href="profile.html?id=${encodeURIComponent(p.id)}" target="_blank" rel="noopener" class="pm-btn-outline" style="text-decoration:none;display:inline-block">プロフィールを見る</a>
      </div>
    </div>
  </div>`;
}

// 掲載管理のカード：受け付けるプラン（チェックを外したプランは、お客様の画面に出ない）。
// スマホプランだけを撮るカメラマンなどに使う。プランの価格・内容はここでは変えない。
function listingPlansHtml(p) {
  if (!p.plans.length) return '';
  const boxes = p.plans.map((pl) => `
    <label style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:100px;cursor:pointer;border:1px solid ${isActivePlan(pl) ? 'oklch(0.8 0.08 200)' : 'var(--pm-border-faint)'};background:${isActivePlan(pl) ? 'oklch(0.97 0.03 200)' : '#fff'};color:${isActivePlan(pl) ? 'oklch(0.32 0.06 220)' : 'var(--pm-text-muted)'}">
      <input type="checkbox" class="plan-active-toggle" data-id="${escapeHtml(p.id)}" data-name="${escapeHtml(p.name || '')}" data-plan="${escapeHtml(pl.name)}" ${isActivePlan(pl) ? 'checked' : ''}>
      ${escapeHtml(pl.name)}<span style="font-family:var(--pm-font-num);font-size:11px">¥${Number(pl.price).toLocaleString('ja-JP')}</span>
    </label>`).join('');
  return `<div style="margin-top:10px;font:12px/1.7 var(--pm-font-body);color:oklch(0.4 0.02 235)">
    受け付けるプラン
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${boxes}</div>
    <div style="font-size:11px;color:var(--pm-text-3);margin-top:4px">チェックを外したプランは、このカメラマンのプロフィール・予約画面に出なくなります（入っている予約はそのまま）。</div>
  </div>`;
}

// 掲載管理のカード：報酬の振込先（本人が管理画面の「報酬の振込先を登録する」で入力したもの）。
// 口座番号は、開いたときだけ見えるようにしておく（画面をのぞかれても見えないように）。
function bankTransferText(a) {
  const type = a.account_type === 'checking' ? '当座' : '普通';
  return `${a.bank_name} ${a.branch_name} ${type} ${a.account_number} ${a.account_holder_name}`;
}
function listingBankHtml(p) {
  if (!p.bankLoaded) return '';
  if (!p.bank) {
    return '<div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.5 0.16 25);margin-top:10px">報酬の振込先：未登録（本人の管理画面の「報酬の振込先を登録する」から登録してもらってください）</div>';
  }
  const a = p.bank;
  const row = (label, value, mono) => `<div style="display:flex;gap:10px"><span style="width:84px;flex-shrink:0;color:var(--pm-text-3)">${label}</span><span style="${mono ? 'font-family:var(--pm-font-num);letter-spacing:0.04em;' : ''}color:oklch(0.3 0.03 235);font-weight:700">${escapeHtml(value)}</span></div>`;
  return `<details class="pm-bank-details" style="margin-top:10px;font:12px/1.9 var(--pm-font-body)">
    <summary style="cursor:pointer;color:oklch(0.45 0.14 210);font-weight:700">報酬の振込先を見る</summary>
    <div style="background:var(--pm-bg-mint);border-radius:10px;padding:10px 12px;margin-top:6px">
      ${row('金融機関', a.bank_name)}
      ${row('支店', a.branch_name)}
      ${row('種別', a.account_type === 'checking' ? '当座' : '普通')}
      ${row('口座番号', a.account_number, true)}
      ${row('口座名義', a.account_holder_name)}
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:6px">
        <button type="button" class="pm-btn-outline btn-copy-bank" data-text="${escapeHtml(bankTransferText(a))}" style="font-size:11px;padding:3px 10px">振込先をまとめてコピー</button>
        ${a.updated_at ? `<span style="color:var(--pm-text-3)">更新 ${escapeHtml(String(a.updated_at).slice(0, 10))}</span>` : ''}
      </div>
    </div>
  </details>`;
}

async function loadListings() {
  const all = await getPhotographersForReview();
  // 振込先は別のテーブル（運営だけが読める）。読めなくても掲載管理は表示する
  try {
    const banks = await getBankAccountsForPhotographers(all.map((p) => p.id));
    all.forEach((p) => { p.bank = banks[p.id] || null; p.bankLoaded = true; });
  } catch (err) {
    console.error('bank accounts', err);
  }
  const pending = all.filter((p) => p.is_visible === false);
  const live = all.filter((p) => p.is_visible !== false);

  const pendingEl = document.getElementById('pm-listing-pending');
  pendingEl.innerHTML = pending.length ? pending.map(listingCardHtml).join('') : '<div class="pm-empty">公開待ちのカメラマンはいません。</div>';
  const liveEl = document.getElementById('pm-listing-live');
  liveEl.innerHTML = live.length ? live.map(listingCardHtml).join('') : '<div class="pm-empty">公開中のカメラマンはいません。</div>';

  document.querySelectorAll('.btn-copy-bank').forEach((btn) => btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.text);
      const label = btn.textContent;
      btn.textContent = 'コピーしました';
      setTimeout(() => { btn.textContent = label; }, 1500);
    } catch (err) {
      prompt('振込先です。コピーしてお使いください。', btn.dataset.text);
    }
  }));

  document.querySelectorAll('.btn-copy-photographer-id').forEach((btn) => btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.id);
      const label = btn.textContent;
      btn.textContent = 'コピーしました';
      setTimeout(() => { btn.textContent = label; }, 1500);
    } catch (err) {
      prompt('カメラマンのID（全体）です。コピーしてお使いください。', btn.dataset.id);
    }
  }));

  const bind = (selector, visible, confirmText) => {
    document.querySelectorAll(selector).forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (btn.disabled || !confirm(confirmText(btn.dataset.name))) return;
        // 「審査済」バッジの根拠。初めて公開するときは、本人確認と接客研修を終えているか確認する。
        const target = all.find((p) => p.id === btn.dataset.id);
        let verified = false;
        if (visible && target && !target.verified_at) {
          if (!confirm(`${btn.dataset.name}さんの「本人確認」と「接客研修」は完了していますか？\n完了している場合だけ OK を押してください（サイトに「審査済」と表示されます）。`)) return;
          verified = true;
        }
        btn.disabled = true;
        try {
          const res = await setPhotographerVisibility(btn.dataset.id, visible, verified);
          if (res.plansAdded) alert(`標準の料金プランを${res.plansAdded}件登録しました。`);
          await loadListings();
        } catch (err) {
          alert(err.message || '更新に失敗しました。');
          console.error(err);
          btn.disabled = false;
        }
      });
    });
  };
  document.querySelectorAll('.plan-active-toggle').forEach((box) => {
    box.addEventListener('change', async () => {
      const on = box.checked;
      document.querySelectorAll(`.plan-active-toggle[data-id="${CSS.escape(box.dataset.id)}"]`).forEach((b) => { b.disabled = true; });
      try {
        await setPlanActive(box.dataset.id, box.dataset.plan, on);
        await loadListings();
      } catch (err) {
        alert(err.message || '保存に失敗しました。');
        box.checked = !on;
        document.querySelectorAll(`.plan-active-toggle[data-id="${CSS.escape(box.dataset.id)}"]`).forEach((b) => { b.disabled = false; });
      }
    });
  });
  document.querySelectorAll('.withholding-toggle').forEach((box) => {
    box.addEventListener('change', async () => {
      const on = box.checked;
      if (!confirm(on ? `${box.dataset.name}さんの報酬から、源泉徴収をするようにします。よろしいですか？` : `${box.dataset.name}さんの報酬から、源泉徴収をしないようにします（法人など対象外の場合のみ）。よろしいですか？`)) {
        box.checked = !on;
        return;
      }
      box.disabled = true;
      try {
        await setPhotographerWithholding(box.dataset.id, on);
        await Promise.all([loadListings(), loadPayouts()]);
      } catch (err) {
        alert(err.message || '保存に失敗しました。');
        box.checked = !on;
        box.disabled = false;
      }
    });
  });
  document.querySelectorAll('.btn-shoot-count-save').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const input = document.querySelector(`.shoot-count-input[data-id="${CSS.escape(btn.dataset.id)}"]`);
      const value = input.value.trim();
      if (value !== '' && !/^\d+$/.test(value)) { alert('撮影実績は0以上の整数で入力してください。'); return; }
      btn.disabled = true;
      try {
        await setPhotographerShootCount(btn.dataset.id, value === '' ? null : Number(value));
        alert(value === '' ? `${btn.dataset.name}さんの実績表示を消しました。` : `${btn.dataset.name}さんの撮影実績を「実績${value}+」で表示します。`);
        await loadListings();
      } catch (err) {
        alert(err.message || '保存に失敗しました。');
        btn.disabled = false;
      }
    });
  });
  document.querySelectorAll('.btn-invoice-save').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = CSS.escape(btn.dataset.id);
      const number = document.querySelector(`.invoice-number-input[data-id="${id}"]`).value.trim().toUpperCase().replace(/[-\s]/g, '');
      if (number && !/^T\d{13}$/.test(number)) { alert('登録番号は「T」と13桁の数字で入力してください（例：T1234567890123）。'); return; }
      const what = number
        ? `インボイス登録番号を ${number} にします（これから送金する分は、登録者の報酬額で支払います）。`
        : 'インボイス未登録にします（これから送金する分は、未登録者の報酬額で支払います）。';
      if (!confirm(`${btn.dataset.name}さん：${what}\n\nよろしいですか？`)) return;
      btn.disabled = true;
      try {
        await setPhotographerInvoice(btn.dataset.id, number);
        await loadListings();
      } catch (err) {
        alert(err.message || '保存に失敗しました。');
        btn.disabled = false;
      }
    });
  });
  bind('.btn-listing-approve', true, (name) => `${name}さんを公開します。検索ページ・プロフィールページに表示され、予約を受け付けるようになります。よろしいですか？`);
  bind('.btn-listing-hide', false, (name) => `${name}さんの掲載を停止します。検索ページに表示されなくなり、新規の予約を受け付けなくなります（本人は再開できません）。よろしいですか？`);
}

// ---------- 口コミの管理 ----------
function reviewCardHtml(rv) {
  const stars = '★'.repeat(rv.stars) + '☆'.repeat(5 - rv.stars);
  return `
  <div class="pm-card" style="padding:16px 20px">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:6px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
        <span style="font:700 14px var(--pm-font-body)">${escapeHtml(rv.photographers?.name || rv.photographer_id)}</span>
        <span style="color:var(--pm-star);font:13px var(--pm-font-body)">${stars}</span>
        ${rv.is_hidden ? `<span style="${PILL};background:oklch(0.93 0.01 220);color:oklch(0.45 0.02 235)">非表示中</span>` : ''}
      </div>
      <span style="font:12px var(--pm-font-num);color:var(--pm-text-muted)">${escapeHtml(String(rv.created_at || '').slice(0, 10))}</span>
    </div>
    <div style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-bottom:6px">投稿者の表示名：${escapeHtml(rv.reviewer_name)}</div>
    ${rv.comment ? `<div style="font:13px/1.7 var(--pm-font-body);color:oklch(0.35 0.02 235);background:var(--pm-bg-mint);border-radius:10px;padding:10px 12px;white-space:pre-wrap">${escapeHtml(rv.comment)}</div>` : '<div style="font:12px var(--pm-font-body);color:var(--pm-text-muted)">（コメントなし）</div>'}
    <div style="margin-top:10px">
      ${rv.is_hidden
        ? `<button data-id="${rv.id}" class="btn-review-show pm-btn-outline">再表示する</button>`
        : `<button data-id="${rv.id}" class="btn-review-hide pm-btn-danger-outline">非表示にする</button>`}
    </div>
  </div>`;
}

// 撮影後のアンケート：集計（平均・すすめたい度・30日後のマッチ数の変化）と、新しい順の回答。
async function loadSurveys() {
  const summaryEl = document.getElementById('pm-surveys-summary');
  const listEl = document.getElementById('pm-surveys-admin');
  let rows;
  try {
    rows = await getSurveysForOps(300);
  } catch (err) {
    summaryEl.innerHTML = '';
    listEl.innerHTML = '<div class="pm-empty">アンケートの表がまだありません（supabase/schema.sql の「撮影後のアンケート」を実行してください）。</div>';
    throw err;
  }
  const delivery = rows.filter((r) => r.kind === 'delivery');
  const day30 = rows.filter((r) => r.kind === 'day30');
  const avg = (key) => {
    const v = delivery.map((r) => r.answers && r.answers[key]).filter((x) => typeof x === 'number');
    return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : '—';
  };
  // すすめたい度（NPS）：9〜10 の割合 − 0〜6 の割合。
  const rec = delivery.map((r) => r.answers && r.answers.recommend).filter((x) => typeof x === 'number');
  const nps = rec.length ? Math.round(((rec.filter((x) => x >= 9).length - rec.filter((x) => x <= 6).length) / rec.length) * 100) : null;
  const up = day30.filter((r) => r.answers && ['muchUp', 'up'].includes(r.answers.matches)).length;
  const known = day30.filter((r) => r.answers && r.answers.matches && r.answers.matches !== 'unknown').length;
  const card = (k, v, sub) => `<div class="pm-card" style="padding:14px 16px"><div style="font:11px var(--pm-font-body);color:var(--pm-text-muted)">${k}</div><div style="font:800 22px var(--pm-font-num);margin:4px 0">${v}</div><div style="font:11px/1.6 var(--pm-font-body);color:var(--pm-text-3)">${sub}</div></div>`;
  summaryEl.innerHTML = [
    card('撮影全体の満足度', avg('overall'), `5点満点・${delivery.length}件の平均`),
    card('カメラマンの対応', avg('photographer'), '5点満点の平均'),
    card('写真の満足度', avg('photos'), '5点満点の平均'),
    card('すすめたい度（NPS）', nps == null ? '—' : `${nps > 0 ? '+' : ''}${nps}`, '9〜10点の割合 − 0〜6点の割合'),
    card('30日後：マッチ数が増えた', known ? `${up} / ${known}人` : '—', `「まだわからない」を除く・回答${day30.length}件`),
  ].join('');
  listEl.innerHTML = rows.length ? rows.slice(0, 50).map((r) => {
    const b = r.bookings || {};
    const who = `${escapeHtml(b.customer_name || '依頼者')} 様 ・ ${escapeHtml(b.booking_date || '')} ${String(b.start_time || '').slice(0, 5)} ・ ${escapeHtml((b.photographers && b.photographers.name) || '')}`;
    return `<details class="pm-card" style="padding:14px 18px">
      <summary style="cursor:pointer;font:700 13px var(--pm-font-body)">${r.kind === 'delivery' ? '納品後' : '30日後'}：${who}<span style="font:400 11px var(--pm-font-body);color:var(--pm-text-muted);margin-left:8px">${escapeHtml(String(r.submitted_at || '').slice(0, 10))}</span></summary>
      <div style="margin-top:12px">${surveyAnswersHtml(r.kind, r)}</div>
    </details>`;
  }).join('') : '<div class="pm-empty">アンケートの回答はまだありません。</div>';
}

async function loadReviews() {
  const reviews = await getReviewsForModeration(50);
  const el = document.getElementById('pm-reviews-admin');
  el.innerHTML = reviews.length ? reviews.map(reviewCardHtml).join('') : '<div class="pm-empty">投稿された口コミはまだありません。</div>';
  const bind = (selector, hidden, confirmText) => {
    el.querySelectorAll(selector).forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm(confirmText)) return;
        btn.disabled = true;
        try {
          await setReviewHidden(btn.dataset.id, hidden);
          await loadReviews();
        } catch (err) {
          alert(err.message || '更新に失敗しました。');
          console.error(err);
          btn.disabled = false;
        }
      });
    });
  };
  bind('.btn-review-hide', true, 'この口コミを非表示にします。カメラマンのページから消え、評価の集計にも入らなくなります。よろしいですか？');
  bind('.btn-review-show', false, 'この口コミを再表示します。よろしいですか？');
}

function bankAccountLineHtml(account) {
  if (!account) return '<div class="pm-error-text" style="margin:10px 0">振込先口座が未登録です。カメラマンに登録を依頼してください。</div>';
  const typeLabel = account.account_type === 'checking' ? '当座' : '普通';
  return `<div style="font:12px/1.8 var(--pm-font-body);color:oklch(0.4 0.02 235);background:var(--pm-bg-mint);border-radius:10px;padding:10px 12px;margin:10px 0">
    振込先：${escapeHtml(account.bank_name)} ${escapeHtml(account.branch_name)} ${typeLabel} ${escapeHtml(account.account_number)}　名義：${escapeHtml(account.account_holder_name)}
    ${/PayPay/i.test(String(account.bank_name)) ? '' : '<div style="font-size:11px;color:var(--pm-text-3)">PayPay銀行以外のため、振込手数料を差し引いて振り込みます（契約どおり）。</div>'}
  </div>`;
}

// カメラマンごとにまとめて表示・送金する（銀行振込は1件ずつより合算1回の方が
// 手数料・手間の両面で現実的なため）。
function payoutGroupHtml(group, { ready }) {
  const bookingLines = group.items.map((b) => {
    const amount = photographerPayoutFor(b);
    const optionCount = (b.options || []).length;
    const payoutOptions = payoutOptionCount(b);
    const onceOptions = onceOptionPayoutCount(b);
    const ext = extendCountOf(b);
    const what = b.status === 'canceled'
      ? cancelCompLabel(b)
      : `${escapeHtml(b.plan_name || '')}${optionCount ? `＋オプション${optionCount}件${usesFixedPayout(b) ? (payoutOptions ? `（${[onceOptions ? 'オプション報酬1回' : '', ext ? `延長${ext * EXTEND_UNIT_MIN}分` : ''].filter(Boolean).join('＋')}）` : '（報酬対象外）') : (payoutOptions !== optionCount ? `（報酬対象${payoutOptions}件）` : '')}` : ''}`;
    // Lateness can only be judged once the shoot has started; until its
    // payout is sent, ops can still turn it into a same-day cancellation.
    const noShow = noShowQuote(b).allowed
      ? ` <button data-booking-id="${b.id}" class="btn-no-show" style="background:none;border:none;padding:0 0 0 6px;font:700 11px var(--pm-font-body);color:var(--pm-warn-text);text-decoration:underline;cursor:pointer">遅刻キャンセルにする</button>`
      : '';
    return `<div style="font:12px var(--pm-font-body);color:var(--pm-text-3)">・${b.booking_date} ${String(b.start_time || '').slice(0, 5)}　${what}　依頼者：${escapeHtml(b.customer_name || '-')}　¥${amount.toLocaleString()}${taxDeductionFor(b, b.photographers) ? `（${usesFixedPayout(b) ? 'インボイス未登録の報酬額' : '消費税相当額'} −¥${taxDeductionFor(b, b.photographers).toLocaleString()}）` : ''}${b.payout_hold ? `　<b style="color:var(--pm-warn-text)">送金保留中（${escapeHtml(b.payout_hold_reason || '')}）</b>` : ''}${b.status !== 'canceled' && !b.delivered_at ? '　<b style="color:var(--pm-warn-text)">未納品</b>' : ''}${!ready && !b.payout_hold && payoutBasisDate(b) && !payoutMonthClosed(b) ? '　<span style="color:var(--pm-text-muted)">今月締め（翌月25日払い）</span>' : ''}${noShow}</div>`;
  }).join('') + (group.rewards || []).map((r) => `<div style="font:12px var(--pm-font-body);color:var(--pm-text-3)">・${jstDateIso(new Date(r.picked_at))}　異性スタッフ写真セレクト報酬${r.order_number ? `（${escapeHtml(r.order_number)}）` : ''}　¥${r.amount.toLocaleString()}${!ready && !staffRewardMonthClosed(r) ? '　<span style="color:var(--pm-text-muted)">今月締め（翌月25日払い）</span>' : ''}</div>`).join('');
  const count = group.items.length + (group.rewards || []).length;
  return `
  <div class="pm-card" style="padding:18px 20px">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;margin-bottom:8px">
      <div style="min-width:0">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;flex-wrap:wrap">
          <span style="font:700 15px var(--pm-font-body)">${escapeHtml(group.photographerName)}</span>
          <span style="font:700 14px var(--pm-font-num);color:oklch(0.4 0.14 200)">報酬 ¥${group.total.toLocaleString()}（${count}件）</span>
          <span style="font:12px var(--pm-font-body);color:var(--pm-text-3)">${group.taxDeduction ? `インボイス未登録分 −¥${group.taxDeduction.toLocaleString()} ・ ` : ''}${group.withholding ? `源泉徴収 −¥${group.withholding.toLocaleString()}` : '源泉徴収なし（対象外）'} → <b style="color:oklch(0.3 0.02 235)">振込額 ¥${group.net.toLocaleString()}</b></span>
        </div>
      </div>
    </div>
    ${ready ? bankAccountLineHtml(group.bankAccount) : ''}
    <div style="margin-bottom:10px">${bookingLines}</div>
    ${ready ? `
    <div style="display:flex;gap:8px">
      <button data-photographer-id="${group.photographerId}" data-booking-ids="${group.items.map((b) => b.id).join(',')}" data-reward-ids="${(group.rewards || []).map((r) => r.id).join(',')}" data-total="${group.total}" data-tax-deduction="${group.taxDeduction}" data-withholding="${group.withholding}" data-net="${group.net}" class="btn-payout-release" ${group.bankAccount ? '' : 'disabled'} style="background:var(--pm-brand-grad-soft);border:none;border-radius:100px;padding:9px 18px;font:700 12px var(--pm-font-body);color:#fff;cursor:pointer">まとめて振込済みにする</button>
    </div>` : ''}
  </div>`;
}

// rewards：異性スタッフ写真セレクトの報酬（受取先のカメラマンの振込に合算する）。
function groupByPhotographer(bookings, bankAccounts, rewards = []) {
  const map = new Map();
  const groupFor = (key, photographer) => {
    if (!map.has(key)) {
      map.set(key, {
        photographerId: key,
        photographerName: photographer?.name || key,
        withholdingApplies: photographer?.withholding_tax !== false,
        bankAccount: bankAccounts[key] || null,
        items: [],
        rewards: [],
        total: 0,
        taxDeduction: 0,
      });
    }
    return map.get(key);
  };
  rewards.forEach((r) => {
    const group = groupFor(r.payee_photographer_id, r.photographers);
    group.rewards.push(r);
    group.total += r.amount;
  });
  bookings.forEach((b) => {
    const key = b.photographer_id;
    const group = groupFor(key, b.photographers);
    group.items.push(b);
    group.total += photographerPayoutFor(b);
    // インボイス未登録の人は、未登録者の報酬額との差額（旧ルールは消費税相当額）を差し引く（functions/_lib/payouts.js と同じ計算）。
    group.taxDeduction += taxDeductionFor(b, b.photographers);
  });
  // 源泉徴収は1回の振込（まとめて送る分）にかかり、インボイス未登録分を差し引いた後の額が基準。
  // 表示は「まとめて振込済みにする」で送る場合の額。
  return [...map.values()].map((g) => {
    const base = g.total - g.taxDeduction;
    const withholding = g.withholdingApplies ? withholdingTaxFor(base) : 0;
    return { ...g, withholding, net: base - withholding };
  });
}

async function loadPayouts() {
  // ¥0 の無料再撮影は送金の対象外。
  const bookings = (await getPayoutCandidates()).filter((b) => photographerPayoutFor(b) > 0);
  const today = jstDateIso();
  const ready = [];
  const waiting = [];
  // 納品月末締め・翌月25日払い：前月までに納品した撮影（キャンセル補償は前月までの撮影予定日）が
  // 今月25日の振込の対象。未納品は payoutMonthClosed が false。
  bookings.forEach((b) => (payoutMonthClosed(b, today) && !b.payout_hold ? ready : waiting).push(b));
  // 異性スタッフ写真セレクトの報酬：送った日の月末締め・翌月25日払い。
  const rewards = await getPendingStaffRewards();
  const readyRewards = rewards.filter((r) => staffRewardMonthClosed(r, today));
  const waitingRewards = rewards.filter((r) => !staffRewardMonthClosed(r, today));

  const photographerIds = [...new Set([...ready, ...waiting].map((b) => b.photographer_id).concat(rewards.map((r) => r.payee_photographer_id)))];
  const bankAccounts = await getBankAccountsForPhotographers(photographerIds);
  const readyGroups = groupByPhotographer(ready, bankAccounts, readyRewards);
  const waitingGroups = groupByPhotographer(waiting, bankAccounts, waitingRewards);

  const readyEl = document.getElementById('pm-payout-ready');
  readyEl.innerHTML = readyGroups.length
    ? readyGroups.map((g) => payoutGroupHtml(g, { ready: true })).join('')
    : '<div class="pm-empty">現在、送金可能な予約はありません。</div>';

  const waitingEl = document.getElementById('pm-payout-waiting');
  waitingEl.innerHTML = waitingGroups.length
    ? waitingGroups.map((g) => payoutGroupHtml(g, { ready: false })).join('')
    : '<div class="pm-empty">対象データがありません。</div>';

  const bookingsById = Object.fromEntries(bookings.map((b) => [b.id, b]));
  [readyEl, waitingEl].forEach((el) => el.querySelectorAll('.btn-no-show').forEach((btn) => {
    btn.addEventListener('click', () => handleNoShow(bookingsById[btn.dataset.bookingId], btn, () => { loadPayouts(); loadBookings(); }));
  }));

  readyEl.querySelectorAll('.btn-payout-release').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ids = btn.dataset.bookingIds.split(',').filter(Boolean);
      const rewardIds = (btn.dataset.rewardIds || '').split(',').filter(Boolean);
      const total = Number(btn.dataset.total).toLocaleString();
      const taxDeduction = Number(btn.dataset.taxDeduction);
      const withholding = Number(btn.dataset.withholding);
      const net = Number(btn.dataset.net).toLocaleString();
      const taxLine = (taxDeduction ? `\nインボイス未登録分：−¥${taxDeduction.toLocaleString()}` : '')
        + (withholding ? `\n源泉徴収：−¥${withholding.toLocaleString()}（翌月10日までに税務署へ納付）` : '\n源泉徴収：なし（対象外）')
        + `\n振込額：¥${net}`;
      if (!confirm(`${ids.length + rewardIds.length}件・報酬¥${total}を銀行振込済みとして記録します（実際の振込は別途行ってください）。${taxLine}\n\nよろしいですか？`)) return;
      btn.disabled = true;
      try {
        const res = await releasePayouts(ids, '月次バッチ（月末締め・翌月25日払い）', rewardIds);
        const failed = res.results.filter((r) => !r.ok);
        if (failed.length) alert(`${res.released}件を記録しました。${failed.length}件は記録できませんでした：\n${failed.map((f) => `・${f.error}`).join('\n')}`);
        else alert(`${res.released}件を振込済みとして記録し、カメラマンにメールでお知らせしました。`);
        loadPayouts();
      } catch (err) {
        alert(err.message || '更新に失敗しました。');
        console.error(err);
        btn.disabled = false;
      }
    });
  });
}

// 遅刻キャンセル（送金一覧と予約の管理の両方から使う）。
async function handleNoShow(b, btn, after) {
  const q = noShowQuote(b);
  if (!q.allowed) return;
  const yen = (n) => `¥${n.toLocaleString()}`;
  const note = prompt(
    `${b.booking_date} ${String(b.start_time).slice(0, 5)}〜 ${b.customer_name || ''} 様の予約を、遅刻（15分以上）による当日キャンセルとして処理します。\n\n`
    + `キャンセル料（プラン料金）：${yen(q.planFee)}${q.optionsKept ? `\nオプション料金（返金なし）：${yen(q.optionsKept)}` : ''}\nお客様への返金：${yen(Math.max(0, q.refund - alreadyRefundedTotal(b)))}${alreadyRefundedTotal(b) ? `（Stripeで返金済みの ${yen(alreadyRefundedTotal(b))} を除く）` : ''}\nカメラマンへの報酬：${yen(photographerPayoutFor(b))} → 補償 ${yen(q.photographerComp)}\n\n`
    + 'お客様・カメラマンにメールで通知されます。取り消しはできません。\nメモ（任意。遅刻の状況など）を入力してOKを押してください。',
    '',
  );
  if (note === null) return;
  btn.disabled = true;
  try {
    const result = await markNoShow(b.id, note);
    if (result.refund_status === 'failed') alert('処理しましたが、自動返金に失敗しました。Stripe の管理画面から手動で返金してください。');
    after();
  } catch (err) {
    alert(err.message || '遅刻キャンセルの処理に失敗しました。');
    console.error(err);
    btn.disabled = false;
  }
}

// ---- 予約の管理 ----
const reschedModal = mountRescheduleModal(document.getElementById('pm-ops-resched-mount'));
const staffPickForm = mountStaffPickForm(document.getElementById('pm-ops-staffpick-mount'), { send: sendStaffPick });
const chatModal = mountChatModal(document.getElementById('pm-chat-mount'));
const openOpsChat = (b) => chatModal.open(b.id, 'ops', `${b.customer_name || '依頼者'} ⇄ ${b.photographer_name || 'カメラマン'}`, `${b.booking_date} ${String(b.start_time).slice(0, 5)}〜`);
const OPS_STATUS = { pending_payment: '決済待ち', paid: '確定', confirmed: '確定', requested: '依頼中', completed: '完了', canceled: 'キャンセル済' };
const CANCEL_REASON_LABEL = { customer: 'お客様がキャンセル', no_show: '遅刻キャンセル', system: '決済の取り消し（自動）', ops: '運営がキャンセル' };
const REFUND_LABEL = { none: '返金なし', pending: '返金処理中', succeeded: '返金済み', failed: '自動返金に失敗' };
const GENDER_LABEL = { male: '男性', female: '女性', other: '回答しない' };
const yen = (n) => `¥${Number(n || 0).toLocaleString()}`;

const hasStaffPickOption = (b) => (b.options || []).some((o) => o.key === OPPOSITE_SEX_OPTION_KEY);
// Delivered, has the 異性スタッフ写真セレクト option, and the pick hasn't been sent yet.
const needsStaffPick = (b) => b.status !== 'canceled' && !!b.delivered_at && hasStaffPickOption(b) && !b.staff_pick_at;

// チャットの件数と最後のやり取り（loadBookings() が予約ごとに入れる）。
// 運営がメッセージを読めない設定（"messages: ops read" ポリシーが未適用）のときは空のまま。
let chatStats = {};
const CHAT_ROLE_LABEL = { client: 'お客様', pro: 'カメラマン' };
const shortDateTime = (iso) => new Date(iso).toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
function chatStatFor(id) {
  const rows = chatStats[id] || [];
  if (!rows.length) return { count: 0, label: 'チャット（0件）', last: '' };
  const last = rows.reduce((a, r) => (r.created_at > a.created_at ? r : a));
  return {
    count: rows.length,
    label: `チャット（${rows.length}件）`,
    last: `最終 ${shortDateTime(last.created_at)}・${CHAT_ROLE_LABEL[last.sender_role] || ''}`,
  };
}
const chatButtonHtml = (b, cls) => {
  const st = chatStatFor(b.id);
  return `<button type="button" data-id="${b.id}" class="${cls}${st.count ? ' has-chat' : ''}" title="${escapeHtml(st.last || 'まだやり取りはありません')}">${st.label}${st.last ? `<small>${escapeHtml(st.last)}</small>` : ''}</button>`;
};

// お客様へのメールの送信記録（email_log。loadBookings() が予約ごとに入れる）。
// 予約カードに「メール：予約確定 ✓ 12/1 10:02 ・ 納品 ✕ 送信失敗」のように出す。メッセージの通知は件数だけ。
let emailLogs = {};
function emailLogHtml(b) {
  const rows = (emailLogs[b.id] || []).filter((r) => r.recipient_role === 'customer');
  if (!rows.length) return '';
  const msgs = rows.filter((r) => r.kind === 'message');
  const items = rows.filter((r) => r.kind !== 'message').map((r) => {
    const label = escapeHtml(EMAIL_KIND_LABELS[r.kind] || r.kind);
    if (r.status === 'failed') return `<b style="color:var(--pm-warn-text)" title="${escapeHtml(r.error || '')}">${label} ✕ 送信失敗（${shortDateTime(r.created_at)}）</b>`;
    if (r.status === 'skipped') return `<span style="color:var(--pm-warn-text)">${label} − 未送信（メール未設定）</span>`;
    return `${label} ✓ ${shortDateTime(r.created_at)}`;
  });
  const failedMsgs = msgs.filter((r) => r.status === 'failed').length;
  if (msgs.length) items.push(`メッセージの通知 ${msgs.length}件${failedMsgs ? `<b style="color:var(--pm-warn-text)">（うち失敗 ${failedMsgs}件）</b>` : ''}`);
  return `<div>お客様へのメール：${items.join(' ・ ')}</div>`;
}

// キャンセルで返金できる額：支払い済みの合計から、Stripe の管理画面などで返金済みの分を除いた額。
const refundableOf = (b) => (b.status === 'pending_payment' ? 0 : Math.max(0, (b.total_price || 0) - alreadyRefundedTotal(b)));

function opsBookingCardHtml(b) {
  const optionLabels = (b.options || []).map(bookedOptionLabel).filter(Boolean);
  const active = RESCHEDULABLE_STATUSES.includes(b.status) || b.status === 'pending_payment';
  const canAct = b.payout_status !== 'released';
  const actions = [];
  actions.push(chatButtonHtml(b, 'btn-ops-chat pm-btn-outline pm-ops-chat-btn'));
  if (canAct && RESCHEDULABLE_STATUSES.includes(b.status)) actions.push(`<button data-id="${b.id}" class="btn-ops-resched pm-btn-outline">日程変更</button>`);
  if (canAct && active) actions.push(`<button data-id="${b.id}" class="btn-ops-cancel pm-btn-danger-outline">キャンセル（返金）</button>`);
  if (noShowQuote(b).allowed) actions.push(`<button data-id="${b.id}" class="btn-ops-noshow pm-btn-danger-outline">遅刻キャンセル</button>`);
  if (b.status === 'canceled' && ['failed', 'pending'].includes(b.refund_status)) actions.push(`<button data-id="${b.id}" class="btn-ops-refunded pm-btn-outline">手動で返金済みにする</button>`);
  if (needsStaffPick(b) || (b.staff_pick_at && hasStaffPickOption(b))) actions.push(`<button data-id="${b.id}" class="btn-ops-pick pm-btn-outline">${b.staff_pick_at ? 'おすすめを送り直す' : 'おすすめを送る'}</button>`);
  if (b.payout_hold) actions.push(`<button data-id="${b.id}" class="btn-ops-unhold pm-btn-outline">送金の保留を解除</button>`);
  else if (canAct && b.status !== 'canceled') actions.push(`<button data-id="${b.id}" class="btn-ops-hold pm-btn-outline" style="font-size:11px">送金を保留</button>`);
  const reasons = [
    b.status === 'canceled' ? `${CANCEL_REASON_LABEL[b.cancel_reason] || 'キャンセル'}${b.cancel_note ? `：${escapeHtml(b.cancel_note)}` : ''}` : '',
    b.status === 'canceled' && b.refund_status ? `${REFUND_LABEL[b.refund_status] || b.refund_status} ${yen(b.refund_amount)}` : '',
    b.payout_hold ? `<b style="color:var(--pm-warn-text)">送金保留：${escapeHtml(b.payout_hold_reason || '')}</b>` : '',
    b.refund_status === 'failed' ? '<b style="color:var(--pm-warn-text)">Stripeで手動返金が必要</b>' : '',
    needsStaffPick(b) ? `<b style="color:var(--pm-warn-text)">異性スタッフ写真セレクト：未送信（${b.customer_gender === 'male' ? '女性' : b.customer_gender === 'female' ? '男性' : '異性の'}スタッフが選ぶ）</b>` : '',
    b.staff_pick_at ? `異性スタッフのおすすめ送信済み（${b.staff_pick_at.slice(0, 10)}${b.staff_pick_by && staffNames[b.staff_pick_by] ? `・${escapeHtml(staffNames[b.staff_pick_by])}` : ''}）<a href="staff-pick.html?id=${encodeURIComponent(b.id)}" target="_blank" rel="noopener" style="margin-left:6px;color:oklch(0.45 0.14 210);font-weight:700">カードを見る ↗</a>` : '',
    b.delivered_at && isValidDeliveryUrl(b.delivery_url) ? `納品：<a href="${escapeHtml(b.delivery_url)}" target="_blank" rel="noopener noreferrer">Googleドライブを開く</a>` : '',
    awaitingPhotographerAck(b) ? `<b style="color:var(--pm-warn-text)">カメラマン未確認${b.ack_alerted_at ? '（期限超過・通知済み）' : ''}</b>` : '',
    b.photographer_ack_at && b.status !== 'canceled' ? 'カメラマン確認済み' : '',
    b.rescheduled_count ? `日程変更 ${b.rescheduled_count}回（変更前：${b.previous_booking_date} ${String(b.previous_start_time || '').slice(0, 5)}〜）` : '',
  ].filter(Boolean);
  return `
  <div class="pm-card" style="padding:14px 18px" data-booking-row="${b.id}">
    <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
      <div style="min-width:0;font:12px/1.8 var(--pm-font-body);color:var(--pm-text-3)">
        ${b.order_number ? `<div style="font:11px var(--pm-font-num);color:var(--pm-text-muted)">注文番号 ${escapeHtml(b.order_number)}</div>` : ''}
        <div style="font:700 14px var(--pm-font-body);color:oklch(0.3 0.02 235)">${b.booking_date} ${String(b.start_time).slice(0, 5)}〜${String(b.end_time).slice(0, 5)}　${escapeHtml(b.photographer_name)}
          <span style="${PILL};margin-left:6px;background:oklch(0.94 0.04 210);color:oklch(0.4 0.1 220)">${OPS_STATUS[b.status] || escapeHtml(b.status)}</span></div>
        <div>依頼者：${escapeHtml(b.customer_name || '-')}（${escapeHtml(b.customer_contact || '-')}）${b.customer_gender ? ` ・ ${GENDER_LABEL[b.customer_gender] || ''}` : ''}${b.referral_source ? ` ・ 知ったきっかけ：${escapeHtml(referralSourceLabel(b.referral_source))}` : ''}</div>
        <div>${escapeHtml(b.plan_name || '')}${b.monitor_application_id ? '（モニター価格）' : ''}${optionLabels.length ? ` ＋ ${optionLabels.map(escapeHtml).join('、')}` : ''} ・ 合計 ${yen(b.total_price)} ・ ${escapeHtml(b.area || '')}</div>
        ${emailLogHtml(b)}
        ${reasons.length ? `<div>${reasons.join(' ／ ')}</div>` : ''}
      </div>
      ${actions.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:flex-start">${actions.join('')}</div>` : ''}
    </div>
    <div class="ops-cancel-form" style="display:none;margin-top:12px;padding-top:12px;border-top:1px solid var(--pm-border-faint)">
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;font:12px var(--pm-font-body)">
        <label>理由<br><select class="pm-select cancel-reason" style="width:auto">${Object.entries(OPS_CANCEL_REASONS).map(([k, v]) => `<option value="${k}">${v.replace(/により.*$/, '').replace('ため', '')}</option>`).join('')}</select></label>
        <label>返金額（円）${refundableOf(b) < (b.total_price || 0) && b.status !== 'pending_payment' ? `<span style="color:var(--pm-warn-text)">　返金済み ${yen(alreadyRefundedTotal(b))} を除く</span>` : ''}<br><input class="pm-input cancel-refund" type="number" min="0" max="${refundableOf(b)}" value="${refundableOf(b)}" style="width:120px"></label>
        <label style="flex:1;min-width:160px">メモ（任意・お客様へのメールに入ります）<br><input class="pm-input cancel-note" type="text" maxlength="200"></label>
        <button class="pm-btn-danger-outline btn-ops-cancel-run" data-id="${b.id}">キャンセルを実行</button>
      </div>
    </div>
  </div>`;
}

// ---- 撮影スケジュール（1日の予定をカメラマンごとに） ----
// 予約の一覧（過去45日〜今後）から、選んだ日の撮影をカメラマンごとに時間順で並べる。
// 上の帯は今日から2週間の日付と撮影件数。各行の「詳細・操作」で、下の一覧のその予約へ移動する。
let schedDay = null;
let schedRows = [];
const schedMin = (t) => Number(String(t).slice(0, 2)) * 60 + Number(String(t).slice(3, 5));
const SCHED_FROM = schedMin(SLOT_TIMES[0]);
const SCHED_TO = 22 * 60;
const dayLabel = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${m}月${d}日（${WEEKDAY_JP[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}）`;
};
const shortPlace = (s) => String(s || '').replace(/（[^）]*）\s*$/, '');

function schedItemHtml(b) {
  const optionLabels = (b.options || []).map(bookedOptionLabel).filter(Boolean);
  const meeting = meetingPointForArea(b.area, b.booking_date, b.start_time);
  const pending = b.status === 'pending_payment';
  const unacked = awaitingPhotographerAck(b);
  const flag = pending ? `<span class="pm-sched-flag is-muted">決済待ち</span>`
    : unacked ? `<span class="pm-sched-flag is-warn">カメラマン未確認</span>`
      : b.photographer_ack_at ? `<span class="pm-sched-flag is-ok">カメラマン確認済み</span>` : '';
  return `<li class="pm-sched-item${pending ? ' is-pending' : ''}${unacked ? ' is-warn' : ''}">
    <span class="pm-sched-time">${String(b.start_time).slice(0, 5)}<small>〜${String(b.end_time).slice(0, 5)}</small></span>
    <div class="pm-sched-body">
      <div class="pm-sched-name">${escapeHtml(b.customer_name || '依頼者')} 様 ${flag}</div>
      <div class="pm-sched-meta">${escapeHtml(b.plan_name || '')}${b.monitor_application_id ? '（モニター価格）' : ''}${optionLabels.length ? ` ＋ ${optionLabels.map(escapeHtml).join('、')}` : ''}</div>
      <div class="pm-sched-meta">${escapeHtml(b.area || '')}${meeting ? ` ・ 集合：${escapeHtml(shortPlace(meeting.detail))}` : ''}</div>
      <div class="pm-sched-meta">連絡先：${escapeHtml(b.customer_contact || '-')}${b.order_number ? ` ・ ${escapeHtml(b.order_number)}` : ''}</div>
    </div>
    <div class="pm-sched-actions">
      ${chatButtonHtml(b, 'pm-sched-chat')}
      <a href="#" class="pm-sched-jump" data-id="${b.id}">詳細・操作</a>
    </div>
  </li>`;
}

function renderSchedule() {
  const today = jstDateIso();
  const earliest = addDaysToIso(today, -45);
  if (!schedDay) schedDay = today;
  const active = schedRows.filter((b) => b.status !== 'canceled');
  const countByDay = {};
  // 件数は決済が済んだ撮影だけ（決済待ちは数えない。下のまとめの「撮影 ○件」と同じ）
  active.filter((b) => b.status !== 'pending_payment').forEach((b) => { countByDay[b.booking_date] = (countByDay[b.booking_date] || 0) + 1; });

  // 今日から2週間の帯（件数つき）
  const days = Array.from({ length: 14 }, (_, i) => addDaysToIso(today, i));
  document.getElementById('pm-sched-days').innerHTML = days.map((d) => {
    const [, m, dd] = d.split('-').map(Number);
    const w = WEEKDAY_JP[new Date(`${d}T00:00:00Z`).getUTCDay()];
    const n = countByDay[d] || 0;
    return `<button type="button" role="tab" aria-selected="${d === schedDay}" class="pm-sched-day${d === schedDay ? ' is-on' : ''}${n ? '' : ' is-empty'}${w === '土' ? ' is-sat' : ''}${w === '日' ? ' is-sun' : ''}" data-day="${d}">
      <span class="pm-sched-day-w">${d === today ? '今日' : w}</span><span class="pm-sched-day-d">${m}/${dd}</span><span class="pm-sched-day-n">${n ? `${n}件` : '—'}</span></button>`;
  }).join('');
  const dateInput = document.getElementById('pm-sched-date');
  dateInput.value = schedDay;
  dateInput.min = earliest;

  const el = document.getElementById('pm-schedule');
  if (schedDay < earliest) {
    el.innerHTML = `<div class="pm-empty">${dayLabel(schedDay)}：45日より前の撮影は、ここには表示されません。検索欄（注文番号・お名前など）から探してください。</div>`;
    return;
  }
  const rows = active.filter((b) => b.booking_date === schedDay)
    .sort((a, b) => String(a.start_time).localeCompare(String(b.start_time)));
  const lanes = [];
  rows.forEach((b) => {
    let lane = lanes.find((l) => l.id === b.photographer_id);
    if (!lane) { lane = { id: b.photographer_id, name: b.photographer_name, rows: [] }; lanes.push(lane); }
    lane.rows.push(b);
  });
  const paidRows = rows.filter((b) => b.status !== 'pending_payment');
  const revenue = paidRows.reduce((sum, b) => sum + (b.total_price || 0), 0);
  const unacked = rows.filter(awaitingPhotographerAck).length;
  const pendingPay = rows.length - paidRows.length;
  const head = `<div class="pm-sched-summary">
      <b class="pm-sched-summary-day">${dayLabel(schedDay)}${schedDay === today ? '<span>今日</span>' : ''}</b>
      <span>撮影 <b>${paidRows.length}</b>件</span>
      <span>カメラマン <b>${lanes.length}</b>人</span>
      <span>売上 <b>${yen(revenue)}</b></span>
      ${unacked ? `<span class="is-warn">カメラマン未確認 <b>${unacked}</b>件</span>` : ''}
      ${pendingPay ? `<span class="is-muted">決済待ち ${pendingPay}件</span>` : ''}
    </div>`;
  if (!rows.length) {
    el.innerHTML = `${head}<div class="pm-empty">この日の撮影はありません。</div>`;
    return;
  }
  const span = SCHED_TO - SCHED_FROM;
  const ticks = [];
  for (let h = Math.ceil(SCHED_FROM / 60); h <= SCHED_TO / 60; h += 2) ticks.push(h);
  el.innerHTML = head + lanes.map((lane) => `
    <div class="pm-sched-lane">
      <div class="pm-sched-lane-head"><b>${escapeHtml(lane.name || '')}</b><span>${lane.rows.length}件</span></div>
      <div class="pm-sched-bar" aria-hidden="true">
        ${ticks.map((h) => `<span class="pm-sched-tick" style="left:${(((h * 60) - SCHED_FROM) / span) * 100}%">${h}</span>`).join('')}
        ${lane.rows.map((b) => {
          const s = schedMin(b.start_time);
          const e = schedMin(b.end_time || b.start_time);
          return `<span class="pm-sched-block${b.status === 'pending_payment' ? ' is-pending' : ''}${awaitingPhotographerAck(b) ? ' is-warn' : ''}" style="left:${((s - SCHED_FROM) / span) * 100}%;width:${Math.max(((e - s) / span) * 100, 1.5)}%"></span>`;
        }).join('')}
      </div>
      <ol class="pm-sched-list">${lane.rows.map(schedItemHtml).join('')}</ol>
    </div>`).join('');

  el.querySelectorAll('.pm-sched-chat').forEach((btn) => btn.addEventListener('click', () => {
    const b = schedRows.find((x) => x.id === btn.dataset.id);
    if (b) openOpsChat(b);
  }));
  el.querySelectorAll('.pm-sched-jump').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const card = document.querySelector(`#pm-bookings-upcoming [data-booking-row="${a.dataset.id}"], #pm-bookings-recent [data-booking-row="${a.dataset.id}"]`);
    if (!card) return;
    const details = card.closest('details');
    if (details) details.open = true;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.add('pm-flash');
    setTimeout(() => card.classList.remove('pm-flash'), 2000);
  }));
}

{
  const go = (d) => { schedDay = d; renderSchedule(); };
  document.getElementById('pm-sched-prev').addEventListener('click', () => go(addDaysToIso(schedDay || jstDateIso(), -1)));
  document.getElementById('pm-sched-next').addEventListener('click', () => go(addDaysToIso(schedDay || jstDateIso(), 1)));
  document.getElementById('pm-sched-today').addEventListener('click', () => go(jstDateIso()));
  document.getElementById('pm-sched-date').addEventListener('change', (e) => { if (e.target.value) go(e.target.value); });
  document.getElementById('pm-sched-days').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-day]');
    if (btn) go(btn.dataset.day);
  });
}

// 注文番号・お名前・連絡先での検索（期間の制限なし）。結果は検索欄の下に出し、
// ほかの一覧と同じ操作ができる。
let bookingSearch = '';
document.getElementById('booking-search-form').addEventListener('submit', (e) => {
  e.preventDefault();
  bookingSearch = document.getElementById('booking-search-input').value.trim();
  loadBookings().catch(console.error);
});

async function loadBookings() {
  const today = jstDateIso();
  const [list, needing, found] = await Promise.all([
    getBookingsForOps(addDaysToIso(today, -45)), getBookingsNeedingAttention(),
    bookingSearch ? searchBookingsForOps(bookingSearch) : Promise.resolve(null),
  ]);
  const visible = list.filter((b) => !(b.status === 'pending_payment' && Date.now() - new Date(b.created_at).getTime() > 60 * 60 * 1000));
  // 要対応 also lists delivered shoots still waiting for their 異性スタッフ pick.
  const attention = [...needing, ...visible.filter((b) => needsStaffPick(b) && !needing.some((n) => n.id === b.id))];
  const upcoming = visible.filter((b) => b.booking_date >= today && b.status !== 'canceled')
    .sort((x, y) => `${x.booking_date} ${x.start_time}`.localeCompare(`${y.booking_date} ${y.start_time}`));
  const recent = visible.filter((b) => b.booking_date < today || b.status === 'canceled').reverse();
  const all = [...attention, ...visible, ...(found || [])];
  const byId = Object.fromEntries(all.map((b) => [b.id, b]));
  // チャットの件数（読めなくても一覧は出す）。
  [chatStats, emailLogs] = await Promise.all([
    getMessageCounts(Object.keys(byId)).catch((err) => { console.warn('chat counts unavailable', err); return {}; }),
    // メールの送信記録（supabase/schema.sql の email_log をまだ実行していなければ空のまま）。
    getEmailLogs(Object.keys(byId)).catch((err) => { console.warn('email log unavailable', err); return {}; }),
  ]);
  // 検索結果も、チャット件数・メールの記録を読んだ後に出す。
  const searchEl = document.getElementById('pm-bookings-search');
  searchEl.innerHTML = found === null ? ''
    : found.length ? `<div style="font:12px var(--pm-font-body);color:var(--pm-text-3)">「${escapeHtml(bookingSearch)}」の検索結果：${found.length}件${found.length >= 30 ? '（新しい順に30件まで）' : ''}</div>${found.map(opsBookingCardHtml).join('')}`
      : `<div class="pm-empty">「${escapeHtml(bookingSearch)}」に当てはまる予約はありません。</div>`;
  const fill = (id, rows, empty) => {
    document.getElementById(id).innerHTML = rows.length ? rows.map(opsBookingCardHtml).join('') : `<div class="pm-empty">${empty}</div>`;
  };
  fill('pm-bookings-attention', attention, '対応が必要な予約はありません。');
  // 今後の予約は日付ごとに見出しを付けて並べる。
  document.getElementById('pm-bookings-upcoming').innerHTML = upcoming.length
    ? upcoming.map((b, i) => {
      const first = i === 0 || upcoming[i - 1].booking_date !== b.booking_date;
      const n = upcoming.filter((x) => x.booking_date === b.booking_date).length;
      return `${first ? `<div class="pm-ops-day-head">${dayLabel(b.booking_date)}${b.booking_date === today ? '<span>今日</span>' : ''}<small>${n}件</small></div>` : ''}${opsBookingCardHtml(b)}`;
    }).join('')
    : '<div class="pm-empty">今後の予約はありません。</div>';
  schedRows = visible;
  renderSchedule();
  fill('pm-bookings-recent', recent, '過去45日の撮影・キャンセルはありません。');

  const refresh = () => { loadBookings().catch(console.error); loadPayouts().catch(console.error); };
  const each = (cls, fn) => document.querySelectorAll(['pm-bookings-search', 'pm-bookings-attention', 'pm-bookings-upcoming', 'pm-bookings-recent'].map((id) => `#${id} .${cls}`).join(', '))
    .forEach((btn) => btn.addEventListener('click', () => fn(byId[btn.dataset.id], btn)));

  each('btn-ops-resched', (b) => reschedModal.open(b, refresh, { asOps: true }));
  each('btn-ops-chat', (b) => openOpsChat(b));
  each('btn-ops-noshow', (b, btn) => handleNoShow(b, btn, refresh));
  each('btn-ops-cancel', (b, btn) => {
    const form = btn.closest('[data-booking-row]').querySelector('.ops-cancel-form');
    form.style.display = form.style.display === 'none' ? '' : 'none';
  });
  each('btn-ops-cancel-run', async (b, btn) => {
    const row = btn.closest('[data-booking-row]');
    const reason = row.querySelector('.cancel-reason').value;
    const refund = Number(row.querySelector('.cancel-refund').value);
    const note = row.querySelector('.cancel-note').value.trim();
    if (!confirm(`${b.booking_date} ${String(b.start_time).slice(0, 5)}〜 ${b.customer_name || ''} 様の予約をキャンセルします。\n\n理由：${OPS_CANCEL_REASONS[reason]}\nお客様への返金：${yen(refund)}（支払い ${yen(b.status === 'pending_payment' ? 0 : b.total_price)}${alreadyRefundedTotal(b) && b.status !== 'pending_payment' ? `・返金済み ${yen(alreadyRefundedTotal(b))}` : ''}）\nカメラマンへの報酬：なし\n\nお客様・カメラマンにメールで通知されます。取り消しはできません。よろしいですか？`)) return;
    btn.disabled = true;
    try {
      const result = await opsCancelBooking(b.id, refund, reason, note);
      if (result.refund_status === 'failed') alert('キャンセルしましたが、自動返金に失敗しました。Stripe の管理画面から手動で返金し、「手動で返金済みにする」を押してください。');
      refresh();
    } catch (err) {
      alert(err.message || 'キャンセルに失敗しました。');
      btn.disabled = false;
    }
  });
  each('btn-ops-refunded', async (b, btn) => {
    const note = prompt('Stripe の管理画面で返金したことを記録します。お客様のマイページの表示が「返金済み」になります。\nメモ（任意）を入力してOKを押してください。', '');
    if (note === null) return;
    btn.disabled = true;
    try { await markRefunded(b.id, note); refresh(); } catch (err) { alert(err.message || '更新に失敗しました。'); btn.disabled = false; }
  });
  each('btn-ops-pick', (b) => staffPickForm.open(b, refresh));
  each('btn-ops-unhold', async (b, btn) => {
    if (!confirm(`この予約のカメラマンへの送金の保留を解除します（理由：${b.payout_hold_reason || '-'}）。確認は済みましたか？`)) return;
    btn.disabled = true;
    try { await setPayoutHold(b.id, false); refresh(); } catch (err) { alert(err.message || '更新に失敗しました。'); btn.disabled = false; }
  });
  each('btn-ops-hold', async (b, btn) => {
    const reason = prompt('この予約のカメラマンへの送金を保留にします。理由を入力してください。', '');
    if (reason === null) return;
    btn.disabled = true;
    try { await setPayoutHold(b.id, true, reason || '運営が保留'); refresh(); } catch (err) { alert(err.message || '更新に失敗しました。'); btn.disabled = false; }
  });
}

async function load() {
  const profile = await requireRole('ops', 'ops-login.html');
  if (!profile) return;

  document.getElementById('pm-loading').style.display = 'none';
  document.getElementById('pm-ops').style.display = 'block';

  loadSystemStatus();
  // Each section loads on its own, so one failing (e.g. a column missing
  // before schema.sql was re-run) doesn't leave the rest of the page empty.
  const section = async (name, fn) => {
    try { await fn(); } catch (err) { console.error(`${name} failed`, err); }
  };
  // スタッフ名を予約カード（「〇〇が送信済み」）に出すので、予約より先に読む。
  await section('異性セレクトのスタッフ', loadStaff);
  await section('予約の管理', loadBookings);
  await section('服装コーディネート', () => mountOpsCoordinate(document.getElementById('pm-coord-section')));
  await section('掲載管理', loadListings);
  await section('口コミ', loadReviews);
  await section('アンケート', loadSurveys);
  await section('モニター', loadMonitorApplications);
  await section('送金', loadPayouts);

  const claims = await getGuaranteeClaimsForReview();
  const pending = claims.filter((c) => c.status === 'claimed');
  const others = claims.filter((c) => c.status !== 'claimed');

  const pendingEl = document.getElementById('pm-pending');
  pendingEl.innerHTML = pending.length
    ? pending.map((c) => claimCardHtml(c, { pending: true })).join('')
    : '<div class="pm-empty">現在、審査待ちの申請はありません。</div>';

  const othersEl = document.getElementById('pm-others');
  othersEl.innerHTML = others.length
    ? others.map((c) => claimCardHtml(c, { pending: false })).join('')
    : '<div class="pm-empty">対象データがありません。</div>';

  pendingEl.querySelectorAll('.btn-approve').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const note = prompt('承認すると、お客様に「マイページから再撮影の日程を選んでください」とメールが届き、カメラマンにも知らせます。\n承認コメント（お客様へのメールとマイページに表示されます。任意）', '');
      if (note === null) return;
      btn.disabled = true;
      try {
        await reviewGuaranteeClaim(btn.dataset.claimId, 'approved', note);
        load();
      } catch (err) {
        alert(err.message || '更新に失敗しました。');
        console.error(err);
        btn.disabled = false;
      }
    });
  });
  pendingEl.querySelectorAll('.btn-reject').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const note = prompt('却下理由（依頼者に表示されます）');
      if (note === null) return;
      btn.disabled = true;
      try {
        await reviewGuaranteeClaim(btn.dataset.claimId, 'rejected', note);
        load();
      } catch (err) {
        alert(err.message || '更新に失敗しました。');
        console.error(err);
        btn.disabled = false;
      }
    });
  });
}

document.getElementById('logout-btn').addEventListener('click', async () => {
  await signOut();
  location.href = 'index.html';
});

document.getElementById('photographer-create-btn').addEventListener('click', async () => {
  const btn = document.getElementById('photographer-create-btn');
  const errorEl = document.getElementById('photographer-create-error');
  const resultEl = document.getElementById('photographer-create-result');
  const credsEl = document.getElementById('photographer-create-creds');
  const nameEl = document.getElementById('f-photographer-name');
  const emailEl = document.getElementById('f-photographer-email');
  const name = nameEl.value.trim();
  const email = emailEl.value.trim();
  errorEl.style.display = 'none';
  resultEl.style.display = 'none';
  if (!name || !email) {
    errorEl.textContent = '名前とメールアドレスを入力してください。';
    errorEl.style.display = 'block';
    return;
  }
  btn.disabled = true;
  try {
    const data = await createPhotographerAccount(name, email);
    const notice = data.emailed
      ? `<strong>案内メールを ${escapeHtml(data.email)} に送りました。</strong>本人がメールのリンクからパスワードを設定します。メールが届かない場合は、下の仮パスワードを本人に伝えてください。`
      : `<strong style="color:oklch(0.5 0.17 25)">案内メールを送れませんでした。</strong>下のメールアドレスと仮パスワード、ログインページ（pro-login.html）を本人に伝えてください。`;
    credsEl.innerHTML = `${notice}<br><br>メール：${escapeHtml(data.email)}<br>仮パスワード：${escapeHtml(data.password)}`;
    resultEl.style.display = 'block';
    loadListings().catch((err) => console.error(err));
    nameEl.value = '';
    emailEl.value = '';
  } catch (err) {
    errorEl.textContent = err.message || 'アカウント作成に失敗しました。';
    errorEl.style.display = 'block';
  } finally {
    btn.disabled = false;
  }
});

// ---- 異性セレクトのスタッフ（セレクト専用アカウント） ----
let staffNames = {}; // profile_id -> 名前（予約カードの「送信済み」に出す）

async function loadStaff() {
  document.getElementById('pm-staff-reward').textContent = `¥${STAFF_PICK_REWARD.toLocaleString()}`;
  const listEl = document.getElementById('pm-staff-list');
  const [staff, photographers] = await Promise.all([getStaffPickers(), getPhotographersForReview().catch(() => [])]);
  const payeeOptions = (selected) => `<option value="">報酬なし</option>${photographers.map((p) => `<option value="${escapeHtml(p.id)}"${p.id === selected ? ' selected' : ''}>${escapeHtml(p.name)}（ID ${escapeHtml(shortPhotographerId(p.id))}）</option>`).join('')}`;
  document.getElementById('f-staff-payee').innerHTML = payeeOptions('');
  if (!staff) {
    listEl.innerHTML = '<div class="pm-error-text">スタッフのデータを読めませんでした。supabase/schema.sql の「異性スタッフ写真セレクトの担当スタッフ」の部分を SQL Editor で実行してください。</div>';
    return;
  }
  staffNames = Object.fromEntries(staff.map((x) => [x.profile_id, x.name]));
  listEl.innerHTML = staff.length ? staff.map((x) => `
    <div style="display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap;border:1px solid var(--pm-border);border-radius:12px;padding:10px 14px;${x.active ? '' : 'opacity:0.6'}">
      <div style="min-width:140px"><b style="font:700 14px var(--pm-font-body)">${escapeHtml(x.name)}</b>
        <div style="font:11px var(--pm-font-body);color:var(--pm-text-3)">${escapeHtml(STAFF_GENDER_LABELS[x.gender] || '')}スタッフ・${x.gender === 'female' ? '男性' : '女性'}のお客様を担当${x.active ? '' : '・<b style="color:var(--pm-warn-text)">停止中</b>'}</div></div>
      <label style="display:flex;align-items:center;gap:6px;font:12px var(--pm-font-body);color:var(--pm-text-3)">報酬の受取先
        <select class="pm-input staff-payee" data-id="${x.profile_id}" style="padding:6px 8px;font-size:12px;width:auto">${payeeOptions(x.payee_photographer_id)}</select></label>
      <button class="pm-btn-outline staff-active" data-id="${x.profile_id}" data-active="${x.active ? '1' : ''}" style="font-size:12px;padding:6px 12px">${x.active ? '停止する' : '再開する'}</button>
    </div>`).join('') : '<div class="pm-empty" style="margin:0">まだスタッフはいません。下のフォームから作ってください。</div>';
  listEl.querySelectorAll('.staff-payee').forEach((sel) => sel.addEventListener('change', async () => {
    sel.disabled = true;
    try { await updateStaffPicker(sel.dataset.id, { payee_photographer_id: sel.value || null }); } catch (err) { alert(err.message); } finally { sel.disabled = false; loadStaff(); }
  }));
  listEl.querySelectorAll('.staff-active').forEach((btn) => btn.addEventListener('click', async () => {
    const active = !btn.dataset.active;
    if (!active && !confirm('このスタッフを停止します。停止中は、ログインしても予約が見えず、おすすめも送れません。よろしいですか？')) return;
    btn.disabled = true;
    try { await updateStaffPicker(btn.dataset.id, { active }); } catch (err) { alert(err.message); } finally { loadStaff(); }
  }));
}

document.getElementById('staff-create-btn').addEventListener('click', async () => {
  const btn = document.getElementById('staff-create-btn');
  const errorEl = document.getElementById('staff-create-error');
  const resultEl = document.getElementById('staff-create-result');
  const name = document.getElementById('f-staff-name').value.trim();
  const email = document.getElementById('f-staff-email').value.trim();
  const gender = document.getElementById('f-staff-gender').value;
  const payeePhotographerId = document.getElementById('f-staff-payee').value;
  errorEl.style.display = 'none';
  resultEl.style.display = 'none';
  if (!name || !email || !gender) {
    errorEl.textContent = '名前・メールアドレス・性別を入力してください。';
    errorEl.style.display = 'block';
    return;
  }
  if (!payeePhotographerId && !confirm('報酬の受取先が「報酬なし」です。このスタッフがおすすめを送っても報酬は付きません。よろしいですか？')) return;
  btn.disabled = true;
  try {
    const data = await createStaffAccount({ name, email, gender, payeePhotographerId });
    document.getElementById('staff-create-creds').innerHTML = `メール：${escapeHtml(data.email)}<br>仮パスワード：${escapeHtml(data.password)}<br>ログイン：${escapeHtml(new URL('pro-login.html', location.href).href)}`;
    resultEl.style.display = 'block';
    ['f-staff-name', 'f-staff-email'].forEach((id) => { document.getElementById(id).value = ''; });
    document.getElementById('f-staff-gender').value = '';
    loadStaff().catch((err) => console.error(err));
  } catch (err) {
    errorEl.textContent = err.message || 'アカウント作成に失敗しました。';
    errorEl.style.display = 'block';
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('photographer-reset-btn').addEventListener('click', async () => {
  const btn = document.getElementById('photographer-reset-btn');
  const errorEl = document.getElementById('photographer-reset-error');
  const resultEl = document.getElementById('photographer-reset-result');
  const credsEl = document.getElementById('photographer-reset-creds');
  const emailEl = document.getElementById('f-reset-email');
  const email = emailEl.value.trim();
  errorEl.style.display = 'none';
  resultEl.style.display = 'none';
  if (!email) {
    errorEl.textContent = 'メールアドレスを入力してください。';
    errorEl.style.display = 'block';
    return;
  }
  btn.disabled = true;
  try {
    const data = await resetPhotographerPassword(email);
    credsEl.innerHTML = `メール：${escapeHtml(data.email)}<br>新しい仮パスワード：${escapeHtml(data.password)}`;
    resultEl.style.display = 'block';
    emailEl.value = '';
  } catch (err) {
    errorEl.textContent = err.message || 'パスワードの再発行に失敗しました。';
    errorEl.style.display = 'block';
  } finally {
    btn.disabled = false;
  }
});

load().catch((err) => {
  document.getElementById('pm-loading').textContent = 'データの取得に失敗しました。';
  console.error(err);
});
