// 異性セレクトのスタッフ（profiles.role = 'staff'）の画面。staff.html
// 自分と異性のお客様の、納品済みでまだおすすめを送っていない予約と、自分が送った予約を出し、
// 運営画面と同じフォーム（js/staffPickForm.js）でおすすめの3枚を送る。
// 予約は /api/staff/bookings から受け取る（スタッフは bookings を直接読めない。お客様の連絡先は来ない）。
// 初めて送るたびの報酬（STAFF_PICK_REWARD）は、運営が決めた受取先のカメラマンの報酬と一緒に振り込む。
import { mountLayout } from '../layout.js';
import { requireRole, signOut } from '../auth.js';
import { getStaffPickWork, sendStaffPick } from '../repo.js';
import { mountStaffPickForm } from '../staffPickForm.js';
import { STAFF_PICK_REWARD, STAFF_GENDER_LABELS, isValidDeliveryUrl, jstDateIso, staffRewardBasisDate } from '../data.js';
import { escapeHtml } from '../util.js';

mountLayout();

const yen = (n) => `¥${Math.round(n || 0).toLocaleString()}`;
const md = (iso) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : '');
const genderLabel = (g) => ({ male: '男性', female: '女性' }[g] || '性別未登録');

let form = null;
let bookings = [];

function fail(text) {
  document.getElementById('pm-loading').style.display = 'none';
  const el = document.getElementById('st-error');
  el.textContent = text;
  el.style.display = 'block';
}

function cardHtml(b, { done }) {
  const folder = isValidDeliveryUrl(b.delivery_url) ? b.delivery_url : '';
  const delivered = b.delivered_at ? jstDateIso(new Date(b.delivered_at)) : '';
  return `<div class="pm-card" style="padding:14px 18px;display:flex;gap:10px 16px;align-items:center;flex-wrap:wrap">
    <div style="flex:1 1 260px;min-width:0">
      <div style="font:700 14px var(--pm-font-body)">${escapeHtml(b.customer_name || 'お客様')} 様<span style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-left:6px">（${genderLabel(b.customer_gender)}）</span></div>
      <div style="font:12px/1.7 var(--pm-font-body);color:var(--pm-text-3)">${b.order_number ? `${escapeHtml(b.order_number)}・` : ''}撮影 ${md(b.booking_date)}・納品 ${md(delivered)}・${escapeHtml(b.plan_name || '')}${done ? `<br><b style="color:oklch(0.4 0.12 160)">送信済み（${md(jstDateIso(new Date(b.staff_pick_at)))}）</b>` : ''}</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      ${folder ? `<a class="pm-btn-outline" href="${escapeHtml(folder)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-block;font-size:12px">写真フォルダを開く ↗</a>` : '<span style="font:12px var(--pm-font-body);color:var(--pm-warn-text)">写真フォルダのリンクがありません（運営に連絡してください）</span>'}
      <button class="pm-btn pm-btn-primary st-pick" data-id="${escapeHtml(b.id)}" style="font-size:12px;padding:8px 16px">${done ? '送り直す' : 'おすすめを選ぶ'}</button>
    </div>
  </div>`;
}

function rewardHtml(staff, rewards) {
  if (!staff.has_payee) {
    return '<div class="pm-card" style="padding:12px 16px;font:12px/1.8 var(--pm-font-body);color:var(--pm-text-3)">報酬の受取先が設定されていません（報酬が必要な場合は運営に連絡してください）。</div>';
  }
  const thisMonth = jstDateIso().slice(0, 7);
  const byMonth = {};
  rewards.forEach((r) => {
    const m = staffRewardBasisDate(r).slice(0, 7);
    const g = (byMonth[m] = byMonth[m] || { count: 0, total: 0, released: 0 });
    g.count += 1; g.total += r.amount;
    if (r.payout_status === 'released') g.released += r.amount;
  });
  const months = Object.keys(byMonth).sort().reverse().slice(0, 6);
  const cur = byMonth[thisMonth] || { count: 0, total: 0 };
  return `<div class="pm-card" style="padding:14px 18px">
    <div style="font:13px/1.8 var(--pm-font-body)">今月送った件数：<b>${cur.count}件</b>　報酬 <b>${yen(cur.total)}</b><span style="color:var(--pm-text-3)">（1件 ${yen(STAFF_PICK_REWARD)}。初めて送ったときだけ付き、送り直しでは増えません。送った月の翌月25日（土日・祝日の場合は前の営業日）に、カメラマンの報酬と一緒に振り込みます）</span></div>
    ${months.length ? `<div style="margin-top:8px;font:12px/1.8 var(--pm-font-body);color:var(--pm-text-3)">${months.map((m) => `${m.replace('-', '年')}月：${byMonth[m].count}件 ${yen(byMonth[m].total)}${byMonth[m].released === byMonth[m].total ? '（振込済み）' : byMonth[m].released ? `（うち振込済み ${yen(byMonth[m].released)}）` : ''}`).join('　／　')}</div>` : ''}
  </div>`;
}

async function load() {
  let data;
  try {
    data = await getStaffPickWork();
  } catch (err) {
    console.error(err);
    fail(err.message || '読み込みに失敗しました。');
    return;
  }
  bookings = data.bookings || [];
  const { staff } = data;
  document.getElementById('st-name').textContent = `${staff.name} さん（${STAFF_GENDER_LABELS[staff.gender] || ''}スタッフ）`;
  document.getElementById('st-target').textContent = `${STAFF_GENDER_LABELS[staff.gender] || ''}`;
  document.getElementById('st-reward').innerHTML = rewardHtml(staff, data.rewards || []);
  const todo = bookings.filter((b) => !b.staff_pick_at);
  const done = bookings.filter((b) => b.staff_pick_at).sort((a, b) => (a.staff_pick_at < b.staff_pick_at ? 1 : -1));
  document.getElementById('st-todo').innerHTML = todo.length ? todo.map((b) => cardHtml(b, { done: false })).join('') : '<div class="pm-empty" style="margin:0">いま選ぶ予約はありません。納品されるとメールでお知らせします。</div>';
  document.getElementById('st-done').innerHTML = done.length ? done.map((b) => cardHtml(b, { done: true })).join('') : '<div class="pm-empty" style="margin:0">まだありません。</div>';
  document.querySelectorAll('.st-pick').forEach((btn) => btn.addEventListener('click', () => {
    const b = bookings.find((x) => x.id === btn.dataset.id);
    if (b) form.open(b, load);
  }));
  document.getElementById('pm-loading').style.display = 'none';
  document.getElementById('st-wrap').style.display = 'block';
}

(async () => {
  const profile = await requireRole('staff', 'pro-login.html');
  if (!profile) return;
  form = mountStaffPickForm(document.getElementById('st-pick-mount'), { send: sendStaffPick });
  document.getElementById('logout-btn').addEventListener('click', async () => {
    await signOut();
    location.href = 'pro-login.html';
  });
  await load();
})();
