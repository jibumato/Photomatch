// 「異性スタッフ写真セレクト」のカード（おすすめ3枚と、いちばんのおすすめへのコメント）。
// マイページ（compact）と、印刷・PDF保存できるカードのページ（staff-pick.html）で使う。
// 中身は js/data.js の parseStaffPick。文言は js/i18n/mypage.js、見た目は css/components.css の .sp-*。
import './i18n/mypage.js';
import { t, tf, getLang } from './i18n.js';
import { parseStaffPick, staffPickStaffLabel, staffPickStaffLabelEn, isValidDeliveryUrl, isStaffPickPhotoUrl } from './data.js';
import { escapeHtml } from './util.js';

// ファイル名。写真のリンクがあれば、タップするとその写真が開くリンクにする。
const fileHtml = (x, style = '') => (isStaffPickPhotoUrl(x.url)
  ? `<a href="${escapeHtml(x.url)}" target="_blank" rel="noopener noreferrer" class="sp-link" style="${style}">${escapeHtml(x.file)} <span aria-hidden="true">↗</span></a>`
  : escapeHtml(x.file));

const staffText = (b) => (getLang() === 'en' ? staffPickStaffLabelEn(b.customer_gender) : staffPickStaffLabel(b.customer_gender));

export function staffPickCardHtml(b, { compact = false } = {}) {
  const pick = parseStaffPick(b && b.staff_pick_note);
  if (!pick) return '';
  if (pick.legacy) {
    return `<div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.35 0.02 235);background:var(--pm-bg-mint);border-radius:10px;padding:8px 12px;white-space:pre-wrap"><b>${t('mypage.staffPick')}</b>\n${escapeHtml(pick.legacy)}</div>`;
  }
  const best = pick.picks[pick.best] || pick.picks[0];
  const others = pick.picks.filter((_, i) => i !== pick.best);
  const date = String(b.staff_pick_at || '').slice(0, 10);

  if (compact) {
    return `<div style="margin-top:8px;border:1.5px solid oklch(0.88 0.05 210);border-radius:14px;padding:12px 14px;background:linear-gradient(180deg, oklch(0.985 0.012 210), #fff)">
      <div style="font:700 11px var(--pm-font-body);letter-spacing:0.06em;color:oklch(0.5 0.12 210)">${t('sp.eyebrow')}</div>
      <div style="font:700 13px var(--pm-font-body);color:oklch(0.28 0.02 240);margin-top:4px">★ ${fileHtml(best)}</div>
      <div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.38 0.02 235);margin-top:2px;white-space:pre-wrap">${escapeHtml(pick.comment.length > 90 ? `${pick.comment.slice(0, 90)}…` : pick.comment)}</div>
      <div style="font:11px var(--pm-font-body);color:var(--pm-text-3);margin-top:4px">${tf('sp.others', { files: others.map((x) => fileHtml(x)).join(' ・ ') })}</div>
      <a href="staff-pick.html?id=${encodeURIComponent(b.id)}" style="display:inline-block;margin-top:8px;font:700 12px var(--pm-font-body);color:oklch(0.45 0.14 210)">${t('sp.open')}</a>
    </div>`;
  }

  const folder = isValidDeliveryUrl(b.delivery_url) ? b.delivery_url : '';
  const row = (x, n) => `<div class="sp-row">
      <div class="sp-num">${n}</div>
      <div style="min-width:0">
        <div class="sp-file">${fileHtml(x)}</div>
        ${x.note ? `<div class="sp-note">${escapeHtml(x.note)}</div>` : ''}
      </div>
    </div>`;
  return `<div class="sp-card">
    <div class="sp-head">
      <div class="sp-eyebrow">${t('sp.eyebrow')}</div>
      <div class="sp-title">${t('sp.title')}</div>
      <div class="sp-sub">${tf('sp.by', { staff: escapeHtml(staffText(b)) })}${date ? ` ・ ${escapeHtml(date)}` : ''}</div>
    </div>
    <div class="sp-best">
      <div class="sp-badge">★ ${t('sp.best')}</div>
      <div class="sp-best-file">${fileHtml(best)}</div>
      ${best.note ? `<div class="sp-note" style="margin-top:2px">${escapeHtml(best.note)}</div>` : ''}
      <div class="sp-comment">${escapeHtml(pick.comment)}</div>
    </div>
    <div class="sp-others-title">${t('sp.othersTitle')}</div>
    ${others.map((x, i) => row(x, i + 2)).join('')}
    <div class="sp-tip">${t('sp.tip')}${pick.picks.some((x) => isStaffPickPhotoUrl(x.url)) ? `<br>${t('sp.tapHint')}` : ''}</div>
    ${folder ? `<a class="pm-btn pm-btn-primary sp-noprint" href="${escapeHtml(folder)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;text-decoration:none;margin-top:14px">${t('sp.folder')} ↗</a><div class="sp-printonly" style="font:10px var(--pm-font-body);color:#666;margin-top:10px;word-break:break-all">${t('sp.folderPrint')} ${escapeHtml(folder)}</div>` : ''}
    <div class="sp-foot">${b.order_number ? `${tf('sp.order', { n: escapeHtml(b.order_number) })} ・ ` : ''}PhotoMatch</div>
  </div>`;
}
