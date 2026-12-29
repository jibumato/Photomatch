// コーディネーター（profiles.role = 'coordinator'）の画面。coordinator.html
// 運営が割り当てた「服装コーディネート」の予約を出し、チャット（js/coordChat.js）で依頼者とやり取りする。
// 提案を終えたら「提案を完了にする」→ 報酬（COORDINATE_REWARD）が付く（完了月末締め・翌月25日に本人の口座へ）。
// 予約・報酬・振込先は /api/coordinate/work から（コーディネーターはデータベースを直接読めない。お客様の連絡先は来ない）。
import { mountLayout } from '../layout.js';
import { requireRole, signOut } from '../auth.js';
import { coordWork } from '../repo.js';
import { mountCoordChat } from '../coordChat.js';
import { COORDINATE_REWARD, jstDateIso, coordinateRewardBasisDate, WEEKDAY_JP } from '../data.js';
import { escapeHtml } from '../util.js';

mountLayout();

const yen = (n) => `¥${Math.round(n || 0).toLocaleString()}`;
const md = (iso) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : '');
const dayOf = (iso) => WEEKDAY_JP[new Date(`${iso}T00:00:00+09:00`).getDay()];
const genderLabel = (g) => ({ male: '男性', female: '女性' }[g] || '');

let chat = null;

function fail(text) {
  document.getElementById('pm-loading').style.display = 'none';
  const el = document.getElementById('co-error');
  el.textContent = text;
  el.style.display = 'block';
}

function cardHtml(b, today) {
  const ended = b.status === 'canceled' || b.booking_date < today;
  const lm = b.last_message;
  const waiting = !ended && !b.chat_stopped && lm && lm.sender_role === 'client';
  const badge = b.status === 'canceled' ? '<b style="color:var(--pm-text-3)">キャンセル</b>'
    : b.chat_stopped ? '<b style="color:var(--pm-warn-text)">運営がチャットを終了しました（返信は不要です）</b>'
    : b.coordinate_done_at ? `<b style="color:oklch(0.4 0.12 160)">完了（${md(jstDateIso(new Date(b.coordinate_done_at)))}）</b>`
    : waiting ? '<b style="color:oklch(0.55 0.15 40)">● 依頼者からの返信あり</b>'
    : lm ? '<span>やり取り中</span>' : '<span>まだメッセージはありません</span>';
  return `<div class="pm-card" style="padding:14px 18px;display:flex;gap:10px 16px;align-items:center;flex-wrap:wrap;${ended ? 'background:var(--pm-bg)' : ''}">
    <div style="flex:1 1 260px;min-width:0">
      <div style="font:700 14px var(--pm-font-body)">${escapeHtml(b.customer_name || 'お客様')} 様${genderLabel(b.customer_gender) ? `<span style="font:12px var(--pm-font-body);color:var(--pm-text-3);margin-left:6px">（${genderLabel(b.customer_gender)}）</span>` : ''}</div>
      <div style="font:12px/1.7 var(--pm-font-body);color:var(--pm-text-3)">撮影 ${md(b.booking_date)}（${dayOf(b.booking_date)}）${String(b.start_time).slice(0, 5)}〜・${escapeHtml(b.plan_name || '')}${b.order_number ? `・${escapeHtml(b.order_number)}` : ''}<br>${badge}</div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="pm-btn pm-btn-primary co-chat" data-id="${escapeHtml(b.id)}" style="font-size:12px;padding:8px 16px">チャットを開く</button>
      ${!ended && !b.chat_stopped && !b.coordinate_done_at ? `<button class="pm-btn-outline co-done" data-id="${escapeHtml(b.id)}" style="font-size:12px;padding:8px 14px">提案を完了にする</button>` : ''}
    </div>
  </div>`;
}

function rewardHtml(rewards) {
  const thisMonth = jstDateIso().slice(0, 7);
  const byMonth = {};
  rewards.forEach((r) => {
    const m = coordinateRewardBasisDate(r).slice(0, 7);
    const g = (byMonth[m] = byMonth[m] || { count: 0, total: 0, released: 0 });
    g.count += 1; g.total += r.amount;
    if (r.payout_status === 'released') g.released += r.amount;
  });
  const months = Object.keys(byMonth).sort().reverse().slice(0, 6);
  const cur = byMonth[thisMonth] || { count: 0, total: 0 };
  return `<div class="pm-card" style="padding:14px 18px">
    <div style="font:13px/1.8 var(--pm-font-body)">今月完了した件数：<b>${cur.count}件</b>　報酬 <b>${yen(cur.total)}</b><span style="color:var(--pm-text-3)">（1件 ${yen(COORDINATE_REWARD)}・税込。完了した月の月末締め・翌月25日に、下の口座へ振り込みます）</span></div>
    ${months.length ? `<div style="margin-top:8px;font:12px/1.8 var(--pm-font-body);color:var(--pm-text-3)">${months.map((m) => `${m.replace('-', '年')}月：${byMonth[m].count}件 ${yen(byMonth[m].total)}${byMonth[m].released === byMonth[m].total ? '（振込済み）' : byMonth[m].released ? `（うち振込済み ${yen(byMonth[m].released)}）` : ''}`).join('　／　')}</div>` : ''}
  </div>`;
}

function bankHtml(bank) {
  const a = bank || {};
  const v = (k) => (a[k] ? escapeHtml(a[k]) : '');
  return `<div style="font:700 15px var(--pm-font-body);margin-bottom:6px">報酬の振込先${bank ? '<span style="margin-left:8px;padding:2px 10px;border-radius:100px;font:700 11px var(--pm-font-body);background:oklch(0.94 0.07 150);color:oklch(0.4 0.12 155)">登録済み</span>' : '<span style="margin-left:8px;padding:2px 10px;border-radius:100px;font:700 11px var(--pm-font-body);background:oklch(0.95 0.05 60);color:oklch(0.5 0.13 50)">未登録</span>'}</div>
    <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 14px">報酬は、完了した月の月末締め・翌月25日に、運営からこの口座へ振り込みます。</p>
    <p style="font:11px/1.7 var(--pm-font-body);color:var(--pm-text-muted);margin:-8px 0 14px">※25日が土日・祝日の場合は、前の営業日にお振込みします。振込先がPayPay銀行以外の場合は、振込手数料（金融機関所定の額）を差し引いてお振込みします。</p>
    <div style="display:flex;flex-direction:column;gap:14px;max-width:400px">
      <div class="pm-field"><label for="co-bank-name">金融機関名</label><input class="pm-input" type="text" id="co-bank-name" placeholder="例）〇〇銀行" value="${v('bank_name')}"></div>
      <div class="pm-field"><label for="co-branch-name">支店名</label><input class="pm-input" type="text" id="co-branch-name" placeholder="例）〇〇支店" value="${v('branch_name')}"></div>
      <div class="pm-field"><label for="co-account-type">口座種別</label><select class="pm-select" id="co-account-type"><option value="ordinary" ${a.account_type !== 'checking' ? 'selected' : ''}>普通</option><option value="checking" ${a.account_type === 'checking' ? 'selected' : ''}>当座</option></select></div>
      <div class="pm-field"><label for="co-account-number">口座番号</label><input class="pm-input" type="text" inputmode="numeric" id="co-account-number" placeholder="1234567" value="${v('account_number')}"></div>
      <div class="pm-field"><label for="co-account-holder">口座名義（カタカナ）</label><input class="pm-input" type="text" id="co-account-holder" placeholder="例）ヤマダ ハナコ" value="${v('account_holder_name')}"></div>
      <div class="pm-error-text" id="co-bank-error" style="display:none"></div>
      <button class="pm-btn pm-btn-primary" id="co-bank-save" style="align-self:flex-start">${bank ? '更新する' : '登録する'}</button>
      <div id="co-bank-saved" style="display:none;font:12px var(--pm-font-body);color:oklch(0.5 0.14 160)">保存しました。</div>
    </div>`;
}

function wireBank() {
  document.getElementById('co-bank-save').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const err = document.getElementById('co-bank-error');
    const saved = document.getElementById('co-bank-saved');
    err.style.display = 'none';
    saved.style.display = 'none';
    btn.disabled = true;
    try {
      await coordWork('bank_save', {
        bank_name: document.getElementById('co-bank-name').value,
        branch_name: document.getElementById('co-branch-name').value,
        account_type: document.getElementById('co-account-type').value,
        account_number: document.getElementById('co-account-number').value,
        account_holder_name: document.getElementById('co-account-holder').value,
      });
      saved.style.display = 'block';
      btn.textContent = '更新する';
    } catch (ex) {
      err.textContent = ex.message;
      err.style.display = 'block';
    }
    btn.disabled = false;
  });
}

async function load() {
  let data;
  try {
    data = await coordWork('list');
  } catch (err) {
    console.error(err);
    fail(err.message || '読み込みに失敗しました。');
    return;
  }
  const today = jstDateIso();
  const bookings = data.bookings || [];
  document.getElementById('co-name').textContent = `${data.coordinator.name} さん`;
  document.getElementById('co-reward').innerHTML = rewardHtml(data.rewards || []);
  const active = bookings.filter((b) => b.status !== 'canceled' && b.booking_date >= today && !b.coordinate_done_at && !b.chat_stopped);
  const ended = bookings.filter((b) => !active.includes(b)).sort((a, b) => (a.booking_date < b.booking_date ? 1 : -1));
  document.getElementById('co-todo').innerHTML = active.length ? active.map((b) => cardHtml(b, today)).join('') : '<div class="pm-empty" style="margin:0">いま担当の予約はありません。運営が担当を割り当てると、メールでお知らせします。</div>';
  document.getElementById('co-done').innerHTML = ended.length ? ended.map((b) => cardHtml(b, today)).join('') : '<div class="pm-empty" style="margin:0">まだありません。</div>';
  const bankEl = document.getElementById('co-bank');
  if (!bankEl.dataset.ready) {
    bankEl.innerHTML = bankHtml(data.coordinator.bank);
    bankEl.dataset.ready = '1';
    wireBank();
  }
  document.querySelectorAll('.co-chat').forEach((btn) => btn.addEventListener('click', () => chat.open(btn.dataset.id, 'coordinator')));
  document.querySelectorAll('.co-done').forEach((btn) => btn.addEventListener('click', async () => {
    const b = bookings.find((x) => x.id === btn.dataset.id);
    if (!confirm(`${b.customer_name || 'お客様'} 様のご提案を「完了」にします。依頼者の方に完了のお知らせが届き、報酬（${yen(COORDINATE_REWARD)}）が付きます。\n\nコーデ2案（と修正）をチャットで送り終えていますか？`)) return;
    btn.disabled = true;
    try {
      await coordWork('complete', { booking_id: b.id });
      await load();
    } catch (err) {
      alert(err.message);
      btn.disabled = false;
    }
  }));
  document.getElementById('pm-loading').style.display = 'none';
  document.getElementById('co-wrap').style.display = 'block';
}

(async () => {
  const profile = await requireRole('coordinator', 'pro-login.html');
  if (!profile) return;
  chat = mountCoordChat(document.getElementById('co-chat-mount'), { onClose: () => load() });
  document.getElementById('logout-btn').addEventListener('click', async () => {
    await signOut();
    location.href = 'pro-login.html';
  });
  await load();
})();
