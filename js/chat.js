import { t, getLang } from './i18n.js';
import { jaText } from './i18n/mypage.js';
import { getMessages, sendMessage, subscribeToMessages, markRead, notifyNewMessage, retractMessage } from './repo.js';

// onClose: called after the modal closes (pages refresh their unread badges).
// The chat is shared with the photographer/ops screens, which stay Japanese:
// only the customer's side ('client') follows the visitor's language.
// メッセージ中の、このサイト自身のURL（例：カメラマンが送る「オプション追加」のリンク）だけをリンクにする。
// 外部のURLはリンクにしない（サイト外へ誘導する連絡は禁止のため）。text は escapeHtml 済み。
function linkifySiteUrls(html) {
  const origin = location.origin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return html.replace(new RegExp(`${origin}/[A-Za-z0-9._~/?#=&;%-]*`, 'g'),
    (url) => `<a href="${url}" style="color:inherit;font-weight:700;text-decoration:underline;word-break:break-all">${url}</a>`);
}

export function mountChatModal(container, { onClose } = {}) {
  container.innerHTML = `
  <div class="pm-modal-overlay" id="chat-overlay">
    <div class="pm-modal-backdrop" id="chat-backdrop"></div>
    <div class="pm-modal-sheet pm-chat-sheet">
      <div class="pm-modal-head">
        <div style="min-width:0">
          <div id="chat-partner" style="font:700 15px var(--pm-font-body);color:oklch(0.24 0.02 245)"></div>
          <div id="chat-meta" style="font:11px var(--pm-font-body);color:var(--pm-text-3)"></div>
        </div>
        <button class="pm-modal-close" id="chat-close" aria-label="${t('chat.close')}">×</button>
      </div>
      <div class="pm-chat-body" id="chat-body"></div>
      <div class="pm-chat-input-row">
        <textarea class="pm-chat-input" id="chat-draft" rows="1" placeholder="${t('chat.placeholder')}"></textarea>
        <button class="pm-chat-send" id="chat-send" aria-label="${t('chat.send')}">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
        </button>
      </div>
    </div>
  </div>`;

  const overlay = container.querySelector('#chat-overlay');
  const backdrop = container.querySelector('#chat-backdrop');
  const closeBtn = container.querySelector('#chat-close');
  const bodyEl = container.querySelector('#chat-body');
  const draftEl = container.querySelector('#chat-draft');
  const sendBtn = container.querySelector('#chat-send');
  const inputRow = container.querySelector('.pm-chat-input-row');
  const partnerEl = container.querySelector('#chat-partner');
  const metaEl = container.querySelector('#chat-meta');

  let bookingId = null;
  let role = 'client';
  const tr = (key) => (role === 'client' ? t(key) : jaText(key));
  const dot = () => (role === 'client' && getLang() === 'en' ? '·' : '・');
  let unsubscribe = null;

  function close() {
    const wasOpen = overlay.classList.contains('is-open');
    overlay.classList.remove('is-open');
    if (unsubscribe) { unsubscribe(); unsubscribe = null; }
    if (wasOpen && onClose) onClose();
  }
  backdrop.addEventListener('click', close);
  closeBtn.addEventListener('click', close);

  function timeLabel(iso) {
    const d = new Date(iso);
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function renderMessages(messages) {
    if (!messages.length) {
      bodyEl.innerHTML = `<div class="pm-empty">${tr('chat.empty')}</div>`;
      return;
    }
    bodyEl.innerHTML = messages.map((m) => {
      const mine = m.sender_role === role;
      const who = mine ? tr('chat.you') : (m.sender_role === 'pro' ? tr('chat.photographer') : tr('chat.client'));
      // 取り消せるのは、カメラマン本人（自分のメッセージ）と運営（すべて）。お客様は取り消せない。
      const canRetract = !m.deleted_at && (role === 'ops' || (role === 'pro' && m.sender_role === 'pro'));
      return `<div class="pm-chat-row ${mine ? 'mine' : ''}">
        <div style="max-width:80%">
          <div class="pm-chat-bubble${m.deleted_at ? ' retracted' : ''}">${m.deleted_at ? tr('chat.retracted') : linkifySiteUrls(escapeHtml(m.text))}</div>
          <div class="pm-chat-meta">${who} ${dot()} ${timeLabel(m.created_at)}${canRetract ? ` ${dot()} <button type="button" class="pm-chat-retract" data-id="${m.id}">${tr('chat.retract')}</button>` : ''}</div>
        </div>
      </div>`;
    }).join('');
    bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  let messages = [];

  async function send() {
    const text = draftEl.value.trim();
    if (!text || !bookingId) return;
    draftEl.value = '';
    try {
      await sendMessage(bookingId, role, text);
      await markRead(bookingId, role);
      notifyNewMessage(bookingId);
    } catch (err) {
      alert(tr('chat.sendFailed'));
      console.error(err);
    }
  }
  sendBtn.addEventListener('click', send);
  bodyEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('.pm-chat-retract');
    if (!btn) return;
    if (!confirm(tr('chat.retractConfirm'))) return;
    btn.disabled = true;
    try {
      await retractMessage(btn.dataset.id);
      messages = messages.map((m) => (m.id === btn.dataset.id ? { ...m, text: '', deleted_at: new Date().toISOString() } : m));
      renderMessages(messages);
    } catch (err) {
      btn.disabled = false;
      alert(tr('chat.retractFailed'));
      console.error(err);
    }
  });
  draftEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });

  return {
    async open(id, chatRole, partnerLabel, bookingLabel) {
      bookingId = id;
      role = chatRole;
      partnerEl.textContent = partnerLabel;
      const sep = ` ${dot()} `;
      metaEl.textContent = (chatRole === 'ops' ? tr('chat.opsView') : chatRole === 'client' ? tr('chat.withPhotographer') : tr('chat.withClient')) + sep + bookingLabel;
      inputRow.style.display = chatRole === 'ops' ? 'none' : '';
      draftEl.placeholder = tr('chat.placeholder');
      sendBtn.setAttribute('aria-label', tr('chat.send'));
      closeBtn.setAttribute('aria-label', tr('chat.close'));
      bodyEl.innerHTML = `<div class="pm-loading">${tr('chat.loading')}</div>`;
      overlay.classList.add('is-open');
      try {
        messages = await getMessages(id);
        renderMessages(messages);
        if (role !== 'ops') await markRead(id, role);
      } catch (err) {
        bodyEl.innerHTML = `<div class="pm-empty">${tr('chat.loadFailed')}</div>`;
        console.error(err);
      }
      if (unsubscribe) unsubscribe();
      unsubscribe = subscribeToMessages(id, (msg) => {
        messages = [...messages, msg];
        renderMessages(messages);
        if (overlay.classList.contains('is-open') && role !== 'ops') markRead(id, role);
      }, (msg) => {
        messages = messages.map((m) => (m.id === msg.id ? msg : m));
        renderMessages(messages);
      });
    },
    close,
  };
}
