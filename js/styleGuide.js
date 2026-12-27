// 写真はトップの撮影例と共用。選択内容はこのページ内だけで扱う。
const styles = [
  {
    image: 'shot-hero-natural',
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
        <div aria-live="polite" aria-atomic="true">
          <b data-role></b>
          <h3></h3>
          <p data-reason></p>
          <b class="pm-style-caption">${en ? 'Show this note to your photographer' : 'カメラマンに見せる撮影メモ'}</b>
          <p data-memo></p>
        </div>
        <button type="button" class="pm-btn pm-btn-outline" aria-live="polite"></button>
        <a href="search.html" class="pm-btn pm-btn-primary">${en ? 'Find a photographer and check availability' : 'カメラマンを選んで空き枠を見る'}</a>
      </div>
    </div>
    <p class="pm-style-note">${en ? 'Photos are examples. Locations vary by area, season and time. Share your note with the photographer on the day.' : '写真はイメージです。撮影場所は地域・季節・時間帯によって変わります。メモは当日カメラマンにお見せください。'}</p>`;

  const result = root.querySelector('.pm-style-result');
  const memo = result.querySelector('[data-memo]');
  const copy = result.querySelector('button');
  function update() {
    const style = styles[root.querySelector('[name="pm-look"]:checked').value][lang];
    const photo = photos[root.querySelector('[name="pm-have"]:checked').value];
    const [title, request] = style[photo.type];
    const [, reason, intro] = photo[lang];
    result.querySelector('[data-role]').textContent = photo.type === 'main'
      ? (en ? 'Suggested main photo' : 'おすすめのメイン写真')
      : (en ? 'Suggested second photo' : 'おすすめのサブ写真');
    result.querySelector('h3').textContent = title;
    result.querySelector('[data-reason]').textContent = reason;
    memo.textContent = intro + (en ? ' ' : '') + request;
    copy.textContent = en ? 'Copy note' : '撮影メモをコピー';
  }
  root.addEventListener('change', () => {
    update();
    if (result.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      result.animate([{ opacity: .65, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 270 });
    }
  });
  copy.addEventListener('click', async () => {
    const text = memo.textContent;
    try {
      await navigator.clipboard.writeText(text);
      if (memo.textContent === text) copy.textContent = en ? '✓ Copied' : '✓ コピーしました';
    } catch {
      if (memo.textContent !== text) return;
      const selection = window.getSelection();
      selection.selectAllChildren(memo);
      copy.textContent = en ? 'Copy the selected text' : '選択した文章をコピーしてください';
    }
  });
  update();
  root.hidden = false;
}
