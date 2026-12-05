// 「異性スタッフ写真セレクト」のカード（印刷・PDF保存用）。staff-pick.html?id=<予約ID>
// 予約を読めるのは、その予約のお客様・担当カメラマン・運営だけ（bookings の RLS）。
import '../i18n/mypage.js';
import { t } from '../i18n.js';
import { mountLayout } from '../layout.js';
import { getSession, getProfile } from '../auth.js';
import { getBooking } from '../repo.js';
import { parseStaffPick } from '../data.js';
import { staffPickCardHtml, enhanceStaffPickCard } from '../staffPick.js';

mountLayout();

function fail(text) {
  document.getElementById('pm-loading').style.display = 'none';
  const el = document.getElementById('sp-error');
  el.textContent = text;
  el.style.display = 'block';
}

(async () => {
  const id = new URLSearchParams(location.search).get('id');
  const session = await getSession();
  if (!session) { location.href = 'login.html?next=' + encodeURIComponent(location.href); return; }
  let booking = null;
  try { booking = id ? await getBooking(id) : null; } catch (err) { console.error(err); }
  if (!booking || !parseStaffPick(booking.staff_pick_note) || booking.status === 'canceled') { fail(t('sp.notFound')); return; }
  const profile = await getProfile().catch(() => null);
  const back = document.getElementById('sp-back');
  if (profile && profile.role === 'ops') { back.href = 'ops.html'; back.textContent = '← 運営画面へ'; } else back.textContent = t('sp.back');
  document.getElementById('sp-print').textContent = t('sp.print');
  document.getElementById('sp-print').addEventListener('click', () => window.print());
  document.getElementById('sp-hint').textContent = t('sp.printHint');
  const doc = document.getElementById('sp-doc');
  doc.innerHTML = staffPickCardHtml(booking);
  document.getElementById('pm-loading').style.display = 'none';
  document.getElementById('sp-wrap').style.display = 'block';
  enhanceStaffPickCard(doc, booking);
})();
