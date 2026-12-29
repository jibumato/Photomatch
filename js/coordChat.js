// 服装コーディネートのチャット（モーダル）。依頼者（マイページ）・コーディネーター（coordinator.html）・
// 運営（運営画面。読むだけ）で共用する。やり取りはすべて /api/coordinate/messages を通す
// （coord_messages はブラウザから直接読めない）。新しいメッセージは、開いている間 6 秒ごとに読み直す。
// 写真は、送る前にブラウザで長い辺 1600px の JPEG に縮めてから送る（通信量と保存容量を抑える）。
// 依頼者が初めて開いたときは「はじめの質問」（js/coordIntake.js）を先に出す。回答はチャットの上でいつでも見られる。
// 依頼者の画面だけ表示言語に合わせ、コーディネーター・運営の画面は日本語のまま。
import { t, tf, getLang } from './i18n.js';
import { jaText } from './i18n/mypage.js';
import { coordMessages } from './repo.js';
import { COORD_INTAKE_MESSAGE, coordIntakeRows } from './data.js';
import { mountCoordIntake } from './coordIntake.js';

const POLL_MS = 6000;
const MAX_SIDE = 1600;

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// 画像ファイル → { data（base64 の data URL）, type }。長い辺を MAX_SIDE までに縮め、JPEG にする。
async function shrinkImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { data: canvas.toDataURL('image/jpeg', 0.85), type: 'image/jpeg' };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function mountCoordChat(container, { onClose } = {}) {
  container.innerHTML = `
  <div class="pm-modal-overlay" id="coord-overlay">
    <div class="pm-modal-backdrop" id="coord-backdrop"></div>
    <div class="pm-modal-sheet pm-chat-sheet" role="dialog" aria-modal="true" aria-labelledby="coord-title" style="height:min(84vh,680px)">
      <div class="pm-modal-head">
        <div style="min-width:0">
          <div id="coord-title" style="font:700 15px var(--pm-font-body);color:oklch(0.24 0.02 245)"></div>
          <div id="coord-meta" style="font:11px var(--pm-font-body);color:var(--pm-text-3)"></div>
        </div>
        <button class="pm-modal-close" id="coord-close">×</button>
      </div>
      <div id="coord-banner" style="display:none;padding:10px 16px;font:12px/1.7 var(--pm-font-body);border-bottom:1px solid var(--pm-border-soft)"></div>
      <details id="coord-answers" class="pm-coord-answers" style="display:none"><summary></summary><div></div></details>
      <div class="pm-chat-body" id="coord-body"></div>
      <div id="coord-intake" class="pm-coord-intake" style="display:none"></div>
      <div class="pm-chat-input-row" id="coord-input-row">
        <label class="pm-chat-send" id="coord-photo" style="cursor:pointer;background:#fff;border:1.5px solid oklch(0.86 0.03 215);color:oklch(0.45 0.1 215)">
          <input type="file" id="coord-file" accept="image/*" style="display:none">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><path d="M21 15l-5-5L5 21"></path></svg>
        </label>
        <textarea class="pm-chat-input" id="coord-draft" rows="1"></textarea>
        <button class="pm-chat-send" id="coord-send">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
        </button>
      </div>
    </div>
  </div>`;

  const $ = (id) => container.querySelector('#' + id);
  const overlay = $('coord-overlay');
  const bodyEl = $('coord-body');
  const draftEl = $('coord-draft');
  const sendBtn = $('coord-send');
  const fileEl = $('coord-file');
  let bookingId = null;
  let viewer = 'client'; // 'client' | 'coordinator' | 'ops'（画面の言語と、自分のメッセージの見分けに使う）
  let timer = null;
  let lastKey = '';
  let busy = false;
  let last = null; // 最後に受け取ったデータ
  let asking = false; // 「はじめの質問」を出しているあいだは、チャットを隠す
  let answersKey = '';

  const intakeEl = $('coord-intake');
  const intake = mountCoordIntake(intakeEl);
  // 依頼者がまだ「はじめの質問」に答えていないか（ご提案が完了したあとは聞かない）。
  const canAsk = (data) => viewer === 'client' && data.open && data.intake_available && !data.intake && !data.booking.done_at;

  const tr = (key) => (viewer === 'client' ? t(key) : jaText(key));
  const trf = (key, vars) => (viewer === 'client' ? tf(key, vars) : jaText(key, vars));
  const timeLabel = (iso) => {
    const d = new Date(iso);
    const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    return `${d.getMonth() + 1}/${d.getDate()} ${hm}`;
  };

  function close() {
    const wasOpen = overlay.classList.contains('is-open');
    overlay.classList.remove('is-open');
    if (timer) { clearInterval(timer); timer = null; }
    bookingId = null;
    asking = false;
    intake.close();
    if (wasOpen && onClose) onClose();
  }
  $('coord-backdrop').addEventListener('click', close);
  $('coord-close').addEventListener('click', close);

  function showIntake() {
    asking = true;
    const lang = getLang();
    intake.open({
      answers: last && last.intake, photos: !(last && last.intake), lang,
      onSubmit: async (answers, photos, onProgress) => {
        const data = await coordMessages(bookingId, 'intake', { answers });
        last = data;
        // 写真は1枚ずつチャットに送る。途中で失敗したら、残りの枚数を返す（回答は保存済み）。
        for (let i = 0; i < photos.length; i++) {
          onProgress(i + 1, photos.length);
          try {
            last = await coordMessages(bookingId, 'send', { image: await shrinkImage(photos[i]) });
          } catch (err) {
            console.error(err);
            return photos.length - i;
          }
        }
        return 0;
      },
      onDone: (left) => {
        hideIntake();
        if (left) alert(tf('coord.intake.photosLeft', { n: left }));
      },
      onSkip: hideIntake,
    });
    layout();
  }
  function hideIntake() {
    asking = false;
    intake.close();
    if (last) render(last);
  }
  function layout() {
    intakeEl.style.display = asking ? '' : 'none';
    bodyEl.style.display = asking ? 'none' : '';
    if (asking) { $('coord-answers').style.display = 'none'; $('coord-banner').style.display = 'none'; $('coord-input-row').style.display = 'none'; }
  }

  function renderAnswers(data) {
    const el = $('coord-answers');
    const canEdit = viewer === 'client' && data.open && !data.booking.done_at;
    const rows = coordIntakeRows(data.intake, viewer === 'client' ? getLang() : 'ja');
    const key = JSON.stringify([rows, canEdit]);
    el.style.display = rows.length ? '' : 'none';
    if (key === answersKey) return;
    answersKey = key;
    el.open = viewer === 'coordinator';
    el.querySelector('summary').textContent = tr('coord.intake.answers');
    el.querySelector('div').innerHTML = `<dl>${rows.map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v).replace(/\n/g, '<br>')}</dd>`).join('')}</dl>${canEdit ? `<button type="button" class="pm-btn-outline" style="font-size:12px;padding:6px 12px">${escapeHtml(tr('coord.intake.edit'))}</button>` : ''}`;
    const btn = el.querySelector('button');
    if (btn) btn.addEventListener('click', showIntake);
  }

  function render(data) {
    last = data;
    if (asking) return;
    const b = data.booking;
    layout();
    $('coord-title').textContent = b.assigned ? trf('coord.partner', { name: b.coordinator_name }) : tr('coord.partnerPending');
    if (viewer !== 'client') $('coord-title').textContent = `${b.customer_name || ''} 様 ・ ${b.assigned ? `担当：${b.coordinator_name}` : '担当：未定'}`;
    const date = `${b.booking_date} ${String(b.start_time).slice(0, 5)}〜`;
    $('coord-meta').textContent = `${tr('coord.title')} ・ ${date}${b.order_number ? ` ・ ${b.order_number}` : ''}`;

    const banner = $('coord-banner');
    const doneDate = b.done_at ? new Date(b.done_at).toLocaleDateString(viewer === 'client' && getLang() === 'en' ? 'en-US' : 'ja-JP', { timeZone: 'Asia/Tokyo' }) : '';
    const parts = [];
    if (b.done_at) parts.push(`<b style="color:oklch(0.4 0.12 155)">✓ ${escapeHtml(trf('coord.done', { date: doneDate }))}</b>`);
    if (viewer === 'ops') parts.push(escapeHtml(tr('coord.opsView')) + (data.stopped ? '・<b>チャット終了中</b>' : ''));
    else if (data.stopped) parts.push(escapeHtml(tr(viewer === 'client' ? 'coord.stopped' : 'coord.stoppedCoordinator')));
    else if (!data.open) parts.push(escapeHtml(tr('coord.closed')));
    else if (canAsk(data)) parts.push(`${escapeHtml(tr('coord.intake.invite'))}<br><button type="button" class="pm-btn pm-btn-primary" id="coord-ask" style="font-size:12px;padding:8px 16px;margin-top:6px">${escapeHtml(tr('coord.intake.start'))}</button>`);
    else if (viewer === 'client' && !b.done_at && !data.messages.some((m) => m.sender_role === 'coordinator')) parts.push(escapeHtml(tr(data.intake ? 'coord.guideAnswered' : 'coord.guide')));
    banner.innerHTML = parts.join('<br>');
    banner.style.display = parts.length ? '' : 'none';
    banner.style.background = b.done_at ? 'oklch(0.97 0.03 150)' : 'oklch(0.97 0.015 210)';
    banner.style.color = 'oklch(0.35 0.02 235)';
    const ask = $('coord-ask');
    if (ask) ask.addEventListener('click', showIntake);
    renderAnswers(data);

    $('coord-input-row').style.display = viewer !== 'ops' && data.open ? '' : 'none';

    const key = JSON.stringify(data.messages.map((m) => [m.id, !!m.image_url]));
    if (key === lastKey) return;
    lastKey = key;
    const mineRole = viewer === 'coordinator' ? 'coordinator' : 'client';
    if (!data.messages.length) {
      bodyEl.innerHTML = `<div class="pm-empty">${escapeHtml(tr('coord.empty'))}</div>`;
      return;
    }
    bodyEl.innerHTML = data.messages.map((m) => {
      const mine = viewer !== 'ops' && m.sender_role === mineRole;
      const who = mine ? tr('chat.you') : (m.sender_role === 'coordinator' ? tr('coord.coordinator') : tr('coord.client'));
      const img = m.has_image
        ? (m.image_url
          ? `<a href="${escapeHtml(m.image_url)}" target="_blank" rel="noopener"><img src="${escapeHtml(m.image_url)}" alt="" loading="lazy" style="display:block;max-width:100%;max-height:260px;border-radius:10px;${m.text ? 'margin-bottom:6px' : ''}"></a>`
          : `<div style="font-size:11px;opacity:.8">${escapeHtml(tr('coord.imageExpired'))}</div>`)
        : '';
      const text = m.text === COORD_INTAKE_MESSAGE ? escapeHtml(tr('coord.intake.sent')) : m.text ? escapeHtml(m.text).replace(/\n/g, '<br>') : '';
      return `<div class="pm-chat-row ${mine ? 'mine' : ''}">
        <div style="max-width:80%">
          <div class="pm-chat-bubble" style="max-width:none${m.has_image && !m.text ? ';padding:4px;background:#fff;border:1px solid var(--pm-border)' : ''}">${img}${text}</div>
          <div class="pm-chat-meta">${escapeHtml(who)} ・ ${timeLabel(m.created_at)}</div>
        </div>
      </div>`;
    }).join('');
    bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  async function refresh() {
    if (!bookingId) return;
    const id = bookingId;
    try {
      const data = await coordMessages(id, 'list');
      if (id === bookingId) render(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function post(extra) {
    if (!bookingId || busy) return false;
    busy = true;
    sendBtn.disabled = true;
    try {
      const data = await coordMessages(bookingId, 'send', extra);
      render(data);
      return true;
    } catch (err) {
      alert(err.message || tr('chat.sendFailed'));
      return false;
    } finally {
      busy = false;
      sendBtn.disabled = false;
    }
  }

  async function sendText() {
    const text = draftEl.value.trim();
    if (!text) return;
    draftEl.value = '';
    if (!(await post({ text }))) draftEl.value = text;
  }
  sendBtn.addEventListener('click', sendText);
  draftEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendText(); }
  });
  fileEl.addEventListener('change', async () => {
    const file = fileEl.files && fileEl.files[0];
    fileEl.value = '';
    if (!file) return;
    const photoBtn = $('coord-photo');
    photoBtn.style.opacity = '0.5';
    photoBtn.title = tr('coord.sendingPhoto');
    try {
      const image = await shrinkImage(file);
      await post({ image });
    } catch (err) {
      console.error(err);
      alert(tr('coord.photoFailed'));
    } finally {
      photoBtn.style.opacity = '';
      photoBtn.title = tr('coord.photo');
    }
  });

  return {
    // role：'client'（マイページ）| 'coordinator'（コーディネーターの画面）| 'ops'（運営画面。読むだけ）
    async open(id, role = 'client') {
      bookingId = id;
      viewer = role;
      lastKey = '';
      answersKey = '';
      last = null;
      asking = false;
      intake.close();
      layout();
      $('coord-answers').style.display = 'none';
      draftEl.value = '';
      draftEl.placeholder = tr('chat.placeholder');
      sendBtn.setAttribute('aria-label', tr('chat.send'));
      $('coord-close').setAttribute('aria-label', tr('chat.close'));
      $('coord-photo').title = tr('coord.photo');
      $('coord-photo').setAttribute('aria-label', tr('coord.photo'));
      $('coord-title').textContent = tr('coord.title');
      $('coord-meta').textContent = '';
      $('coord-banner').style.display = 'none';
      $('coord-input-row').style.display = 'none';
      bodyEl.innerHTML = `<div class="pm-loading">${escapeHtml(tr('chat.loading'))}</div>`;
      overlay.classList.add('is-open');
      try {
        const data = await coordMessages(id, 'list');
        if (id !== bookingId) return;
        render(data);
        if (canAsk(data) && !data.messages.some((m) => m.sender_role === 'client')) showIntake();
      } catch (err) {
        bodyEl.innerHTML = `<div class="pm-empty">${escapeHtml(err.message || tr('chat.loadFailed'))}</div>`;
        console.error(err);
        return;
      }
      if (timer) clearInterval(timer);
      timer = setInterval(() => { if (!document.hidden) refresh(); }, POLL_MS);
    },
    close,
  };
}
