import { mountLayout } from '../layout.js';
import { requireRole, signOut } from '../auth.js';
import { getBookingsForSales, getExpenses, addExpense, deleteExpense, getStaffRewardsSince, coordOps } from '../repo.js';
import { jstDateIso, EXPENSE_CATEGORIES, REFERRAL_SOURCES } from '../data.js';
import { summarize, byMonth, byPhotographer, recentMonths, monthOf, bookingFinancials, isCounted, bookingsCsv, summarizeExpenses, expenseMonthOf, expensesCsv, payoutsReleasedIn } from '../sales.js';

mountLayout();

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const yen = (n) => `${n < 0 ? '−' : ''}¥${Math.abs(Math.round(n || 0)).toLocaleString()}`;
const monthLabel = (m) => `${m.slice(0, 4)}年${Number(m.slice(5))}月`;

const months = recentMonths(jstDateIso(), 12);
// その月の末日（例 '2026-11' → '2026-11-30'）。30日までの月に「-31」と指定すると、存在しない日付になってデータベースが受け付けない。
const lastDayOf = (m) => { const [y, mo] = m.split('-').map(Number); return `${m}-${String(new Date(Date.UTC(y, mo, 0)).getUTCDate()).padStart(2, '0')}`; };
const rangeFrom = `${months[0]}-01`;
const rangeTo = lastDayOf(months[months.length - 1]);
const state = { all: [], expenses: [], expensesError: null, month: months[months.length - 1], scope: 'all' };
const monthExpenses = () => state.expenses.filter((e) => expenseMonthOf(e) === state.month);

const inScope = (b) => state.scope === 'all' || b.photographer_id === state.scope;
const monthRows = () => state.all.filter((b) => inScope(b) && monthOf(b) === state.month);

function card(label, value, sub, tone) {
  const color = tone === 'warn' ? 'var(--pm-warn-text)' : 'oklch(0.3 0.02 235)';
  return `<div class="pm-card" style="padding:14px 18px">
    <div style="font:12px var(--pm-font-body);color:var(--pm-text-3)">${label}</div>
    <div style="font:800 24px var(--pm-font-num);color:${color};margin-top:2px">${value}</div>
    ${sub ? `<div style="font:11px var(--pm-font-body);color:var(--pm-text-muted);margin-top:2px">${sub}</div>` : ''}
  </div>`;
}

function renderSummary() {
  const rows = monthRows();
  const s = summarize(rows);
  document.getElementById('sales-warning').innerHTML = s.refundFailedCount
    ? `<div class="pm-card" style="padding:12px 16px;margin-bottom:12px;border-color:var(--pm-warn-text)"><b style="color:var(--pm-warn-text)">返金が完了していない予約が${s.refundFailedCount}件あります。</b>
       <span style="font:12px var(--pm-font-body);color:var(--pm-text-3)">返金額は「返金」に含めて計算しています。運営管理の「予約の管理」で対応してください。</span></div>` : '';
  document.getElementById('sales-kpis').innerHTML = [
    card('売上（税込）', yen(s.net), `税抜 ${yen(s.netExTax)}（消費税 ${yen(s.tax)}）`),
    card('粗利', yen(s.gross), '売上 − カメラマン報酬'),
    card('利益（概算）', yen(s.profit), `Stripe手数料 約${yen(s.fee)} を引いた額`),
    ...(state.scope === 'all' ? [(() => { const ex = summarizeExpenses(monthExpenses()).total; return card('営業利益（概算）', yen(s.profit - ex), `経費 ${yen(ex)} を引いた額`, s.profit - ex < 0 ? 'warn' : ''); })()] : []),
    card('予約件数', `${s.bookings}件`, s.canceledBookings ? `ほかにキャンセル ${s.canceledBookings}件` : '', ''),
    card('平均単価', yen(s.averageOrder), '通常の予約の売上÷件数'),
  ].join('');
  const payoutNote = s.payoutPending + s.payoutReleased
    ? `送金済み ${yen(s.payoutReleased)} ／ 未送金 <b style="color:${s.payoutPending ? 'var(--pm-warn-text)' : 'inherit'}">${yen(s.payoutPending)}</b>` : '—';
  const item = (k, v) => `<div style="min-width:170px"><div style="font:11px var(--pm-font-body);color:var(--pm-text-muted)">${k}</div><div style="font:700 15px var(--pm-font-num)">${v}</div></div>`;
  document.getElementById('sales-breakdown').innerHTML = `<div style="display:flex;gap:18px 28px;flex-wrap:wrap;font:13px var(--pm-font-body)">
    ${item('プラン売上', yen(s.planRevenue))}${item('オプション売上', yen(s.optionRevenue))}${item('キャンセル料収入', yen(s.cancelRevenue))}
    ${item('お客様からの入金', yen(s.paid))}${item('返金', yen(s.refunded))}
    ${item('カメラマン報酬', `${yen(s.payout)}${s.staffReward ? `<div style="font:11px var(--pm-font-body);color:var(--pm-text-muted)">うち異性セレクト報酬 ${yen(s.staffReward)}</div>` : ''}${s.coordReward ? `<div style="font:11px var(--pm-font-body);color:var(--pm-text-muted)">うち服装コーデ報酬 ${yen(s.coordReward)}</div>` : ''}`)}${item('報酬の送金', payoutNote)}</div>
    ${(() => {
      const r = payoutsReleasedIn(state.all.filter(inScope), state.month);
      if (!r.count) return '';
      const due = (() => { let [y, m] = state.month.split('-').map(Number); m += 1; if (m === 13) { m = 1; y += 1; } return `${y}年${m}月10日`; })();
      return `<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--pm-border-faint);font:12px/1.8 var(--pm-font-body);color:oklch(0.35 0.02 235)">
        <b>${esc(monthLabel(state.month))}に送金を記録した報酬</b>（撮影月に関係なく、送金した月で集計）：報酬 ${yen(r.paid)}（${r.count}件）／振込額 ${yen(r.transferred)}／
        <b>源泉徴収の預り金 ${yen(r.withholding)}</b>${r.withholding ? `<span style="color:var(--pm-warn-text)">（${due}までに税務署へ納付）</span>` : ''}</div>`;
    })()}`;
}

function renderDetail() {
  const title = document.getElementById('sales-detail-title');
  const el = document.getElementById('sales-detail');
  const rows = monthRows();
  if (state.scope === 'all') {
    title.textContent = `${monthLabel(state.month)}のカメラマン別`;
    const list = byPhotographer(rows);
    el.innerHTML = list.length ? table(['カメラマン', '件数', '売上', '報酬', '粗利', '未送金の報酬', ''],
      list.map((g) => [`<a href="#" class="scope-link" data-id="${esc(g.id)}" style="color:oklch(0.45 0.14 210);font-weight:700">${esc(g.name)}</a>`,
        `${g.bookings}${g.canceledBookings ? `<span style="color:var(--pm-text-muted)">（＋キャンセル${g.canceledBookings}）</span>` : ''}`, yen(g.net), yen(g.payout), yen(g.gross), g.payoutPending ? `<b style="color:var(--pm-warn-text)">${yen(g.payoutPending)}</b>` : '—',
        `<a href="payslip.html?month=${state.month}&photographer=${encodeURIComponent(g.id)}" style="color:oklch(0.45 0.14 210);font-weight:700">報酬明細</a>`]),
      [1, 2, 3, 4, 5]) : '<div class="pm-empty">この月の予約はありません。</div>';
    el.querySelectorAll('.scope-link').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); setScope(a.dataset.id); }));
  } else {
    const name = (state.all.find((b) => b.photographer_id === state.scope) || {}).photographer_name || '';
    title.innerHTML = `${esc(monthLabel(state.month))}の${esc(name)}さんの予約　<a href="payslip.html?month=${state.month}&photographer=${encodeURIComponent(state.scope)}" class="pm-btn-outline" style="text-decoration:none;display:inline-block;font-size:12px;padding:6px 14px;vertical-align:middle">報酬明細を開く</a>`;
    const list = rows.filter(isCounted);
    el.innerHTML = list.length ? table(['撮影日', '注文番号', 'お客様', 'プラン', '売上', '報酬', '粗利', '状態'],
      list.map((b) => {
        const f = bookingFinancials(b);
        return [`${esc(b.booking_date.slice(5))} ${esc(String(b.start_time).slice(0, 5))}`, esc(b.order_number || '—'), esc(b.customer_name || '—'), esc(b.plan_name || ''),
          yen(f.net), yen(f.payout), yen(f.gross),
          f.canceled ? '<span style="color:var(--pm-text-muted)">キャンセル</span>' : (b.payout_status === 'released' ? '送金済み' : '<span style="color:var(--pm-warn-text)">未送金</span>')];
      }), [4, 5, 6]) : '<div class="pm-empty">この月の予約はありません。</div>';
  }
}

function table(head, rows, rightCols) {
  const right = new Set(rightCols);
  const th = head.map((h, i) => `<th style="text-align:${right.has(i) ? 'right' : 'left'};padding:8px 10px;font:700 11px var(--pm-font-body);color:var(--pm-text-3);white-space:nowrap">${h}</th>`).join('');
  const tr = rows.map((r) => `<tr style="border-top:1px solid var(--pm-border-faint)">${r.map((c, i) => `<td style="padding:9px 10px;text-align:${right.has(i) ? 'right' : 'left'};font:13px var(--pm-font-num);white-space:nowrap">${c}</td>`).join('')}</tr>`).join('');
  return `<div class="pm-card" style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
}

function renderTrend() {
  const rows = state.all.filter(inScope);
  const data = byMonth(rows, months);
  const max = Math.max(1, ...data.map((d) => d.net));
  const withExpenses = state.scope === 'all';
  const exp = (m) => summarizeExpenses(state.expenses.filter((e) => expenseMonthOf(e) === m)).total;
  const op = (d) => d.profit - exp(d.month);
  document.getElementById('sales-trend').innerHTML = table(['月', '売上', '', '報酬', '粗利', '利益(概算)', ...(withExpenses ? ['経費', '営業利益'] : []), '件数'],
    data.map((d) => [
      d.month === state.month ? `<b>${monthLabel(d.month)}</b>` : monthLabel(d.month),
      yen(d.net),
      `<div style="width:120px;height:8px;border-radius:4px;background:var(--pm-bg-mint)"><div style="width:${Math.round((d.net / max) * 100)}%;height:100%;border-radius:4px;background:var(--pm-brand-grad)"></div></div>`,
      yen(d.payout), yen(d.gross), yen(d.profit),
      ...(withExpenses ? [yen(exp(d.month)), op(d) < 0 ? `<span style="color:var(--pm-warn-text)">${yen(op(d))}</span>` : yen(op(d))] : []),
      `${d.bookings}`]), withExpenses ? [1, 3, 4, 5, 6, 7, 8] : [1, 3, 4, 5, 6]);
}

// ---- 経費（フォトマッチ全体のときだけ） ----
function renderExpenses() {
  const section = document.getElementById('sales-expenses-section');
  section.style.display = state.scope === 'all' ? '' : 'none';
  if (state.scope !== 'all') return;
  document.getElementById('sales-expenses-title').textContent = `${monthLabel(state.month)}の経費`;
  const el = document.getElementById('sales-expenses');
  if (state.expensesError) {
    el.innerHTML = `<div class="pm-error-text">${esc(state.expensesError)}</div>`;
    return;
  }
  const list = monthExpenses();
  const s = summarizeExpenses(list);
  const cats = Object.entries(s.byCategory).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(k)} ${yen(v)}`).join(' ／ ');
  el.innerHTML = list.length
    ? `<div style="font:13px var(--pm-font-body);color:oklch(0.35 0.02 235);margin-bottom:8px">合計 <b>${yen(s.total)}</b>　<span style="color:var(--pm-text-3)">${cats}</span></div>`
      + table(['日付', '科目', '金額', 'メモ', ''], list.map((e) => [esc(e.expense_date), esc(e.category), yen(e.amount), esc(e.memo || ''),
        `<button class="pm-btn-danger-outline btn-expense-delete" data-id="${esc(e.id)}" style="font-size:11px;padding:4px 10px">削除</button>`]), [2])
    : '<div class="pm-empty">この月の経費はまだありません。</div>';
  el.querySelectorAll('.btn-expense-delete').forEach((btn) => btn.addEventListener('click', async () => {
    const e = state.expenses.find((x) => x.id === btn.dataset.id);
    if (!e || !confirm(`${e.expense_date} ${e.category} ${yen(e.amount)} の経費を削除します。よろしいですか？`)) return;
    btn.disabled = true;
    try {
      await deleteExpense(e.id);
      state.expenses = state.expenses.filter((x) => x.id !== e.id);
      render();
    } catch (err) {
      alert('削除に失敗しました。');
      btn.disabled = false;
    }
  }));
}

// 「PhotoMatchを何で知りましたか？」の内訳（この月の、キャンセルを除く予約）。
function renderSources() {
  const el = document.getElementById('sales-sources');
  if (!el) return;
  const rows = monthRows().filter((b) => b.status !== 'canceled' && b.status !== 'pending_payment');
  const counts = Object.fromEntries(REFERRAL_SOURCES.map((r) => [r.key, 0]));
  let none = 0;
  rows.forEach((b) => { if (counts[b.referral_source] != null) counts[b.referral_source] += 1; else none += 1; });
  const total = rows.length;
  const bar = (label, n) => `<div style="display:grid;grid-template-columns:150px 1fr 48px;gap:10px;align-items:center;font:13px var(--pm-font-body)">
      <span>${esc(label)}</span>
      <span style="height:10px;border-radius:100px;background:oklch(0.95 0.02 215);overflow:hidden"><span style="display:block;height:100%;width:${total ? (n / total) * 100 : 0}%;background:var(--pm-brand-grad)"></span></span>
      <b style="font:700 13px var(--pm-font-num);text-align:right">${n}件</b></div>`;
  el.innerHTML = total
    ? `<div style="display:grid;gap:8px">${REFERRAL_SOURCES.map((r) => bar(r.label, counts[r.key])).join('')}${bar('未回答', none)}</div>`
    : '<div style="font:13px var(--pm-font-body);color:var(--pm-text-3)">この月の予約はまだありません。</div>';
}

function render() { renderSummary(); renderDetail(); renderExpenses(); renderTrend(); renderSources(); }

function download(text, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function setupExpenseForm() {
  document.getElementById('expense-category').innerHTML = EXPENSE_CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join('');
  const dateEl = document.getElementById('expense-date');
  dateEl.value = jstDateIso();
  document.getElementById('expense-form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const errEl = document.getElementById('expense-error');
    errEl.style.display = 'none';
    const amountRaw = document.getElementById('expense-amount').value.trim();
    const row = {
      expense_date: dateEl.value,
      category: document.getElementById('expense-category').value,
      amount: Number(amountRaw),
      memo: document.getElementById('expense-memo').value.trim() || null,
    };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.expense_date) || !/^\d+$/.test(amountRaw) || row.amount < 1) {
      errEl.textContent = '日付と金額（1円以上の整数）を入力してください。';
      errEl.style.display = 'block';
      return;
    }
    const btn = document.getElementById('expense-add');
    btn.disabled = true;
    try {
      const saved = await addExpense(row);
      state.expenses.push(saved);
      document.getElementById('expense-amount').value = '';
      document.getElementById('expense-memo').value = '';
      // Show the month the expense belongs to.
      if (expenseMonthOf(saved) !== state.month && months.includes(expenseMonthOf(saved))) {
        state.month = expenseMonthOf(saved);
        document.getElementById('sales-month').value = state.month;
      }
      render();
    } catch (err) {
      console.error(err);
      errEl.textContent = '保存できませんでした。Supabase で supabase/schema.sql を実行済みか確認してください。';
      errEl.style.display = 'block';
    } finally {
      btn.disabled = false;
    }
  });
  document.getElementById('expenses-csv').addEventListener('click', () => {
    download(`\uFEFF${expensesCsv(monthExpenses())}`, `photomatch-expenses-${state.month}.csv`);
  });
}

function setScope(id) {
  state.scope = id;
  document.getElementById('sales-scope').value = id;
  render();
}

function fillControls() {
  const monthEl = document.getElementById('sales-month');
  monthEl.innerHTML = [...months].reverse().map((m) => `<option value="${m}">${monthLabel(m)}</option>`).join('');
  monthEl.value = state.month;
  monthEl.addEventListener('change', () => { state.month = monthEl.value; render(); });
  const people = byPhotographer(state.all);
  const scopeEl = document.getElementById('sales-scope');
  scopeEl.innerHTML = `<option value="all">フォトマッチ全体</option>${people.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}`;
  scopeEl.addEventListener('change', () => setScope(scopeEl.value));
}

document.getElementById('sales-csv').addEventListener('click', () => {
  download(`\uFEFF${bookingsCsv(monthRows())}`, `photomatch-sales-${state.month}${state.scope === 'all' ? '' : `-${state.scope}`}.csv`);
});

document.getElementById('logout-btn').addEventListener('click', async () => {
  await signOut();
  window.location.href = 'ops-login.html';
});

(async () => {
  const profile = await requireRole('ops', 'ops-login.html');
  if (!profile) return;
  try {
    const [all, rewards] = await Promise.all([getBookingsForSales(rangeFrom, rangeTo), getStaffRewardsSince(`${rangeFrom}T00:00:00+09:00`)]);
    // 異性スタッフ写真セレクトの報酬は、そのセレクトをした予約の原価に入れる（js/sales.js）。
    const rewardByBooking = Object.fromEntries(rewards.map((r) => [r.booking_id, r]));
    state.all = all.map((b) => (rewardByBooking[b.id] ? { ...b, staff_pick_reward: rewardByBooking[b.id] } : b));
    // 服装コーディネートの報酬も、その予約の原価に入れる（テーブルがまだ無ければ 0 のまま）。
    try {
      const coord = await coordOps('list');
      const coordByBooking = Object.fromEntries((coord.rewards || []).map((r) => [r.booking_id, r]));
      state.all = state.all.map((b) => (coordByBooking[b.id] ? { ...b, coordinate_reward: coordByBooking[b.id] } : b));
    } catch (err) {
      console.warn('coordinate rewards not loaded', err);
    }
    try {
      state.expenses = await getExpenses(rangeFrom, rangeTo);
    } catch (err) {
      console.error(err);
      state.expensesError = '経費を読み込めませんでした。Supabase で supabase/schema.sql を実行して、経費のテーブルを作ってください。';
    }
  } catch (err) {
    console.error(err);
    document.getElementById('pm-loading').textContent = 'データの取得に失敗しました。';
    return;
  }
  document.getElementById('pm-loading').style.display = 'none';
  document.getElementById('pm-sales').style.display = 'block';
  fillControls();
  setupExpenseForm();
  render();
})();
