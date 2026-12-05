// 「異性スタッフ写真セレクト」のカード（おすすめ3枚と、いちばんのおすすめへのコメント）。
// マイページ（compact）と、印刷・PDF保存できるカードのページ（staff-pick.html）で使う。
// 中身は js/data.js の parseStaffPick。文言は js/i18n/mypage.js、見た目は css/components.css の .sp-*。
import './i18n/mypage.js';
import { t, tf, getLang } from './i18n.js';
import { parseStaffPick, staffPickStaffLabel, staffPickStaffLabelEn, isValidDeliveryUrl, isStaffPickPhotoUrl, staffPickThumbUrl } from './data.js';
import { escapeHtml } from './util.js';

// ファイル名。写真のリンクがあれば、タップするとその写真が開くリンクにする。
const fileHtml = (x, style = '') => (isStaffPickPhotoUrl(x.url)
  ? `<a href="${escapeHtml(x.url)}" target="_blank" rel="noopener noreferrer" class="sp-link" style="${style}">${escapeHtml(x.file)} <span aria-hidden="true">↗</span></a>`
  : escapeHtml(x.file));

// 写真のサムネイル（Googleドライブ）。タップするとその写真が開く。読み込めなければ枠ごと消え、ファイル名だけの表示になる。
const thumbHtml = (x, cls, width) => {
  const src = staffPickThumbUrl(x.url, width);
  if (!src) return '';
  return `<a class="sp-thumb ${cls}" href="${escapeHtml(x.url)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(src)}" alt="${escapeHtml(x.file)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></a>`;
};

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
      ${pick.picks.some((x) => staffPickThumbUrl(x.url)) ? `<div class="sp-mini">${[best, ...others].map((x, i) => `<div class="sp-mini-item${i === 0 ? ' is-best' : ''}">${thumbHtml(x, 'sp-thumb-mini', 300)}${i === 0 ? '<span class="sp-mini-star">★</span>' : ''}</div>`).join('')}</div>` : ''}
      <div style="font:700 13px var(--pm-font-body);color:oklch(0.28 0.02 240);margin-top:4px">★ ${fileHtml(best)}</div>
      <div style="font:12px/1.7 var(--pm-font-body);color:oklch(0.38 0.02 235);margin-top:2px;white-space:pre-wrap">${escapeHtml(pick.comment.length > 90 ? `${pick.comment.slice(0, 90)}…` : pick.comment)}</div>
      <div style="font:11px var(--pm-font-body);color:var(--pm-text-3);margin-top:4px">${tf('sp.others', { files: others.map((x) => fileHtml(x)).join(' ・ ') })}</div>
      <a href="staff-pick.html?id=${encodeURIComponent(b.id)}" style="display:inline-block;margin-top:8px;font:700 12px var(--pm-font-body);color:oklch(0.45 0.14 210)">${t('sp.open')}</a>
    </div>`;
  }

  const folder = isValidDeliveryUrl(b.delivery_url) ? b.delivery_url : '';
  // 表示する順番：いちばん → ほかの2枚（拡大ビューアの「1 / 3」もこの順）。
  const ordered = [best, ...others];
  const hasPhotos = ordered.some((x) => staffPickThumbUrl(x.url));
  // 写真の枠。読み込み中はシマー、読み込めたら .is-loaded（ぼかしからくっきり）、失敗したら .is-broken（枠ごと隠す）。
  const photo = (x, i, cls, width) => {
    const src = staffPickThumbUrl(x.url, width);
    if (!src) return '';
    return `<a class="sp-photo ${cls}" data-thumb data-idx="${i}" href="${escapeHtml(x.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(x.file)}">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(x.file)}" loading="${i === 0 ? 'eager' : 'lazy'}" referrerpolicy="no-referrer"
          onload="this.closest('[data-thumb]').classList.add('is-loaded')" onerror="this.closest('[data-thumb]').classList.add('is-broken')">
      </a>`;
  };
  const sparkles = '<span class="sp-spark s1" aria-hidden="true">✦</span><span class="sp-spark s2" aria-hidden="true">✦</span><span class="sp-spark s3" aria-hidden="true">✧</span>';
  const other = (x, n) => `<div class="sp-tile sp-reveal" style="--i:${n}">
      ${photo(x, n - 1, 'sp-photo-tile', 600)}
      <div class="sp-tile-body">
        <span class="sp-num">${n}</span>
        <div style="min-width:0">
          <div class="sp-file">${fileHtml(x)}</div>
          ${x.note ? `<div class="sp-note">${escapeHtml(x.note)}</div>` : ''}
        </div>
      </div>
    </div>`;
  // アプリのプロフィールでの使い方（メイン1枚＋サブ2枚）。写真が1枚もなければ出さない。
  const phoneImg = (x, cls) => {
    const src = staffPickThumbUrl(x.url, 400);
    return `<div class="${cls}" data-thumb>${src ? `<img src="${escapeHtml(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" onload="this.parentNode.classList.add('is-loaded')" onerror="this.parentNode.classList.add('is-broken')">` : ''}</div>`;
  };
  const howto = hasPhotos ? `<div class="sp-howto sp-reveal" style="--i:1">
      <div class="sp-phone" aria-hidden="true">
        <div class="sp-phone-notch"></div>
        <div class="sp-phone-screen">
          ${phoneImg(best, 'sp-phone-main')}
          <span class="sp-phone-tag">${t('sp.main')}</span>
          <div class="sp-phone-subs">${others.map((x) => phoneImg(x, 'sp-phone-sub')).join('')}</div>
          <div class="sp-phone-lines"><i></i><i></i><i></i></div>
        </div>
      </div>
      <div class="sp-howto-text">
        <div class="sp-howto-title">${t('sp.howtoTitle')}</div>
        <div class="sp-howto-step"><span class="sp-step-dot is-main">★</span><span>${t('sp.howtoMain')}</span></div>
        <div class="sp-howto-step"><span class="sp-step-dot">2</span><span>${t('sp.howtoSub')}</span></div>
      </div>
    </div>` : `<div class="sp-tip sp-reveal">${t('sp.tip')}</div>`;

  return `<article class="sp-card${hasPhotos ? ' has-photos' : ''}">
    <div class="sp-bg" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="sp-head sp-reveal">
      <div class="sp-eyebrow">${t('sp.eyebrow')}</div>
      <div class="sp-title">${t('sp.title')}</div>
      <div class="sp-sub">${tf('sp.by', { staff: escapeHtml(staffText(b)) })}${date ? ` ・ ${escapeHtml(date)}` : ''}</div>
    </div>
    <div class="sp-best sp-reveal" style="--i:1">
      <div class="sp-badge">★ ${t('sp.best')}</div>
      ${staffPickThumbUrl(best.url) ? `<figure class="sp-polaroid">${photo(best, 0, 'sp-photo-best', 1000)}${sparkles}</figure>` : ''}
      <div class="sp-best-file">${fileHtml(best)}</div>
      ${best.note ? `<div class="sp-chip">${escapeHtml(best.note)}</div>` : ''}
      <blockquote class="sp-comment">${escapeHtml(pick.comment)}</blockquote>
    </div>
    <div class="sp-others-title sp-reveal">${t('sp.othersTitle')}</div>
    <div class="sp-tiles">${others.map((x, i) => other(x, i + 2)).join('')}</div>
    ${howto}
    ${hasPhotos ? `<div class="sp-taphint sp-noprint sp-reveal">${t('sp.tapHint')}</div>` : (pick.picks.some((x) => isStaffPickPhotoUrl(x.url)) ? `<div class="sp-taphint sp-noprint">${t('sp.tapHintFile')}</div>` : '')}
    ${folder ? `<div class="sp-actions sp-noprint sp-reveal"><a class="pm-btn pm-btn-primary sp-folder" href="${escapeHtml(folder)}" target="_blank" rel="noopener noreferrer">${t('sp.folder')} ↗</a></div><div class="sp-printonly" style="font:10px var(--pm-font-body);color:#666;margin-top:10px;word-break:break-all">${t('sp.folderPrint')} ${escapeHtml(folder)}</div>` : ''}
    <div class="sp-foot">${b.order_number ? `${tf('sp.order', { n: escapeHtml(b.order_number) })} ・ ` : ''}PhotoMatch</div>
  </article>`;
}

// カードのページ（staff-pick.html）だけで使う動き：スクロールで順番に表示、ベスト写真の傾き、
// 写真をタップすると拡大ビューア（左右の切り替え・スワイプ・Esc）。動きを減らす設定では動きだけ止める。
export function enhanceStaffPickCard(root, b) {
  const card = root.querySelector('.sp-card');
  const pick = parseStaffPick(b && b.staff_pick_note);
  if (!card || !pick || pick.legacy) return;
  const best = pick.picks[pick.best] || pick.picks[0];
  const ordered = [best, ...pick.picks.filter((_, i) => i !== pick.best)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduce && 'IntersectionObserver' in window) {
    card.classList.add('sp-live');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    card.querySelectorAll('.sp-reveal').forEach((el) => io.observe(el));
    // 印刷のときは全部見せる。
    window.addEventListener('beforeprint', () => card.querySelectorAll('.sp-reveal').forEach((el) => el.classList.add('is-in')));
    const polaroid = card.querySelector('.sp-polaroid');
    if (polaroid && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      polaroid.addEventListener('pointermove', (e) => {
        const r = polaroid.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        polaroid.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
        polaroid.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
      });
      polaroid.addEventListener('pointerleave', () => { polaroid.style.removeProperty('--rx'); polaroid.style.removeProperty('--ry'); });
    }
  }

  // 拡大ビューア
  const lb = document.createElement('div');
  lb.className = 'sp-lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = `<div class="sp-lb-backdrop"></div>
    <figure class="sp-lb-figure"><div class="sp-lb-imgwrap" data-thumb><img alt=""></div>
      <figcaption><div class="sp-lb-count"></div><div class="sp-lb-file"></div><div class="sp-lb-note"></div>
        <a class="sp-lb-open" target="_blank" rel="noopener noreferrer">${t('sp.openDrive')} ↗</a></figcaption></figure>
    <button type="button" class="sp-lb-btn sp-lb-close" aria-label="${t('sp.close')}">×</button>
    <button type="button" class="sp-lb-btn sp-lb-prev" aria-label="${t('sp.prev')}">‹</button>
    <button type="button" class="sp-lb-btn sp-lb-next" aria-label="${t('sp.next')}">›</button>`;
  document.body.appendChild(lb);
  const img = lb.querySelector('img');
  const wrap = lb.querySelector('.sp-lb-imgwrap');
  let cur = 0;
  let lastFocus = null;
  const show = (i) => {
    cur = (i + ordered.length) % ordered.length;
    const x = ordered[cur];
    wrap.classList.remove('is-loaded', 'is-broken');
    img.onload = () => wrap.classList.add('is-loaded');
    img.onerror = () => wrap.classList.add('is-broken');
    img.referrerPolicy = 'no-referrer';
    img.src = staffPickThumbUrl(x.url, 1600) || '';
    img.alt = x.file;
    lb.querySelector('.sp-lb-count').textContent = `${cur === 0 ? `★ ${t('sp.best')} ・ ` : ''}${cur + 1} / ${ordered.length}`;
    lb.querySelector('.sp-lb-file').textContent = x.file;
    lb.querySelector('.sp-lb-note').textContent = x.note || '';
    const open = lb.querySelector('.sp-lb-open');
    if (isStaffPickPhotoUrl(x.url)) { open.href = x.url; open.style.display = ''; } else open.style.display = 'none';
  };
  const openLb = (i) => { lastFocus = document.activeElement; show(i); lb.classList.add('is-open'); document.body.style.overflow = 'hidden'; lb.querySelector('.sp-lb-close').focus(); };
  const closeLb = () => { lb.classList.remove('is-open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
  card.querySelectorAll('.sp-photo').forEach((a) => a.addEventListener('click', (e) => {
    if (a.classList.contains('is-broken')) return; // 写真が出ないときは Googleドライブへ
    e.preventDefault();
    openLb(Number(a.dataset.idx) || 0);
  }));
  lb.querySelector('.sp-lb-backdrop').addEventListener('click', closeLb);
  lb.querySelector('.sp-lb-close').addEventListener('click', closeLb);
  lb.querySelector('.sp-lb-prev').addEventListener('click', () => show(cur - 1));
  lb.querySelector('.sp-lb-next').addEventListener('click', () => show(cur + 1));
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  let startX = null;
  lb.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (startX == null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    startX = null;
  });
}
