// 運営画面：「異性スタッフ写真セレクト」のおすすめ3枚と、いちばんのおすすめへのコメントを入力して
// お客様に送るフォーム。下に、お客様に届くカード（js/staffPick.js）をそのままプレビューする。
import { staffPickCardHtml } from './staffPick.js';
import { parseStaffPick, normalizeStaffPick, staffPickStaffLabel, STAFF_PICK_COUNT, STAFF_PICK_LIMITS, isValidDeliveryUrl } from './data.js';
import { escapeHtml } from './util.js';

export function mountStaffPickForm(container, { send }) {
  container.innerHTML = `
  <div class="pm-modal-overlay" id="spf-overlay">
    <div class="pm-modal-backdrop" id="spf-backdrop"></div>
    <div class="pm-modal-sheet pm-sheet-modal" style="height:auto;max-height:94vh;max-width:760px" role="dialog" aria-modal="true" aria-labelledby="spf-title">
      <div class="pm-modal-head">
        <div style="min-width:0">
          <div id="spf-title" style="font:700 16px var(--pm-font-body);color:oklch(0.24 0.02 245)">異性スタッフ写真セレクト</div>
          <div id="spf-label" style="font:11px var(--pm-font-body);color:var(--pm-text-3)"></div>
        </div>
        <button class="pm-modal-close" id="spf-close" aria-label="閉じる">×</button>
      </div>
      <div class="pm-sheet-body">
        <p id="spf-lead" style="font:12px/1.8 var(--pm-font-body);color:var(--pm-text-3);margin:0 0 12px;padding:12px 14px;background:oklch(0.97 0.015 210);border-radius:12px"></p>
        <div style="font:700 13px var(--pm-font-body);margin-bottom:6px">おすすめの写真（${STAFF_PICK_COUNT}枚）<span style="font:400 11px var(--pm-font-body);color:var(--pm-text-3);margin-left:6px">「いちばん」に1枚チェック</span></div>
        <div id="spf-rows" style="display:flex;flex-direction:column;gap:8px"></div>
        <label style="display:block;font:700 13px var(--pm-font-body);margin:14px 0 6px">いちばんのおすすめへのコメント<span id="spf-count" style="font:400 11px var(--pm-font-body);color:var(--pm-text-3);margin-left:6px"></span></label>
        <textarea id="spf-comment" class="pm-input" rows="4" maxlength="${STAFF_PICK_LIMITS.comment}" placeholder="例）自然な笑顔で、話しかけやすい雰囲気が伝わります。明るい背景で清潔感もあり、メイン写真にぴったりです。" style="width:100%;box-sizing:border-box;resize:vertical"></textarea>
        <div style="font:700 13px var(--pm-font-body);margin:18px 0 8px">お客様に届くカード（プレビュー）</div>
        <div id="spf-preview" style="background:var(--pm-bg);border-radius:16px;padding:14px"></div>
        <div class="pm-error-text" id="spf-error" style="display:none;margin-top:10px"></div>
      </div>
      <div class="pm-sheet-foot">
        <div style="flex:1;align-self:center;font:11px/1.6 var(--pm-font-body);color:var(--pm-text-3)">送ると、お客様にメールが届き、マイページにカードが表示されます。</div>
        <button class="pm-btn" id="spf-send" style="background:var(--pm-brand-grad-soft);border:none;border-radius:100px;padding:13px 22px;font:700 14px var(--pm-font-body);color:#fff">お客様に送る</button>
      </div>
    </div>
  </div>`;

  const $ = (id) => container.querySelector('#' + id);
  const overlay = $('spf-overlay');
  let cur = null; // { booking, onDone }

  const close = () => { overlay.classList.remove('is-open'); cur = null; };
  $('spf-close').addEventListener('click', close);
  $('spf-backdrop').addEventListener('click', close);
  const showError = (msg) => { const el = $('spf-error'); el.textContent = msg; el.style.display = msg ? 'block' : 'none'; };

  function read() {
    const rows = [...container.querySelectorAll('.spf-row')];
    return {
      picks: rows.map((r) => ({ file: r.querySelector('.spf-file').value, note: r.querySelector('.spf-note').value, url: r.querySelector('.spf-url').value })),
      best: rows.findIndex((r) => r.querySelector('.spf-best').checked),
      comment: $('spf-comment').value,
    };
  }

  function preview() {
    const input = read();
    $('spf-count').textContent = `${input.comment.trim().length}／${STAFF_PICK_LIMITS.comment}文字`;
    // 入力途中でもカードの形が分かるように、空欄は「（未入力）」で埋めて見せる。
    const filled = {
      picks: input.picks.map((x, i) => ({ file: x.file.trim() || `（${i + 1}枚目：未入力）`, note: x.note.trim(), url: x.url.trim() })),
      best: input.best < 0 ? 0 : input.best,
      comment: input.comment.trim() || '（コメント未入力）',
    };
    const fake = { ...cur.booking, staff_pick_note: JSON.stringify({ v: 1, ...filled }), staff_pick_at: new Date().toISOString() };
    $('spf-preview').innerHTML = staffPickCardHtml(fake);
  }

  $('spf-comment').addEventListener('input', preview);

  $('spf-send').addEventListener('click', async () => {
    if (!cur) return;
    const result = normalizeStaffPick(read());
    if (result.error) { showError(result.error); return; }
    if (!confirm(`${cur.booking.customer_name || ''} 様に、おすすめ${STAFF_PICK_COUNT}枚のカードを送ります。よろしいですか？`)) return;
    const btn = $('spf-send');
    btn.disabled = true;
    showError('');
    try {
      await send(cur.booking.id, result.pick);
      const done = cur.onDone;
      close();
      alert('お客様に送りました。');
      if (done) done();
    } catch (err) {
      showError(err.message || '送信に失敗しました。');
    } finally {
      btn.disabled = false;
    }
  });

  return {
    open(booking, onDone) {
      cur = { booking, onDone };
      const existing = parseStaffPick(booking.staff_pick_note);
      const prev = existing && !existing.legacy ? existing : null;
      const customer = { male: '男性', female: '女性' }[booking.customer_gender] || '性別不明';
      $('spf-label').textContent = `${booking.customer_name || '依頼者'} 様（${customer}）・ ${booking.booking_date} ${String(booking.start_time).slice(0, 5)}〜`;
      const folder = isValidDeliveryUrl(booking.delivery_url) ? booking.delivery_url : '';
      $('spf-lead').innerHTML = `依頼者が${escapeHtml(customer)}のため、<b>${escapeHtml(staffPickStaffLabel(booking.customer_gender))}</b>が選んでください。納品フォルダの写真から${STAFF_PICK_COUNT}枚を選び、ファイル名（または何枚目か）と、写真ごとのひとこと（任意）と、<b>写真のリンク</b>を入れます（Googleドライブで写真を右クリック →「共有」→「リンクをコピー」。カードに写真が表示され、タップするとその写真が開きます）。下のプレビューに写真が出れば正しいリンクです。${folder ? `<br><a href="${escapeHtml(folder)}" target="_blank" rel="noopener noreferrer" style="font-weight:700;color:oklch(0.45 0.14 210)">納品フォルダを開く ↗</a>` : ''}${existing && existing.legacy ? `<br>以前に送った内容：${escapeHtml(existing.legacy)}` : ''}`;
      $('spf-rows').innerHTML = Array.from({ length: STAFF_PICK_COUNT }, (_, i) => {
        const p = prev ? prev.picks[i] || {} : {};
        return `<div class="spf-row" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;border:1px solid var(--pm-border);border-radius:12px;padding:10px 12px">
          <label style="display:flex;align-items:center;gap:4px;font:700 12px var(--pm-font-body);white-space:nowrap;cursor:pointer"><input type="radio" name="spf-best" class="spf-best" ${(prev ? prev.best === i : i === 0) ? 'checked' : ''}>いちばん</label>
          <input class="pm-input spf-file" type="text" maxlength="${STAFF_PICK_LIMITS.file}" placeholder="${i + 1}枚目：ファイル名（例：IMG_0123.jpg）" value="${escapeHtml(p.file || '')}" style="flex:1 1 200px;min-width:0;padding:8px 10px">
          <input class="pm-input spf-note" type="text" maxlength="${STAFF_PICK_LIMITS.note}" placeholder="ひとこと（任意）例：自然な笑顔" value="${escapeHtml(p.note || '')}" style="flex:1 1 200px;min-width:0;padding:8px 10px">
          <input class="pm-input spf-url" type="url" inputmode="url" maxlength="${STAFF_PICK_LIMITS.url}" placeholder="写真のリンク（必須）：Googleドライブで写真を右クリック →「共有」→「リンクをコピー」" value="${escapeHtml(p.url || '')}" style="flex:1 1 100%;min-width:0;padding:8px 10px;font-size:12px">
        </div>`;
      }).join('');
      container.querySelectorAll('.spf-row input').forEach((el) => el.addEventListener('input', preview));
      container.querySelectorAll('.spf-best').forEach((el) => el.addEventListener('change', preview));
      $('spf-comment').value = prev ? prev.comment : '';
      showError('');
      preview();
      overlay.classList.add('is-open');
    },
  };
}
