// 写真はトップの撮影例と共用。選択内容はこのページ内だけで扱う。
const styles = [
  {
    image: 'shot-hero-natural',
    theme: 'park',
    ja: {
      label: '親しみやすい',
      main: ['会話の途中で、ふっと笑った一枚', '昼の自然光で、話しながら笑った瞬間を胸から上で撮ってください。'],
      sub: ['飲み物を片手に歩く、休日の一枚', '昼の屋外で、飲み物を持って歩く姿を靴まで入れて撮ってください。'],
    },
    en: {
      label: 'Friendly',
      main: ['A candid smile mid-conversation', 'Please take a chest-up portrait in daylight as I smile while we chat.'],
      sub: ['A relaxed weekend walk', 'Please take a full-length shot of me walking outdoors in daylight with a drink in hand.'],
    },
  },
  {
    image: 'shot-natural-snap',
    theme: 'formal',
    ja: {
      label: '誠実',
      main: ['目線を合わせて、やわらかな笑顔に', 'ジャケット姿で、肩の力を抜いて軽く笑ったところを正面から胸まで入れて撮ってください。'],
      sub: ['きれいめな服装で、街を歩く一枚', 'ジャケット姿で歩いているところを、少し斜め前から全身が入るように撮ってください。'],
    },
    en: {
      label: 'Sincere',
      main: ['A gentle smile and direct eye contact', 'Please take a chest-up portrait of me in a blazer, facing the camera with relaxed shoulders and a soft smile.'],
      sub: ['A smart look on a city walk', 'Please take a full-length shot of me walking in a blazer, from a slight angle in front.'],
    },
  },
  {
    image: 'shot-hero-night',
    theme: 'night',
    ja: {
      label: '大人っぽい',
      main: ['街の明かりを背景に、顔は明るく', '夕方以降、顔に光が当たる場所で、カメラに向かって微笑む姿を胸から上で撮ってください。'],
      sub: ['夜の街で、視線を外した一枚', '夜の街の明かりを背景に、ふと横を向いた姿を少し引いて撮ってください。'],
    },
    en: {
      label: 'Refined',
      main: ['A softly lit portrait against city lights', 'Please take a chest-up evening portrait with light on my face as I smile at the camera.'],
      sub: ['A glance away against city lights', 'Please take a wider shot as I glance to the side, with city lights behind me at night.'],
    },
  },
];

const photos = [
  {
    type: 'main',
    ja: ['自撮りが<br>ほとんど', '自撮りと違う距離から撮ると、表情と服の雰囲気を一緒に見せられます。', '自撮りに代わるメイン写真がほしいです。'],
    en: ['Mostly selfies', 'Stepping back a little puts your expression and outfit in the same frame.', 'I’d like a main photo to replace my selfie.'],
  },
  {
    type: 'sub',
    ja: ['顔が分かる<br>写真はある', '顔が分かる一枚と並べて、服装や休日の雰囲気も伝えましょう。', '顔写真と並べるサブ写真がほしいです。'],
    en: ['A clear face photo', 'Pair your portrait with a glimpse of your style or how you spend a day off.', 'I’d like a second photo to go with my portrait.'],
  },
  {
    type: 'main',
    ja: ['全身の写真<br>はある', '全身写真では小さく見える目元と笑顔を、最初の一枚で見せましょう。', '全身写真の前に載せるメイン写真がほしいです。'],
    en: ['A full-length photo', 'Lead with a closer view of your eyes and smile to complement your full-length shot.', 'I’d like a lead portrait to pair with my full-length shot.'],
  },
];

function choices(name, labels, images) {
  return labels.map((label, i) => `
    <label>
      <input class="pm-visually-hidden" type="radio" name="${name}" value="${i}" ${i === 0 ? 'checked' : ''}>
      <span class="pm-style-option">
        ${images ? `<img loading="lazy" src="assets/${images[i]}.webp" alt="">` : ''}
        <span>${label}</span>
      </span>
    </label>`).join('');
}

export function mountStyleGuide(root, en) {
  if (!root) return;
  const lang = en ? 'en' : 'ja';
  root.innerHTML = `
    <div class="pm-eyebrow">${en ? 'Men’s photo guide' : '男性向け 撮影スタイル診断'}</div>
    <h2 class="pm-section-title" id="pm-style-heading">${en ? 'What photo should you take next?' : '次に撮るなら、どんな一枚？'}</h2>
    <p class="pm-section-sub">${en ? 'Choose two answers to create a note for your photographer. No upload needed.' : '写真のアップロードは不要。2つ選ぶと撮影メモができます。'}</p>
    <div class="pm-style-panel">
      <div>
        <fieldset>
          <legend><b>01</b>${en ? 'How would you like to come across?' : 'どんな印象を伝えたいですか？'}</legend>
          <div class="pm-style-options">${choices('pm-look', styles.map(s => s[lang].label), styles.map(s => s.image))}</div>
        </fieldset>
        <fieldset>
          <legend><b>02</b>${en ? 'What photos do you already have?' : '今ある写真に近いのは？'}</legend>
          <div class="pm-style-options">${choices('pm-have', photos.map(p => p[lang][0]))}</div>
        </fieldset>
      </div>
      <div class="pm-style-result">
        <div class="pm-style-summary" aria-live="polite" aria-atomic="true">
          <div class="pm-style-head">
            <div>
              <div class="pm-style-badge">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5h4L9 4h6l2 2.5h4a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg>
                <b data-role></b>
              </div>
              <h3></h3>
              <div class="pm-style-details">
                <span data-impression></span>
                <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><circle cx="12" cy="10" r="3"/><path d="M7 18a5 5 0 0 1 10 0"/></svg><span data-frame></span></span>
              </div>
            </div>
            <div class="pm-style-print" aria-hidden="true">
              <div><img loading="lazy" alt=""></div>
              <svg viewBox="0 0 38 36"><path fill="#ffb641" d="M14 0Q15 13 28 15Q15 17 14 30Q12 17 0 15Q12 13 14 0"/><path fill="currentColor" d="M30 18Q31 25 38 26Q31 27 30 35Q29 27 22 26Q29 25 30 18"/></svg>
            </div>
          </div>
          <p data-reason></p>
        </div>
        <div class="pm-style-paper">
          <b class="pm-style-caption">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M8 16l4-1L22 5l-3-3L9 12Z M16 5l3 3"/></svg>
            ${en ? 'Note for your photographer' : 'カメラマンに見せる撮影メモ'}
          </b>
          <p data-memo></p>
          <button type="button" class="pm-btn" aria-live="polite">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2"/></svg>
            <span></span>
          </button>
        </div>
        <a href="search.html" class="pm-btn pm-btn-primary">${en ? 'Find a photographer and check availability' : 'カメラマンを選んで空き枠を見る'}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
        </a>
      </div>
    </div>
    <p class="pm-style-note">${en ? 'Photos are examples. Locations vary by area, season and time. Share your note with the photographer on the day.' : '写真はイメージです。撮影場所は地域・季節・時間帯によって変わります。メモは当日カメラマンにお見せください。'}</p>`;

  const result = root.querySelector('.pm-style-result');
  const memo = result.querySelector('[data-memo]');
  const copy = result.querySelector('button');
  const copyLabel = copy.querySelector('span');
  const summary = result.querySelector('.pm-style-summary');
  function update() {
    const look = styles[root.querySelector('[name="pm-look"]:checked').value];
    const style = look[lang];
    const photo = photos[root.querySelector('[name="pm-have"]:checked').value];
    const [title, request] = style[photo.type];
    const [, reason, intro] = photo[lang];
    result.dataset.theme = look.theme;
    result.dataset.shot = photo.type;
    result.querySelector('.pm-style-print img').src = `assets/${look.image}.webp`;
    result.querySelector('[data-impression]').textContent = style.label;
    result.querySelector('[data-frame]').textContent = photo.type === 'main'
      ? (en ? 'Chest up' : '胸から上')
      : look.theme === 'night' ? (en ? 'Wider shot' : '引きの構図') : (en ? 'Full length' : '全身');
    result.querySelector('[data-role]').textContent = photo.type === 'main'
      ? (en ? 'Suggested main photo' : 'おすすめのメイン写真')
      : (en ? 'Suggested second photo' : 'おすすめのサブ写真');
    result.querySelector('h3').textContent = title;
    result.querySelector('[data-reason]').textContent = reason;
    memo.textContent = intro + (en ? ' ' : '') + request;
    copyLabel.textContent = en ? 'Copy note' : '撮影メモをコピー';
  }
  root.addEventListener('change', () => {
    update();
    if (summary.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      summary.animate([{ opacity: .6, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    }
  });
  copy.addEventListener('click', async () => {
    const text = memo.textContent;
    try {
      await navigator.clipboard.writeText(text);
      if (memo.textContent === text) copyLabel.textContent = en ? '✓ Copied' : '✓ コピーしました';
    } catch {
      if (memo.textContent !== text) return;
      const selection = window.getSelection();
      selection.selectAllChildren(memo);
      copyLabel.textContent = en ? 'Copy the selected text' : '選択した文章をコピーしてください';
    }
  });
  update();
  root.hidden = false;
}
