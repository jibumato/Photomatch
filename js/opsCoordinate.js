// 運営画面の「服装コーディネート」（ops.html の #pm-coord-section）。/api/coordinate/ops を使う。
//   ・申し込みのあった予約に、担当のコーディネーターを割り当てる（変える）。チャットを読む
//   ・困ったやり取りがあったとき、チャットを終了する（再開もできる）。終了のとき、コーディネーターに報酬を付けるか選ぶ
//   ・報酬：締めた月（完了月の翌月から）の分を、振込先と一緒に出し、振り込んだら「振込済みにする」
//   ・コーディネーターのアカウントを作る・停止する
import { coordOps } from './repo.js';
import { mountCoordChat } from './coordChat.js';
import { COORDINATE_REWARD, coordinateChatOpen, jstDateIso, coordinateRewardBasisDate, WEEKDAY_JP } from './data.js';
import { escapeHtml } from './util.js';

const yen = (n) => `¥${Math.round(n || 0).toLocaleString()}`;
const md = (iso) => (iso ? `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}` : '');
const dayOf = (iso) => WEEKDAY_JP[new Date(`${iso}T00:00:00+09:00`).getDay()];
const ASSIGNABLE = ['paid', 'confirmed', 'requested'];
const box = 'padding:12px 16px;display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap';
const small = 'font:12px/1.7 var(--pm-font-body);color:var(--pm-text-3)';

export async function mountOpsCoordinate(el) {
  const chatMount = document.createElement('div');
  document.body.appendChild(chatMount);
  const chat = mountCoordChat(chatMount);
  el.innerHTML = `
    <div style="margin-bottom:20px">
      <span style="background:var(--pm-pro-navy);color:#fff;font:700 11px var(--pm-font-body);padding:4px 12px;border-radius:100px;display:inline-block;margin-bottom:10px">運営管理</span>
      <h1 style="font:700 22px var(--pm-font-body);margin:0 0 6px">服装コーディネート</h1>
      <p style="font:13px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0;max-width:640px">申し込みがあると運営にメールが届きます。<b>担当のコーディネーターを割り当てる</b>と、コーディネーターと依頼者にお知らせが届き、専用のチャットでやり取りが始まります。コーディネーターが「提案を完了にする」を押すと報酬（1件 ${yen(COORDINATE_REWARD)}・税込）が付き、完了月の月末締め・翌月25日に、コーディネーター本人の口座へ振り込みます。困ったやり取りがあったときは「<b>チャットを終了する</b>」で止められます。</p>
    </div>
    <div class="pm-card" style="padding:22px;margin-bottom:48px">
      <div id="coord-ops-body"><div class="pm-loading">読み込み中…</div></div>
      <div style="font:700 14px var(--pm-font-body);margin:26px 0 10px">コーディネーターのアカウントを作る</div>
      <div style="display:flex;flex-direction:column;gap:14px;max-width:420px">
        <div class="pm-field"><label for="f-coord-name">名前（依頼者のチャットとメールに出ます）</label><input class="pm-input" type="text" id="f-coord-name" placeholder="例）山田 花子"></div>
        <div class="pm-field"><label for="f-coord-email">メールアドレス（ログイン用）</label><input class="pm-input" type="email" id="f-coord-email" placeholder="例）hanako@example.com"></div>
        <div class="pm-error-text" id="coord-create-error" style="display:none"></div>
        <button class="pm-btn pm-btn-primary" id="coord-create-btn" style="align-self:flex-start">アカウントを作成</button>
      </div>
      <div id="coord-create-result" style="display:none;margin-top:18px;padding:16px;border-radius:12px;background:var(--pm-bg-mint)">
        <div style="font:700 13px var(--pm-font-body);color:oklch(0.4 0.02 235);margin-bottom:8px">作成しました。このパスワードは二度と表示されません。コピーしてコーディネーター本人に伝えてください（ログインは https://photo-match.jp/pro-login.html から。ログイン後、報酬の振込先を登録してもらってください）。</div>
        <div style="font:13px/1.9 var(--pm-font-body);color:oklch(0.35 0.02 235)" id="coord-create-creds"></div>
      </div>
    </div>`;

  const body = el.querySelector('#coord-ops-body');

  // チャットを終了する画面（依頼者へのひとことと、コーディネーターの報酬を選ぶ）。
  const stopMount = document.createElement('div');
  document.body.appendChild(stopMount);
  function openStop(b, { canReward, coordinator }) {
    stopMount.innerHTML = `
    <div class="pm-modal-overlay is-open">
      <div class="pm-modal-backdrop"></div>
      <div class="pm-modal-sheet" role="dialog" aria-modal="true" aria-labelledby="coord-stop-title" style="max-width:460px">
        <div class="pm-modal-head"><div id="coord-stop-title" style="font:700 15px var(--pm-font-body)">チャットを終了する</div><button class="pm-modal-close" aria-label="閉じる">×</button></div>
        <div style="padding:18px 20px;display:flex;flex-direction:column;gap:16px;overflow-y:auto">
          <div style="font:13px/1.8 var(--pm-font-body)"><b>${escapeHtml(b.customer_name || '')} 様</b>（${md(b.booking_date)} 撮影${coordinator ? `・担当：${escapeHtml(coordinator)}` : ''}）<br>どちらからもメッセージを送れなくなります。やり取りは残り、あとで再開もできます。撮影の予約はそのままです。</div>
          <div class="pm-field"><label for="coord-stop-message">お客様へのひとこと（任意）</label><textarea class="pm-textarea" id="coord-stop-message" rows="3" maxlength="500" placeholder="例）このあとの服装のご相談は、運営がメールで承ります。"></textarea></div>
          ${canReward ? `<label style="display:flex;gap:10px;align-items:flex-start;font:13px/1.7 var(--pm-font-body);cursor:pointer"><input type="checkbox" id="coord-stop-reward" checked style="margin-top:4px"><span>コーディネーターに報酬 ${yen(COORDINATE_REWARD)} を付ける<br><span style="${small}">提案の途中でも、対応した分として1件分を付けます。</span></span></label>` : ''}
          <div style="${small}">お客様（メール・LINE）${coordinator ? 'とコーディネーター（メール）' : ''}にお知らせが届きます。オプション料金を返金するときは、Stripeの画面で行ってください（自動では返金されません）。</div>
          <button class="pm-btn pm-btn-primary" id="coord-stop-go">このチャットを終了する</button>
        </div>
      </div>
    </div>`;
    const close = () => { stopMount.innerHTML = ''; };
    stopMount.querySelector('.pm-modal-backdrop').addEventListener('click', close);
    stopMount.querySelector('.pm-modal-close').addEventListener('click', close);
    stopMount.querySelector('#coord-stop-go').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const reward = stopMount.querySelector('#coord-stop-reward');
      btn.disabled = true;
      try {
        const res = await coordOps('stop', { booking_id: b.id, message: stopMount.querySelector('#coord-stop-message').value, reward: !!(reward && reward.checked) });
        close();
        if (res.reward_failed) alert('チャットは終了しましたが、報酬を付けられませんでした。一度再開してから、もう一度終了してください。');
        await load();
      } catch (err) { alert(err.message); btn.disabled = false; }
    });
  }

  async function load() {
    let data;
    try {
      data = await coordOps('list');
    } catch (err) {
      body.innerHTML = `<div class="pm-note-box">${escapeHtml(err.message)}</div>`;
      return;
    }
    const today = jstDateIso();
    const thisMonth = today.slice(0, 7);
    const coords = data.coordinators || [];
    const nameOf = Object.fromEntries(coords.map((c) => [c.profile_id, c.name]));
    const activeCoords = coords.filter((c) => c.active);
    const bookings = data.bookings || [];
    const live = (b) => ASSIGNABLE.includes(b.status) && b.booking_date >= today;
    const unassigned = bookings.filter((b) => live(b) && !b.coordinator_id);
    const ongoing = bookings.filter((b) => live(b) && b.coordinator_id && !b.coordinate_done_at);
    const rest = bookings.filter((b) => !unassigned.includes(b) && !ongoing.includes(b)).reverse().slice(0, 20);

    const select = (b) => `<select class="pm-input coord-pick" data-id="${b.id}" style="padding:6px 8px;font-size:12px;width:auto">
      <option value="">${activeCoords.length ? 'コーディネーターを選ぶ' : '（有効なコーディネーターがいません）'}</option>
      ${activeCoords.map((c) => `<option value="${c.profile_id}" ${c.profile_id === b.coordinator_id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
    </select>`;
    const row = (b, { assign }) => `<div class="pm-card" style="${box}${b.status === 'canceled' ? ';background:var(--pm-bg)' : ''}">
      <div style="flex:1 1 240px;min-width:0">
        <div style="font:700 13px var(--pm-font-body)">${escapeHtml(b.customer_name || '')} 様 <span style="${small}">撮影 ${md(b.booking_date)}（${dayOf(b.booking_date)}）${String(b.start_time).slice(0, 5)}〜${b.order_number ? `・${escapeHtml(b.order_number)}` : ''}</span></div>
        <div style="${small}">${b.chat_stopped_at ? `<b style="color:var(--pm-warn-text)">チャット終了中（${md(jstDateIso(new Date(b.chat_stopped_at)))}〜）</b>` : ''}${b.chat_stopped_at && b.status !== 'canceled' && !b.coordinate_done_at ? '' : b.chat_stopped_at ? '・' : ''}${b.status === 'canceled' ? 'キャンセル' : b.coordinate_done_at ? `完了（${md(jstDateIso(new Date(b.coordinate_done_at)))}）` : b.chat_stopped_at ? '' : b.coordinator_id ? 'やり取り中' : '<b style="color:var(--pm-warn-text)">担当が未定</b>'}${b.coordinator_id ? `・担当：${escapeHtml(nameOf[b.coordinator_id] || '（不明）')}` : ''}</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        ${assign && !b.chat_stopped_at ? `${select(b)}<button class="pm-btn-outline coord-assign" data-id="${b.id}" style="font-size:12px;padding:6px 12px">${b.coordinator_id ? '担当を変える' : '割り当てる'}</button>` : ''}
        <button class="pm-btn-outline coord-view" data-id="${b.id}" style="font-size:12px;padding:6px 12px">チャットを見る</button>
        ${b.chat_stopped_at && coordinateChatOpen(b) ? `<button class="pm-btn-outline coord-resume" data-id="${b.id}" style="font-size:12px;padding:6px 12px">チャットを再開する</button>` : ''}
        ${!b.chat_stopped_at && data.can_stop && coordinateChatOpen(b) ? `<button class="pm-btn-danger-outline coord-stop" data-id="${b.id}" style="font-size:12px;padding:6px 12px">チャットを終了する</button>` : ''}
      </div>
    </div>`;
    const list = (items, opts, empty) => (items.length ? items.map((b) => row(b, opts)).join('') : `<div style="${small}">${empty}</div>`);

    // 報酬：締めた月（今月より前）の未払い分を、コーディネーター×月ごとに。
    const pending = (data.rewards || []).filter((r) => r.payout_status === 'pending');
    const groups = {};
    pending.forEach((r) => {
      const m = coordinateRewardBasisDate(r).slice(0, 7);
      const k = `${r.coordinator_profile_id}|${m}`;
      (groups[k] = groups[k] || { id: r.coordinator_profile_id, month: m, count: 0, total: 0 });
      groups[k].count += 1; groups[k].total += r.amount;
    });
    const ready = Object.values(groups).filter((g) => g.month < thisMonth).sort((a, b) => (a.month < b.month ? -1 : 1));
    const waiting = Object.values(groups).filter((g) => g.month >= thisMonth);
    const bankOf = (id) => {
      const c = coords.find((x) => x.profile_id === id) || {};
      return c.account_number ? `${escapeHtml(c.bank_name)} ${escapeHtml(c.branch_name)}・${c.account_type === 'checking' ? '当座' : '普通'} ${escapeHtml(c.account_number)}・${escapeHtml(c.account_holder_name)}` : '<b style="color:var(--pm-warn-text)">振込先が未登録です（本人に登録を頼んでください）</b>';
    };

    body.innerHTML = `
      <div style="font:700 14px var(--pm-font-body);margin-bottom:10px">担当が未定の申し込み（${unassigned.length}件）</div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:22px">${list(unassigned, { assign: true }, 'いまはありません。')}</div>
      <div style="font:700 14px var(--pm-font-body);margin-bottom:10px">やり取り中（${ongoing.length}件）</div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:22px">${list(ongoing, { assign: true }, 'いまはありません。')}</div>
      <div style="font:700 14px var(--pm-font-body);margin-bottom:10px">報酬の振込</div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:8px">${ready.length ? ready.map((g) => `<div class="pm-card" style="${box}">
        <div style="flex:1 1 260px;min-width:0"><div style="font:700 13px var(--pm-font-body)">${escapeHtml(nameOf[g.id] || '（不明）')}・${g.month.replace('-', '年')}月完了分：${g.count}件 ${yen(g.total)}</div><div style="${small}">${bankOf(g.id)}</div></div>
        <button class="pm-btn pm-btn-primary coord-release" data-id="${g.id}" data-month="${g.month}" data-label="${escapeHtml(`${nameOf[g.id] || ''} ${g.month.replace('-', '年')}月分 ${yen(g.total)}`)}" style="font-size:12px;padding:8px 14px">振込済みにする</button>
      </div>`).join('') : `<div style="${small}">振り込む報酬はありません。</div>`}</div>
      ${waiting.length ? `<div style="${small};margin-bottom:22px">今月完了した分（来月25日に振込）：${waiting.map((g) => `${escapeHtml(nameOf[g.id] || '')} ${g.count}件 ${yen(g.total)}`).join('　／　')}</div>` : '<div style="margin-bottom:22px"></div>'}
      <div style="font:700 14px var(--pm-font-body);margin-bottom:10px">コーディネーター</div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:22px">${coords.length ? coords.map((c) => `<div class="pm-card" style="${box}">
        <div style="flex:1 1 240px;min-width:0"><div style="font:700 13px var(--pm-font-body)">${escapeHtml(c.name)}${c.active ? '' : ' <span style="color:var(--pm-text-3)">（停止中）</span>'}</div><div style="${small}">${c.account_number ? '振込先：登録済み' : '<span style="color:var(--pm-warn-text)">振込先：未登録</span>'}</div></div>
        <button class="pm-btn-outline coord-active" data-id="${c.profile_id}" data-active="${c.active ? '1' : ''}" style="font-size:12px;padding:6px 12px">${c.active ? '停止する' : '再開する'}</button>
      </div>`).join('') : `<div style="${small}">まだいません。下のフォームから作ってください。</div>`}</div>
      <details><summary style="cursor:pointer;font:700 13px var(--pm-font-body);color:var(--pm-text-3)">完了・終了した申し込み（最近の${rest.length}件）</summary>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">${list(rest, { assign: false }, 'ありません。')}</div>
      </details>`;

    body.querySelectorAll('.coord-assign').forEach((btn) => btn.addEventListener('click', async () => {
      const sel = body.querySelector(`.coord-pick[data-id="${btn.dataset.id}"]`);
      if (!sel.value) { alert('コーディネーターを選んでください。'); return; }
      const b = bookings.find((x) => x.id === btn.dataset.id);
      if (!confirm(`${b.customer_name || ''} 様（${md(b.booking_date)} 撮影）の担当を「${nameOf[sel.value]}」にします。コーディネーターと依頼者にお知らせが届きます。よろしいですか？`)) return;
      btn.disabled = true;
      try { await coordOps('assign', { booking_id: b.id, coordinator_id: sel.value }); await load(); } catch (err) { alert(err.message); btn.disabled = false; }
    }));
    body.querySelectorAll('.coord-view').forEach((btn) => btn.addEventListener('click', () => chat.open(btn.dataset.id, 'ops')));
    body.querySelectorAll('.coord-stop').forEach((btn) => btn.addEventListener('click', () => {
      const b = bookings.find((x) => x.id === btn.dataset.id);
      const paid = (data.rewards || []).some((r) => r.booking_id === b.id);
      openStop(b, { canReward: !!b.coordinator_id && !b.coordinate_done_at && !paid, coordinator: nameOf[b.coordinator_id] || '' });
    }));
    body.querySelectorAll('.coord-resume').forEach((btn) => btn.addEventListener('click', async () => {
      if (!confirm('チャットを再開します。依頼者とコーディネーターにお知らせが届き、またメッセージを送れるようになります。よろしいですか？')) return;
      btn.disabled = true;
      try { await coordOps('resume', { booking_id: btn.dataset.id }); await load(); } catch (err) { alert(err.message); btn.disabled = false; }
    }));
    body.querySelectorAll('.coord-release').forEach((btn) => btn.addEventListener('click', async () => {
      if (!confirm(`${btn.dataset.label} を振り込みましたか？「振込済み」にすると、コーディネーターの画面にも振込済みと出ます。`)) return;
      btn.disabled = true;
      try { await coordOps('release', { coordinator_id: btn.dataset.id, month: btn.dataset.month }); await load(); } catch (err) { alert(err.message); btn.disabled = false; }
    }));
    body.querySelectorAll('.coord-active').forEach((btn) => btn.addEventListener('click', async () => {
      const active = !btn.dataset.active;
      if (!active && !confirm('このコーディネーターを停止します（ログインしても画面が使えなくなります。担当中の予約は、ほかの人に割り当て直してください）。よろしいですか？')) return;
      btn.disabled = true;
      try { await coordOps('update', { profile_id: btn.dataset.id, active }); await load(); } catch (err) { alert(err.message); btn.disabled = false; }
    }));
  }

  el.querySelector('#coord-create-btn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const err = el.querySelector('#coord-create-error');
    err.style.display = 'none';
    const name = el.querySelector('#f-coord-name').value.trim();
    const email = el.querySelector('#f-coord-email').value.trim();
    if (!name || !email) { err.textContent = '名前とメールアドレスを入れてください。'; err.style.display = 'block'; return; }
    btn.disabled = true;
    try {
      const data = await coordOps('create', { name, email });
      el.querySelector('#coord-create-creds').innerHTML = `メール：${escapeHtml(data.email)}<br>仮パスワード：${escapeHtml(data.password)}`;
      el.querySelector('#coord-create-result').style.display = 'block';
      el.querySelector('#f-coord-name').value = '';
      el.querySelector('#f-coord-email').value = '';
      await load();
    } catch (ex) {
      err.textContent = ex.message;
      err.style.display = 'block';
    }
    btn.disabled = false;
  });

  await load();
}
