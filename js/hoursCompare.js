// 料金比較の「撮影できる時間帯」（js/topSections.js の priceChartHtml が書き出す .pm-vshours）の動き。
// つまみで「撮りたい時間」を選ぶと、各社が時間内か時間外かをその場で表示する。
// 初めて画面に入ったときに一度だけ、朝6時から自動で動いて見せる（触ったらすぐ止まる）。
// 動きを減らす設定では自動では動かさない。文言は書き出した HTML の data-* を使う（ページの言語に合わせるため）。
export function initHoursCompare(root = document) {
  const box = root.querySelector('.pm-vshours');
  if (!box || box.dataset.ready) return;
  box.dataset.ready = '1';
  const range = box.querySelector('input[type="range"]');
  const label = box.querySelector('.pm-vshours-time');
  const rows = [...box.querySelectorAll('.pm-vshours-row[data-from]')];
  const [open, close] = [Number(box.dataset.open), Number(box.dataset.close)];
  const timeText = (h) => box.dataset.time.replace('{h}', h);

  // pos：つまみの位置（自動で動く間は小数）。表示する時刻は整数。
  const show = (pos) => {
    const h = Math.floor(pos + 1e-6);
    box.style.setProperty('--at', `${((pos - open) / (close - open)) * 100}%`);
    box.dataset.sky = h < 9 ? 'dawn' : h < 17 ? 'day' : 'night';
    label.textContent = timeText(h);
    range.setAttribute('aria-valuetext', timeText(h));
    rows.forEach((row) => {
      const inside = h >= Number(row.dataset.from) && h < Number(row.dataset.to);
      if (row.classList.contains('is-out') !== inside) return;
      row.classList.toggle('is-out', !inside);
      row.querySelector('.pm-vshours-state').textContent = inside ? box.dataset.in : box.dataset.out;
    });
  };

  let raf = 0;
  let timer = 0;
  let io = null;
  const settled = Number(range.value);
  const stop = () => {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    io?.disconnect();
    box.classList.remove('is-auto');
    range.step = '1'; // 自動で動く間だけ細かい目盛りにしているので戻す
  };
  range.addEventListener('input', () => { stop(); show(Number(range.value)); });
  ['pointerdown', 'keydown', 'focus'].forEach((type) => range.addEventListener(type, () => {
    if (!box.classList.contains('is-auto')) return;
    stop();
    show(Number(range.value));
  }));

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // 料金のグラフ（約3秒）と同時に画面に入ったときは、その動きが終わってから始める。
  const chart = box.closest('.pm-price-chart');
  let chartAt = 0;
  const chartIo = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    chartIo.disconnect();
    chartAt = performance.now();
  }, { rootMargin: '0px 0px -8% 0px' });
  if (chart) chartIo.observe(chart);

  io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    box.classList.add('is-auto');
    show(open);
    range.step = '0.01';
    range.value = String(open);
    timer = setTimeout(() => {
      const start = performance.now();
      const dur = 3600;
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
        const pos = open + (settled - open) * eased;
        if (p < 1) {
          range.value = pos.toFixed(2);
          show(pos);
          raf = requestAnimationFrame(tick);
        } else {
          stop();
          range.value = String(settled);
          show(settled);
        }
      };
      raf = requestAnimationFrame(tick);
    }, Math.max(700, chartAt + 3200 - performance.now()));
  }, { threshold: 0.6 });
  io.observe(box);
}
