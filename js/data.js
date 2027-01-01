// Static marketing / reference content shared across pages.
// Ported from design_handoff_photomatch/PhotoMatch.dc.html sample data.

// labelEn/descEn are additive display-only translations for the English
// toggle — .label itself must stay untouched: functions/api/checkout/
// create-session.js (server-side) matches booking requests against it.
export const AREAS = [
  { key: 'nagoya', label: '名古屋エリア', labelEn: 'Nagoya Area', desc: '栄・名駅など都心のロケーション', descEn: 'Central locations like Sakae and Nagoya Station', lat: 35.1706, lon: 136.9086 },
  { key: 'gifu', label: '岐阜エリア', labelEn: 'Gifu Area', desc: '長良川や街並みを背景に', descEn: 'Scenic backdrops along the Nagara River', lat: 35.4233, lon: 136.7606 },
];

// 担当カメラマンがいないため、一宮は対応エリアから外している。再開するときは、
// AREAS と MEETING_POINTS に一宮を戻し、HIDDEN_AREAS から外す。
// HIDDEN_AREAS のエリアを担当エリアにしているカメラマンは、検索一覧に出さない。
export const HIDDEN_AREAS = ['一宮エリア'];

// Googleビジネスプロフィールの「口コミを書く」リンク（GBP の管理画面の「口コミを依頼」で出る g.page/r/… の URL）。
// 空のあいだは出さない。入れると、納品メールと、サイトで口コミを投稿した直後の案内に出る。
// 星の数などで出し分けない（評価のよい人だけに頼むのは Google のポリシー違反になるため）。
export const GOOGLE_REVIEW_URL = 'https://g.page/r/CbXv7zdznENsECE/review';
// Googleビジネスプロフィール（Googleマップの PhotoMatch のページ）。フッターのリンクと、構造化データの sameAs に使う。
export const GOOGLE_BUSINESS_URL = 'https://g.page/r/CbXv7zdznENsECE';

// 予約で選べる撮影エリア。カメラマンの担当エリア（photographers.area）だけに絞る。
// 担当エリアが AREAS にない（未設定など）ときは、予約できなくならないよう全エリアを返す。
export function areasFor(photographerArea) {
  const own = AREAS.filter((a) => a.label === photographerArea);
  return own.length ? own : AREAS;
}

// 「撮影後マッチング数UP ◯%」は、モニター企画で実データを取得するまで掲出しない。
// 効果を数値で断定する表示は、景品表示法上、根拠資料の提出を求められうるため
// （不実証広告規制）。実証後に「※モニター◯名の実績」等の注記付きで戻す。
// 平均評価は、実際のレビューが集まるまで掲出しない（以前の「4.8」はダミーだった）。
export const STATS = [
  // 名古屋と岐阜の合計（2026年12月に 350+ → 400+ に更新）。
  { value: '400+', label: '名古屋・岐阜エリア撮影実績', labelEn: 'Shoots completed in Nagoya & Gifu' },
];

// 実在のお客様の声だけを入れる。空の間は、トップの「お客様の声」欄ごと
// 非表示になる（以前入っていた3件はダミーだったため削除した）。形式:
// { comment, commentEn, name?, nameEn?, starsLabel?: '★★★★★',
//   before?: { src, alt, altEn }, after?: { src, alt, altEn },
//   badge?, badgeEn? }  ← badge はアフター写真の右下に貼るステッカー（例：「いいねUP！👍」）
// name・starsLabel は、お客様からいただいたものがある場合だけ入れる（作らない）。
// before/after の写真は、お客様に掲載の許可をいただいたものだけを使う。
// area?: 'nagoya' | 'gifu' … 撮影したエリアが分かっている声だけに付ける（エリア別ページで先に出す）。
export const TESTIMONIALS = [
  {
    before: { src: 'assets/voice-02-before-v2.webp', alt: '撮影前：自宅の鏡で撮った自撮り写真', altEn: 'Before: a mirror selfie taken at home' },
    after: { src: 'assets/voice-02-after.webp', alt: '撮影後：栄の中部電力 MIRAI TOWER の前で撮影した全身写真', altEn: 'After: a full-body shot in front of Chubu Electric Power MIRAI TOWER in Sakae' },
    comment: '撮影前は1人も会えなくて諦めかけてましたが、撮影後はマッチ数20倍で無事彼女できました！',
    commentEn: "Before the shoot I couldn't get a single date and was about to give up. Afterwards my matches went up 20x, and I found a girlfriend!",
    badge: 'マッチ数20倍！👍',
    badgeEn: '20x more matches! 👍',
    area: 'nagoya', // 栄（中部電力 MIRAI TOWER の前）で撮影
    // トップのファーストビューで見せる順（小さいほど先。書いていないものは最後）。
    heroRank: 3,
    // ファーストビューのビフォーアフターの左上に出す、撮影した場所（PC では後ろに「で撮影」が付く）。
    place: '栄・MIRAI TOWER前',
    placeEn: 'MIRAI TOWER, Sakae',
    // 結果（マッチ数）に触れる声なので、個人の感想である旨を添える。
    note: '※個人の感想です。結果には個人差があります。',
    noteEn: '* Individual experience. Results vary.',
  },
  {
    before: { src: 'assets/voice-01-before.webp', alt: '撮影前：ご自身で撮った自撮り写真', altEn: 'Before: a selfie taken by the customer' },
    after: { src: 'assets/voice-01-after.webp', alt: '撮影後：カフェで撮影したプロフィール写真', altEn: 'After: a profile photo shot at a café' },
    comment: '自分では気づかなかった魅力を引き出してもらえました！プロフィール写真を変える良いきっかけになりました。',
    commentEn: 'They brought out a side of me I had never noticed myself! It was a great push to finally update my profile photos.',
    badge: 'いいねUP！👍',
    badgeEn: 'More likes! 👍',
    // トップのファーストビューで見せる順（小さいほど先。書いていないものは最後）。
    heroRank: 2,
    // ファーストビューのビフォーアフターの左上に出す、撮影した場所（PC では後ろに「で撮影」が付く）。
    place: 'カフェ',
    placeEn: 'Café',
  },
  {
    before: { src: 'assets/voice-03-before.webp', alt: '撮影前：自宅で撮った自撮り写真', altEn: 'Before: a selfie taken at home' },
    after: { src: 'assets/voice-03-after.webp', alt: '撮影後：木々のある公園で撮影したスーツ姿の写真', altEn: 'After: a portrait in a suit, shot in a leafy park' },
    comment: '自撮りでは真顔ばかりでしたが、話しながら撮ってもらううちに自然と笑えていました。スーツ姿の写真で、誠実な印象のプロフィールになりました。',
    commentEn: 'My selfies were all straight-faced, but chatting during the shoot had me smiling naturally. The suit photos gave my profile a sincere, trustworthy look.',
    badge: '笑顔が自然に！😊',
    badgeEn: 'A natural smile! 😊',
    heroRank: 1,
    // ファーストビューのビフォーアフターの左上に出す、撮影した場所（PC では後ろに「で撮影」が付く）。
    place: '公園',
    placeEn: 'Park',
  },
];

export const TARGET_PAINS = [
  'いいねは来るのに、マッチしてもすぐ途切れる',
  '自撮りしかなくて、プロフィールに載せる写真がない',
  '友達に撮ってもらった写真、なんか決まらない',
];

// Parallel English array (same order/length as TARGET_PAINS) — plain
// strings don't have anywhere to hang an additive *En field.
export const TARGET_PAINS_EN = [
  'The likes come in, but matches fizzle out right away',
  "All I've got are selfies — nothing good enough for my profile",
  "The photo a friend took just doesn't quite land",
];

// FOR YOU：お悩み（TARGET_PAINS）ごとの「こう変わる」（同じ順番・同じ件数）。
export const TARGET_PAIN_FIXES = [
  '「会ってみたい」と思われる、自然な笑顔の一枚に',
  'メインもサブも、45分の撮影でまとめてそろう',
  '表情もポーズも、プロがリードするから安心',
];
export const TARGET_PAIN_FIXES_EN = [
  'A natural, smiling photo that makes people want to meet you',
  'Main and sub photos, all done in one 45-minute shoot',
  'A pro guides your expression and pose, so you can relax',
];

export const SUPPORTED_APPS = ['Pairs', 'with', 'Omiai', 'タップル', 'Tinder', 'Bumble', '東カレデート', 'D³'];
// Display-only romanizations for the two Japanese-only app names above,
// used when English is selected (falls back to the original for anything
// not listed here, e.g. if a new Japanese-only app is added later).
export const SUPPORTED_APPS_EN = { 'タップル': 'Tapple', '東カレデート': 'TokyoCalendarDate' };

export const HOW_IT_WORKS = [
  {
    step: '01',
    flow: '予約', flowEn: 'Book', flowSub: '空き枠をタップ', flowSubEn: 'Tap a free slot', // トップのタイムライン用の短い言葉
    title: '空き枠を選んで予約', titleEn: 'Pick a Time & Book',
    desc: 'カメラマンとプランを選び、カレンダーから希望の時間をタップするだけ。決済まで完了してその場で予約が確定します。',
    descEn: 'Choose a photographer and plan, then tap a time on the calendar. Pay on the spot and your booking is confirmed instantly.',
    note: '天気予報つきカレンダーで、3日後〜30日先まで選べます',
    noteEn: 'The calendar shows the forecast and lets you book 3 to 30 days out',
    img: 'assets/how-it-works-01-booking.webp',
  },
  {
    step: '02',
    flow: '撮影', flowEn: 'Shoot', flowSub: '45分・手ぶらでOK', flowSubEn: '45 min, empty-handed', // トップのタイムライン用の短い言葉
    title: '当日は手ぶらで集合', titleEn: 'Show Up Empty-Handed',
    desc: '集合場所でご挨拶と撮影イメージの確認をしたら、そのまま撮影へ。ポーズや表情はカメラマンがリードするので、緊張していても大丈夫です。',
    descEn: "Say hello at the meeting point, confirm the look you're going for, and start shooting. The photographer leads your pose and expression, so nerves are no problem.",
    note: '所要45分／着替えたい服が1〜2着あると印象違いのカットが撮れます',
    noteEn: '45 minutes total — bring an extra outfit or two for some variety',
    img: 'assets/how-it-works-02-meet.webp',
  },
  {
    step: '03',
    flow: '納品', flowEn: 'Delivery', flowSub: '3営業日以内', flowSubEn: 'Within 3 business days', // トップのタイムライン用の短い言葉
    title: '3営業日以内にお届け', titleEn: 'Delivered Within 3 Business Days',
    desc: '撮影後は解散。通常3営業日以内に、撮影のデータをメールでお届けします。',
    descEn: "That's it for the day — your photos arrive by email, usually within 3 business days.",
    note: 'そのままマッチングアプリのメイン写真に使えます',
    noteEn: 'Ready to use as your main dating-app photo',
    img: 'assets/how-it-works-03-delivery.webp',
  },
];

export const SAFETY_POINTS = [
  { title: '本人確認済みのカメラマン', titleEn: 'ID-Verified Photographers', desc: '掲載カメラマンは運転免許証などによる本人確認と、ポートフォリオ・接客研修の審査を通過した方のみです。', descEn: "Every listed photographer has passed ID verification (e.g. driver's license) plus a portfolio and customer-service review." },
  { title: '公共の場所での撮影', titleEn: 'Shoots in Public Places', desc: '撮影は原則として公園や街なかなど公共のロケーションで実施します。密室での撮影は行いません。', descEn: 'Sessions take place in public spots like parks and city streets — never in a private, closed room.' },
  { title: 'サイト内で完結する連絡', titleEn: 'All Communication Stays On-Site', desc: 'やり取りはサイト内チャットで記録されます。外部連絡先の交換やサイト外取引はお断りしています。', descEn: 'Messages are logged in the site chat. Exchanging outside contact details or dealing off-platform is not allowed.' },
  { title: '女性利用者への配慮', titleEn: 'For Women, By Choice', desc: '女性カメラマンの指名や、同伴者ありでの撮影のご相談も可能です。安心して撮影いただける体制を整えています。', descEn: "Request a female photographer or bring someone along to the shoot — whatever helps you feel comfortable." },
  { title: '運営によるサポート', titleEn: 'Support From Our Team', desc: 'トラブル時は運営が間に入って対応します。マッチング数保証・再撮影補償もサイト経由の予約が対象です。', descEn: "If something goes wrong, our team steps in. The match-count guarantee and reshoot coverage also apply to bookings made through the site." },
  { title: '写真の取り扱い', titleEn: 'Your Photos Stay Yours', desc: '納品データはご本人のもの。無断での二次利用や公開は行わず、掲載する場合は必ず事前に許諾を得ます。', descEn: 'Delivered photos belong to you. We never reuse or publish them without your prior consent.' },
];

export const LEGAL_PAGES = {
  company: {
    title: '運営会社',
    titleEn: 'Company Information',
    intro: 'PhotoMatch（フォトマッチ）の運営情報です。',
    introEn: 'Operating information for PhotoMatch.',
    rows: [
      { k: '運営', v: 'PhotoMatch運営事務局', kEn: 'Operator', vEn: 'PhotoMatch Operations Office' },
      { k: '所在地', v: '愛知県名古屋市港区（請求があれば遅滞なく開示します）', kEn: 'Address', vEn: 'Minato-ku, Nagoya, Aichi (full address disclosed without delay upon request)' },
      { k: '事業内容', v: 'マッチングアプリ向け出張撮影のマッチングサービスの運営', kEn: 'Business', vEn: 'Operation of a matching service for on-location photo shoots for dating apps' },
      { k: '対応エリア', v: '名古屋中心部・岐阜', kEn: 'Service Area', vEn: 'Central Nagoya and Gifu' },
      { k: 'お問い合わせ', v: 'info.photomatch@gmail.com', kEn: 'Contact', vEn: 'info.photomatch@gmail.com' },
    ],
  },
  tokushoho: {
    title: '特定商取引法に基づく表記',
    titleEn: 'Notation Based on the Act on Specified Commercial Transactions',
    intro: '特定商取引法第11条に基づき表示します。',
    introEn: 'Displayed pursuant to Article 11 of the Act on Specified Commercial Transactions.',
    rows: [
      { k: '販売事業者', v: 'PhotoMatch運営事務局', kEn: 'Seller', vEn: 'PhotoMatch Operations Office' },
      { k: '運営責任者', v: '下山 慧 / 粂川 拓海', kEn: 'Person Responsible for Operations', vEn: '下山 慧 / 粂川 拓海' },
      { k: '所在地', v: '愛知県名古屋市港区（請求があれば遅滞なく開示します）', kEn: 'Address', vEn: 'Minato-ku, Nagoya, Aichi (full address disclosed without delay upon request)' },
      { k: '連絡先', v: 'info.photomatch@gmail.com', kEn: 'Contact', vEn: 'info.photomatch@gmail.com' },
      { k: '電話番号', v: '請求があった場合、遅滞なく開示します（お問い合わせはメールにて承ります）', kEn: 'Phone Number', vEn: 'Disclosed without delay upon request (we handle inquiries by email)' },
      { k: '販売価格', v: '各プランページに税込で表示します（スマホプラン¥7,800〜）', kEn: 'Prices', vEn: 'Shown on each plan page, tax included (Smartphone Plan from ¥7,800)' },
      { k: '商品代金以外の費用', v: '交通費等が発生する場合は予約前に明示します', kEn: 'Charges Other Than the Price', vEn: 'If transportation or other costs apply, we will state them before you book' },
      { k: '支払方法', v: 'クレジットカード・PayPay（Stripe）／予約時に全額をお支払いいただきます', kEn: 'Payment Method', vEn: 'Credit card or PayPay (Stripe) / full payment is taken at the time of booking' },
      { k: '役務の提供時期', v: 'ご予約いただいた撮影日時に提供します', kEn: 'Service Timing', vEn: 'Provided at the shoot date and time you booked' },
      { k: 'キャンセル', v: '撮影日の3日前まで無料／2日前 プラン料金の50%／前日・当日 プラン料金の100%（オプション料金は、3日前までは全額返金。2日前以降のキャンセルでは返金しません。服装コーディネートは、提案の完了後は返金しません。返金はお支払いに使ったカード・PayPayへ）', kEn: 'Cancellation', vEn: 'Free up to 3 days before the shoot date / 2 days before: 50% of the plan price / the day before or the day of: 100% of the plan price (option fees are refunded in full up to 3 days before, but not refunded from 2 days before; Outfit Coordination is not refunded once the suggestions are complete; refunds go to the card used for payment)' },
    ],
  },
  privacy: {
    title: 'プライバシーポリシー',
    titleEn: 'Privacy Policy',
    intro: 'PhotoMatch（以下「当サービス」）は、お客様の個人情報を以下の方針に基づき取り扱います。',
    introEn: 'PhotoMatch (the "Service") handles your personal information in accordance with the policy below.',
    sections: [
      { h: '1. 取得する情報', b: 'お名前、性別（「異性スタッフ写真セレクト」の担当判定に使用します）、連絡先（メール・電話番号）、予約内容、撮影データ、決済に必要な情報などを取得します。服装コーディネート（オプション）をご利用の場合は、身長・服のサイズ・ご希望の雰囲気などの回答、お手持ちの服の写真、チャットの内容も取得します。', hEn: '1. Information We Collect', bEn: 'We collect your name, gender (used to assign staff for the "Opposite-Gender Staff Pick" option), contact details (email and phone number), booking details, photo data, and information needed for payment. If you use the Outfit Coordination option, we also collect your answers (such as height, clothing size and the look you want), photos of your clothes, and your chat messages.' },
      { h: '2. 利用目的', b: '予約の管理・カメラマンとの調整・撮影データの納品・服装のご提案（服装コーディネートをご利用の場合）・お問い合わせ対応・サービス改善のために利用します。カメラマン募集にご応募いただいた方の情報（お名前・連絡先・機材・撮影経験・作例など）は、選考とご連絡のためだけに利用します。', hEn: '2. Purposes of Use', bEn: 'We use this information to manage bookings, coordinate with your photographer, deliver your photos, suggest outfits (if you use Outfit Coordination), respond to inquiries, and improve the Service. Information from photographer applicants (name, contact details, equipment, experience, portfolio, etc.) is used only for screening and contacting them.' },
      { h: '3. 第三者提供', b: '撮影の実施に必要な範囲で担当カメラマンに共有します。服装コーディネート（オプション）をご利用の場合は、ご提案に必要な範囲で、業務を委託する担当コーディネーター（外部の個人）に、お名前・性別・予約番号・撮影日時・プラン・上記の回答と服の写真・チャットの内容を共有します（連絡先は共有しません）。このほかは、法令に基づく場合を除き第三者へ提供しません。', hEn: '3. Disclosure to Third Parties', bEn: 'We share information with your assigned photographer as far as needed to carry out the shoot. If you use the Outfit Coordination option, we also share your name, gender, order number, shoot date and time, plan, the answers and clothing photos above, and your chat messages with your assigned coordinator (an individual contractor working for us), as far as needed to suggest outfits. We do not share your contact details with the coordinator. Otherwise we do not provide your information to third parties, except where required by law.' },
      { h: '4. 決済情報の取り扱い', b: 'クレジットカード・PayPayのお支払い情報は決済代行事業者（Stripe）が安全に処理し、当サービスはカード番号などを保持しません。', hEn: '4. Handling of Payment Information', bEn: 'Credit card and PayPay payment information is processed securely by our payment provider, Stripe. We do not store your card number or similar details.' },
      { h: '5. 撮影データ', b: '納品データはお客様に帰属します。事前の許諾なく広告等に二次利用することはありません。', hEn: '5. Photo Data', bEn: 'Delivered photos belong to you. We will not reuse them in advertising or elsewhere without your prior consent.' },
      { h: '6. アクセス解析ツールについて', b: '当サービスでは、サイトの利用状況を把握してサービスを改善するために、Google LLC のアクセス解析ツール「Google アナリティクス」を利用しています。Google アナリティクスは Cookie を使用して、閲覧したページ・利用環境・予約の完了などの情報を収集します。これらの情報は匿名で収集され、お名前・メールアドレスなど個人を特定する情報は含みません。収集されたデータは Google のプライバシーポリシー（https://policies.google.com/privacy）に基づいて管理されます。また、Google 広告の効果を測定するため、Cookie や広告のクリック情報を利用し、予約完了時に注文番号・決済金額・通貨を Google に送信します。Google 広告の計測に、お名前・メールアドレス・電話番号は送信しません。Cookie を無効にするか、Google アナリティクス オプトアウト アドオン（https://tools.google.com/dlpage/gaoptout）を利用することで、収集を拒否できます。', hEn: '6. Analytics', bEn: 'To understand how the site is used and improve the Service, we use Google Analytics, an analytics tool provided by Google LLC. Google Analytics uses cookies to collect information such as the pages you view, your browsing environment, and completed bookings. This information is collected anonymously and does not include information that identifies you, such as your name or email address. The data is handled under Google\'s Privacy Policy (https://policies.google.com/privacy). We also measure Google Ads performance using cookies and ad click information, and send the order number, paid amount, and currency to Google when a booking is completed. We do not send names, email addresses, or phone numbers for Google Ads measurement. You can opt out by disabling cookies or by using the Google Analytics Opt-out Browser Add-on (https://tools.google.com/dlpage/gaoptout).' },
      { h: '7. お問い合わせ', b: '個人情報の開示・訂正・削除のご要望は info.photomatch@gmail.com までご連絡ください。', hEn: '7. Contact', bEn: 'To request disclosure, correction, or deletion of your personal information, please contact info.photomatch@gmail.com.' },
    ],
  },
  terms: {
    title: '利用規約',
    titleEn: 'Terms of Service',
    intro: 'この利用規約（以下「本規約」）は、PhotoMatch運営事務局（以下「当社」）が提供する出張写真撮影マッチングサービス「PhotoMatch」（以下「本サービス」）の利用条件を定めるものです。本サービスをご利用いただくお客様（以下「お客様」）は、本規約に同意のうえご利用ください。',
    introEn: 'These Terms of Service (the "Terms") set out the conditions for using "PhotoMatch" (the "Service"), an on-location photo shoot matching service provided by the PhotoMatch Operations Office ("we" or "us"). Customers who use the Service ("you") are asked to agree to these Terms before using it.',
    sections: [
      { h: '第1条（本サービスの概要）', b: '本サービスは、お客様とカメラマンとの間で撮影日時・場所を調整し、マッチングアプリ用プロフィール写真を中心とした出張撮影を提供するものです。撮影場所の使用許可等の手配は、当社またはカメラマンが行います。', hEn: 'Article 1 (Overview of the Service)', bEn: 'The Service coordinates the shoot date, time, and location between you and a photographer, and provides on-location photo shoots centered on profile photos for dating apps. Arrangements such as permission to use a shooting location are handled by us or the photographer.' },
      { h: '第2条（申込みと契約成立）', b: 'お客様は、サイト上の空き枠カレンダーから希望日時・プランを選択し、必要事項を入力のうえお申込みください。決済が完了した時点で契約が成立し、予約が確定します。', hEn: 'Article 2 (Booking and Formation of Contract)', bEn: 'Choose your preferred date, time, and plan from the availability calendar on the site, enter the required details, and submit your booking. The contract is formed, and your booking confirmed, when payment is completed.' },
      { h: '第3条（支払方法）', b: '利用料金は、予約確定時にサイト上のクレジットカード決済またはPayPay（Stripe）にて全額をお支払いいただきます。表示価格はすべて税込です。予約後にオプションを追加する場合は、追加分をサイト上のクレジットカード決済またはPayPay（Stripe）にてお支払いいただきます。', hEn: 'Article 3 (Payment)', bEn: 'The fee is paid in full by credit card or PayPay (Stripe) on the site when your booking is confirmed. All displayed prices include tax. If you add options after booking, you pay for the additions by credit card or PayPay (Stripe) on the site.' },
      { h: '第4条（変更・キャンセル）', b: '撮影日の3日前まで：無料でキャンセル・日程変更が可能です。撮影日の2日前から撮影開始前までの日程変更は、「あんしん振替プラン」にご加入のお客様に限り、1回まで無料で可能です（未加入の場合はキャンセルとなります）。撮影日の2日前：プラン料金の50%をキャンセル料として申し受けます。撮影日の前日・当日：プラン料金の100%をキャンセル料として申し受けます。撮影日の3日前までのキャンセルでは、オプション料金は全額返金します。2日前以降のキャンセル（遅刻による当日キャンセルを含みます）では、オプション料金は返金しません。ただし、「服装コーディネート」は、コーディネーターによる提案が完了した後は、撮影日の3日前までのキャンセルでも返金しません。キャンセル料を差し引いた金額は、お支払いに使われたクレジットカードまたはPayPayへ返金します。キャンセル・日程変更はマイページから承ります（撮影開始時刻以降のキャンセル・日程変更はお問い合わせください）。', hEn: 'Article 4 (Changes and Cancellation)', bEn: 'Up to 3 days before the shoot date: you can cancel or reschedule free of charge. From 2 days before the shoot date until the shoot starts, rescheduling is free, once only, for customers who have the "Peace-of-Mind Reschedule Plan" (without the plan, it is treated as a cancellation). 2 days before the shoot date: a cancellation fee of 50% of the plan price applies. The day before or the day of the shoot: a cancellation fee of 100% of the plan price applies. For cancellations up to 3 days before the shoot date, option fees are refunded in full. For cancellations from 2 days before (including same-day cancellations due to lateness), option fees are not refunded. However, the Outfit Coordination fee is not refunded once the coordinator has completed the suggestions, even for cancellations up to 3 days before. The amount after deducting the cancellation fee is refunded to the credit card used for payment. Cancellations and rescheduling are handled from My Page (for cancellations or rescheduling after the shoot start time, please contact us).' },
      { h: '第5条（遅刻）', b: '集合時間に15分以上遅れて指定場所にお越しいただいた場合、当日キャンセルとして扱い、前条に定めるキャンセル料（返金なし）を申し受けます。15分未満の遅刻の場合も、撮影時間の短縮など提供内容を変更させていただくことがあり、この場合も返金・代金の減額は行いません。ただし、集合時間より前に当社所定の方法（マイページのメッセージ等）でご連絡があり、公共交通機関の運休・遅延（遅延証明書や運行情報等により確認できるものに限ります）により集合時間に15分以上遅れる場合は、1回に限り無料で日程を変更します。日程の調整がつかない場合は、全額を返金します。道路の渋滞、乗り遅れその他お客様のご都合による遅れは対象外です。なお、カメラマンの遅刻により撮影時間が短くなる場合は、遅れた分だけ終了時間を延ばして対応します。延長ができない場合やカメラマンが15分以上遅れた場合は、お客様のご希望により、無料での日程変更または全額返金を行います。', hEn: 'Article 5 (Lateness)', bEn: 'If you arrive at the designated place 15 minutes or more after the meeting time, it is treated as a same-day cancellation and the cancellation fee set out in the previous article applies (no refund). Even if you are less than 15 minutes late, we may have to change what we provide, for example by shortening the shoot; in that case, no refund or fee reduction is given. However, if you contact us before the meeting time by the method we specify (such as a message on My Page) and you will be 15 minutes or more late because public transport is suspended or delayed (only where this can be confirmed, for example by a delay certificate or service information), we will reschedule your shoot once free of charge. If no new date can be arranged, we will refund the full amount. Delays due to road traffic, missing a train, or other personal reasons are not covered. If your photographer is late and the shoot would be shortened, we will extend the end time by the length of the delay; if that is not possible, or if the photographer is 15 minutes or more late, we will reschedule free of charge or give a full refund, as you prefer.' },
      { h: '第6条（データの納品）', b: '撮影データは、撮影日から通常3営業日以内に、Googleドライブの共有リンクを電子メールおよびマイページにてお送りする方法で納品します。お客様はGoogleドライブの利用規約に同意のうえご使用ください。納品後のデータ保存期間は撮影月の翌々月末日までとし、それを超える保存について当社は責任を負いません。', hEn: 'Article 6 (Delivery of Photos)', bEn: 'Photos are delivered as a Google Drive share link, sent by email and shown on My Page, usually within 3 business days after the shoot date. Please use Google Drive in accordance with its terms of service. Delivered photos are kept until the last day of the second month after the month of the shoot, and we are not responsible for storage beyond that.' },
      { h: '第7条（システム障害等の免責）', b: 'Googleドライブその他当社が利用するシステムの中断・停止等、当社の責によらない事由により本サービスの提供またはデータ納品が遅延・不能となった場合、当社はその責任を負いません。', hEn: 'Article 7 (Disclaimer for System Failures)', bEn: 'We are not liable if provision of the Service or delivery of photos is delayed or becomes impossible due to causes beyond our control, such as an interruption or outage of Google Drive or another system we use.' },
      { h: '第8条（マッチング数保証・再撮影補償）', b: '事前申請のうえ納品写真をマッチングアプリのメイン写真に設定し、撮影から30日間運用してもマッチング数に改善が見られない場合、サイト経由でご予約いただいたお客様に限り、同一プランでの再撮影を無償で承ります。適用条件の詳細はサポートまでお問い合わせください。', hEn: 'Article 8 (Match-Count Guarantee and Reshoot Compensation)', bEn: 'If, after applying in advance, you set a delivered photo as your main dating-app photo, use it for 30 days after your shoot, and see no improvement in your match count, we will reshoot with the same plan free of charge. This applies only to customers who booked through the site. Please contact support for the detailed conditions.' },
      { h: '第9条（不可抗力・返金）', b: '天災・悪天候その他お客様および当社いずれの責にも帰さない事由により撮影が不能となった場合は、日程変更または返金にて対応します。専ら当社の責に帰すべき事由により本サービスの提供が不能となった場合は、お客様の選択により日程変更または全額返金を行います。', hEn: 'Article 9 (Force Majeure and Refunds)', bEn: 'If a shoot becomes impossible due to natural disasters, bad weather, or other causes attributable to neither you nor us, we will reschedule or refund. If the Service becomes impossible to provide due to causes solely attributable to us, we will reschedule or give a full refund, at your choice.' },
      { h: '第10条（知的財産）', b: '当社は、納品する写真データについて、第三者の権利を侵害していないことその他一切について保証するものではありません。撮影データの私的利用の範囲を超える二次利用（商用利用等）については別途ご相談ください。', hEn: 'Article 10 (Intellectual Property)', bEn: 'We do not warrant that delivered photos do not infringe third-party rights, or give any other warranty about them. Please contact us separately about any use beyond personal use (such as commercial use).' },
      { h: '第11条（個人情報の取扱い）', b: '当社は、お客様からお預かりする個人情報を、個人情報保護方針に従い適切に取り扱います。', hEn: 'Article 11 (Handling of Personal Information)', bEn: 'We handle the personal information you entrust to us appropriately, in accordance with our privacy policy.' },
      { h: '第12条（禁止事項）', b: 'お客様は、次の行為を行ってはならないものとします。（1）他人になりすましての申込み（2）虚偽の情報の申告（3）カメラマンまたは当社との連絡を正当な理由なく途絶する行為（4）カメラマンと当社を介さず直接取引を行う行為（5）カメラマンまたは他の利用者への迷惑行為・ハラスメント（6）法令または公序良俗に反する行為。違反が確認された場合、当社は契約解除・本サービス提供の中止を行うことができ、利用料金の返還は行いません。', hEn: 'Article 12 (Prohibited Acts)', bEn: 'You must not do any of the following: (1) apply while impersonating another person; (2) give false information; (3) cut off contact with the photographer or us without good reason; (4) deal directly with the photographer without going through us; (5) harass or cause trouble for the photographer or other users; (6) act in violation of laws or public order and morals. If a violation is confirmed, we may terminate the contract and stop providing the Service, and fees paid will not be refunded.' },
      { h: '第13条（反社会的勢力の排除）', b: 'お客様は、自身が暴力団員その他反社会的勢力に該当しないことを表明・確約するものとします。該当することが判明した場合、当社は通知・催告を要せず契約を解除でき、この場合キャンセルとみなし第4条を準用します。', hEn: 'Article 13 (Exclusion of Antisocial Forces)', bEn: 'You represent and warrant that you are not an organized crime group member or other antisocial force. If this is found to be untrue, we may terminate the contract without notice or demand; in that case it is treated as a cancellation and Article 4 applies accordingly.' },
      { h: '第14条（損害賠償）', b: '当社の責に帰すべき事由によりお客様に損害が生じた場合、当社の賠償責任は、お客様から受領した利用料金を上限とします。ただし当社の故意または重過失による場合はこの限りではありません。', hEn: 'Article 14 (Damages)', bEn: 'If you suffer damage due to a cause attributable to us, our liability is limited to the fees we received from you. This does not apply in cases of our intentional misconduct or gross negligence.' },
      { h: '第15条（規約の改定）', b: '当社は、本規約を改定することがあります。改定後の規約は、本サービスサイトへの掲載その他適切な方法で周知した時点から効力を生じるものとします。', hEn: 'Article 15 (Amendments to the Terms)', bEn: 'We may amend these Terms. Amended Terms take effect when published on the Service site or otherwise announced by appropriate means.' },
      { h: '第16条（準拠法・管轄）', b: '本規約の準拠法は日本法とし、本サービスに関して紛争が生じた場合、名古屋地方裁判所を第一審の専属的合意管轄裁判所とします。', hEn: 'Article 16 (Governing Law and Jurisdiction)', bEn: 'These Terms are governed by the laws of Japan. Any dispute relating to the Service is subject to the exclusive jurisdiction of the Nagoya District Court as the court of first instance.' },
    ],
  },
  // カメラマン向け（ログイン画面・管理画面のフッターの下からリンク）。
  // 中身はサイトで実際に動いているルール（報酬・シフト・納品・キャンセル）と同じにすること。
  pro: {
    title: 'カメラマン向けガイド・規約',
    intro: 'PhotoMatchに掲載するカメラマンの方に守っていただくルールと、予約・納品・報酬の仕組みをまとめています。',
    sections: [
      { h: '1. 掲載までの流れ', b: '運営がアカウントを発行し、メールアドレスと仮パスワードをお渡しします。ログイン後、管理画面の「プロフィール設定」で、写真・表示名・活動エリア・性別・紹介文を入力してください。運営が内容を確認し、本人確認と接客研修の完了を確かめたうえで公開します。公開時に、標準の料金プランが登録されます（料金は運営が設定します）。' },
      { h: '2. シフト（予約を受け付ける時間）', b: 'お客様が予約できるのは、管理画面のシフトで「受付中」にした30分枠だけです。初期状態はすべて休みなので、撮影できる日時を開けてください。「まとめて設定する」で、時間帯と曜日を指定して一括で開けられます。45分のプランは、連続する2枠が開いている時間だけ予約できます。お客様が予約できるのは、3日後から30日先までの日時です。しばらく予約を受けられないときは、「予約受付を一時休止する」をお使いください。' },
      { h: '3. 予約が入ったら', b: '予約が確定すると、メールでお知らせします。管理画面の予約一覧で、日時・プラン・オプション・連絡先・集合場所と、お客様の事前カウンセリングの回答を確認できます。お客様との連絡は、サイト内のメッセージで行ってください（新着メッセージはメールでもお知らせします）。集合場所は、エリアごとに決まった場所です。「撮影延長」のオプション（15分単位・最大60分）がある予約は、その分だけ撮影時間が長くなり、予約一覧の終了時刻にも反映されます（延長分の枠も予約で埋まります）。納品枚数は変わりません。' },
      { h: '4. 撮影当日', b: '撮影は、公園や街なかなど公共の場所で行い、密室での撮影は行わないでください。お客様から遅れる連絡があった場合、15分未満の遅れであれば、そのまま撮影してください（次の予約が空いていれば、できる範囲で時間をずらして撮影時間を確保してください）。お客様が集合時間に15分以上遅れた場合は、運営にご連絡ください。事前の連絡がなかった場合や、お客様のご都合による遅れの場合は、運営が当日キャンセルとして処理します。公共交通機関の運休・遅延による遅れの場合は、運営が1回に限り無料で日程を変更します（この場合、キャンセルの補償はありません。変更後の撮影で通常どおり報酬をお支払いします）。ご自身が遅れそうな場合は、すぐにお客様と運営にご連絡ください。遅れた分だけ終了時間を延ばして撮影してください。当日、お客様からオプション（撮影延長・全データ納品など）を追加したいと言われた場合は、管理画面の予約の「オプション追加のリンクを送る」を押してください。お客様がマイページからカード・PayPayで支払うと、予約カードに「追加オプション・お支払い済み」と表示され、メールでもお知らせします。リンクを送った後は管理画面を開いたままにしておくと、支払いが済んだ時点で自動で表示が変わり、お知らせが出ます（この表示を確認してから延長などの対応をしてください）。現金などで直接受け取ることはしないでください。' },
      { h: '5. 納品', b: '撮影日から3営業日以内（スピード納品のオプションがある場合は翌営業日。土日・祝日を除く）に、写真をGoogleドライブのフォルダにアップロードし、共有設定を「リンクを知っている全員（閲覧者）」にしたうえで、管理画面の「納品する」からそのフォルダのリンクを登録してください。お客様にメールで届き、マイページにも表示されます。写真のファイル名は、「01.jpg」「02.jpg」…のように連番にしてからアップロードしてください（お客様が写真を探しやすくなり、「異性スタッフ写真セレクト」のおすすめもファイル名でお知らせするためです）。納品した後は、ファイル名を変えないでください。期限は予約一覧に表示されます。全データ納品・スキンレタッチ（20枚まで）・スピード納品のオプションが付いた予約は、その内容で納品してください。「異性スタッフ写真セレクト」は、運営が依頼したセレクト担当のスタッフが行います（担当を引き受けたカメラマンには、1件¥1,500の報酬を撮影の報酬と一緒にお支払いします）。' },
      { h: '6. 報酬', b: '撮影1件あたりの報酬（税込）は、インボイス（適格請求書発行事業者）の登録の有無にかかわらず、次のとおりです。スマホプラン：¥3,000。スタンダード・スタンダードプラス・結婚相談所プラン：¥4,000（モニター価格の予約も同じ額です）。お客様がオプションを申し込み、対応した場合は、オプション報酬として1予約につき¥1,500を加算します。オプション報酬は、オプションの内容・数にかかわらず1予約につき1回です。ただし、「撮影延長」はオプション報酬とは別に、延長15分ごとに¥1,500を加算します（撮影延長だけの予約には、オプション報酬はつかず延長分のみ加算します）。「あんしん振替プラン」「異性スタッフ写真セレクト」「服装コーディネート」は、カメラマンの作業が増えないオプションのため、オプション報酬の対象外です（これらだけを追加した予約には、オプション報酬はつきません）。報酬には、撮影・写真選定・レタッチ・データ納品など、業務に付随する作業の対価を含みます。交通費・駐車場代・通信費など、業務に必要な費用はご自身の負担となり、別途お支払いしません。お客様都合のキャンセルの場合は、補償として、前日のキャンセルは¥1,000、当日のキャンセル（遅刻によるキャンセルを含みます）は¥2,000をお支払いします。それ以外のキャンセル、運営の判断によるキャンセル、マッチング数保証による無料再撮影は、報酬の対象外です。お支払いは納品月末締め・翌月25日に、ご登録の口座へ銀行振込します（納品した月の翌月25日。キャンセルの補償は撮影予定日の月の翌月25日）。25日が金融機関の休業日（土日・祝日）の場合は、その前の営業日に振り込みます。振込先がPayPay銀行の口座の場合、振込手数料は運営が負担します。PayPay銀行以外の口座の場合は、振込手数料（金融機関所定の額）を報酬から差し引いてお振込みします。個人の方は、報酬から源泉徴収税（10.21%）を差し引いてお振込みします。インボイスに登録された方は、登録番号を運営にお知らせください（報酬額は変わりません）。運営が消費税の課税事業者となった場合は、インボイス未登録の方の報酬額について、事前にお知らせのうえご相談します。不審請求の申し立てなどがあった予約は、確認が済むまでお支払いを保留します。報酬の見込みと送金の状況は、管理画面の「報酬」で確認できます。' },
      { h: '7. 日程変更・キャンセル', b: 'お客様は、撮影日の3日前まで無料で日程を変更・キャンセルできます。2日前以降の日程変更は、「あんしん振替プラン」に加入したお客様だけが1回できます。悪天候やカメラマンのご都合で撮影できないときは、運営が日程変更またはキャンセルを行います。いずれの場合も、メールでお知らせし、元の枠は再び予約を受け付けられる状態になります。ご都合で撮影できなくなったときは、できるだけ早く運営にご連絡ください。' },
      { h: '8. マッチング数保証', b: 'お客様の申請を運営が承認した場合、同じプランで無料の再撮影を行います。お客様がマイページから日時を選ぶと、通常の予約と同じくメールでお知らせします。受け付けられる日時は、シフトで開けておいてください。' },
      { h: '9. 禁止事項', b: 'お客様と、サイト外の連絡先（電話番号・SNSなど）を交換すること、サイトを通さずに取引することは禁止です。撮影した写真を、お客様の事前の許諾なく、作例やSNSなどに掲載・二次利用しないでください。お客様の個人情報は、撮影と納品以外の目的に使わないでください。違反があった場合は、掲載を停止することがあります。' },
      { h: '10. お問い合わせ', b: 'ご不明な点や、トラブルが起きたときは、info.photomatch@gmail.com までご連絡ください。' },
    ],
  },
};

// top: true はトップページで最初から見せる質問（残りは「ほかの質問を見る」で開く）。
export const FAQS = [
  { top: true, q: '予約はどのくらい前からできますか？', qEn: 'How far in advance can I book?',
    a: 'ご予約は、今日から3日後〜30日先の日程で承っています（直近の3日間は準備のため、受け付けていません）。空き枠カレンダーから、ご希望の日時をお選びください。会員登録をしなくても、空き枠は確認できます。',
    aEn: 'You can book dates from 3 to 30 days from today (the next 3 days are kept free for preparation). Pick a date and time from the availability calendar — you can check open slots without signing up.' },
  { top: true, q: '支払い方法を教えてください。', qEn: 'What payment methods are accepted?',
    a: 'サイト上でのクレジットカード決済と、PayPayでのお支払いに対応しています（決済はStripe）。表示価格はすべて税込です。デビットカード・プリペイドカードは、カードの種類によってはお使いいただけない場合があります。ご利用の可否は、カード会社へお問い合わせください。コンビニ払い・銀行振込・PayPay以外の各種ペイ決済には対応していません。',
    aEn: 'We accept credit cards and PayPay through the site (payments by Stripe). All prices include tax. Debit and prepaid cards may not work depending on the card — please check with your card issuer. Convenience-store payment, bank transfer and payment apps other than PayPay are not supported.' },
  { q: '現地払いはできますか？', qEn: 'Can I pay on the day?',
    a: '申し訳ありませんが、現地でのお支払いはできません。ご予約時にサイト上でクレジットカードまたはPayPayのお支払いが完了した時点で、ご予約が確定します。お支払い手続きを完了しなかった場合は、料金はかからず、しばらくすると枠も空きます。キャンセル料は、ご予約確定（お支払い完了）後に、キャンセルポリシーに沿って発生します。',
    aEn: "Sorry, we can't take payment on the day. Your booking is confirmed once you've paid by card on the site. If you don't finish paying, you won't be charged and the slot is released after a short while. Cancellation fees apply under our policy only after the booking is confirmed (paid)." },
  { top: true, q: '天候が悪いときはどうなりますか？', qEn: "What if the weather is bad?",
    a: '予約カレンダーに天気予報を表示しているので、天気を見て日程をお選びいただけます。撮影日の3日前まではマイページから無料で日程を変更できます。当日が小雨程度の場合は、屋根のある場所（アーケードなど）へ場所を変えるなど、カメラマンが対応して撮影します。台風・大雨・災害などで撮影が難しい場合は、日程の再調整または返金で対応します（利用規約第9条）。',
    aEn: "The booking calendar shows the forecast, so you can pick a date with that in mind, and you can reschedule for free from My Page until 3 days before the shoot. In light rain, the photographer will adapt — for example by moving under cover, like an arcade. If a typhoon, heavy rain or a disaster makes the shoot difficult, we will reschedule or refund (Terms, Article 9)." },
  { q: '領収書は発行できますか？', qEn: 'Can I get a receipt?',
    a: 'お支払い完了後、Stripeの領収書をマイページの予約の「領収書を開く」から、いつでも開いてPDFで保存できます（ご登録のメールアドレスにも、Stripeから領収書のメールが届く場合があります）。宛名（お名前・会社名）や但し書きが必要な領収書は、ご予約の注文番号を添えて、お問い合わせ先（info.photomatch@gmail.com）までご連絡ください。運営が個別に発行します。',
    aEn: 'Once you have paid, you can open the Stripe receipt any time from "Open receipt" on your booking in My Page and save it as a PDF (Stripe may also email one to the address you registered). If you need a receipt with a name or company and a note on it, email us at info.photomatch@gmail.com with your order number and we will issue one individually.' },
  { top: true, q: 'マッチング数保証とは何ですか？', qEn: 'What is the match-count guarantee?',
    a: '事前申請のうえ納品写真をメインに設定し、撮影から30日使ってもマッチング数が増えなかった場合、同じプランでもう一度無料で撮影します。サイト経由のご予約が対象です。',
    aEn: "Apply in advance, set your new photo as your main picture, and if your match count hasn't improved after a month of use, we'll reshoot the same plan for free. Only bookings made through the site qualify." },
  { q: '撮影データはいつ受け取れますか？', qEn: 'When will I receive my photos?',
    a: '撮影後、通常3営業日以内に、Googleドライブの共有リンクをメールとマイページでお届けします（Googleアカウントがなくてもご覧・保存いただけます）。スピード納品オプションをご利用の場合は、翌営業日（土日祝を除く）にお渡しします。',
    aEn: 'Usually within 3 business days after the shoot, as a Google Drive share link sent by email and shown on My Page (no Google account needed to view or save). With the Speed Delivery option, it arrives the next business day (excluding weekends and holidays).' },
  { top: true, q: 'キャンセルはできますか？', qEn: 'Can I cancel my booking?',
    a: '撮影日の3日前まで無料、2日前はプラン料金の50%、前日・当日はプラン料金の100%をキャンセル料として申し受けます（オプション料金は、3日前までは全額返金し、2日前以降のキャンセルでは返金しません。服装コーディネートは、提案の完了後は返金しません）。マイページからお手続きいただけ、残りの金額はお支払いに使ったカード・PayPayへ自動で返金されます。なお、集合時間に15分以上遅れた場合はキャンセル扱いとなることがあり、その際の返金はできません。',
    aEn: "Free up to 3 days before the shoot; 50% of the plan fee at 2 days before; 100% of the plan fee the day before or on the day (options are refunded in full up to 3 days before, but not from 2 days before). Cancel from My Page — the rest is refunded to your card automatically. Arriving more than 15 minutes late may be treated as a same-day cancellation, which is non-refundable." },
  { q: '電車の遅れなどで、集合時間に間に合わないときは？', qEn: "What if a train delay means I can't make the meeting time?",
    a: '遅れそうだと分かった時点で、集合時間の前にマイページのメッセージからご連絡ください。15分未満の遅れであれば、そのまま撮影します（撮影時間が短くなる場合があります）。公共交通機関の運休・遅延（遅延証明書や運行情報で確認できるもの）で15分以上遅れる場合は、1回に限り無料で日程を変更します。ご連絡がないまま15分以上遅れた場合や、道路の渋滞・乗り遅れなどお客様のご都合による遅れの場合は、当日キャンセル扱いとなります。',
    aEn: "As soon as you know you'll be late, message us from My Page before the meeting time. If you're less than 15 minutes late, the shoot goes ahead (it may be shorter). If public transport is suspended or delayed (confirmable by a delay certificate or service information) and you'll be 15 minutes or more late, we'll reschedule once free of charge. Being 15+ minutes late without contacting us, or being late for personal reasons such as road traffic or missing a train, is treated as a same-day cancellation." },
  { q: '撮影当日や撮影後に、オプションを追加できますか？', qEn: 'Can I add options on the shoot day or after the shoot?',
    a: 'はい。撮影日の当日から納品前まで、マイページのご予約の「オプションを追加」から追加し、追加した分だけカードまたはPayPayでお支払いいただけます（撮影延長とスピード納品は、撮影日の当日のみ）。撮影延長は、この後に別の予約がない時間までです。追加分の領収書は、マイページのご予約から別にご確認いただけます。',
    aEn: 'Yes. From the shoot day until your photos are delivered, use "Add options" on your booking in My Page and pay just for the add-ons by card (Extra Shooting Time and Speed Delivery only on the shoot day). Extra time is available only until the photographer\'s next booking. A separate receipt for the add-ons is available from your booking in My Page.' },
  { q: '当日の流れを教えてください。', qEn: 'What happens on the day of the shoot?',
    a: '集合場所で簡単なご挨拶・撮影イメージの確認をした後、撮影スタートです。撮影中はカメラマンがポーズや表情もリードします。終了後はその場で解散、レタッチ済みデータは後日メールでお届けします。',
    aEn: "Meet at the pickup point, quickly go over the look you want, then start shooting — the photographer leads your poses and expressions. You're free to go once it wraps, and retouched photos follow by email." },
  { q: '持ち物は何が必要ですか？', qEn: 'What should I bring?',
    a: '特別な持ち物は不要です。着替えたい服がある場合は、撮影当日にすべてお持ちください（1〜2着が目安です）。そのほか、リップやヘアアイテムなど身だしなみを整えるものがあると安心です。',
    aEn: "Nothing special. If you'd like to change outfits, please bring all of them with you on the day (one or two is a good guide). It also helps to have any touch-up items like lip balm or a hairbrush." },
  { top: true, q: '服装はどうすればいいですか？', qEn: 'What should I wear?',
    a: '清潔感のある普段着がおすすめです。白・ネイビー・ベージュなど明るめの無地は写真映えします。過度な柄物や暗い色は避けると仕上がりが良くなります。',
    aEn: "Clean, everyday clothes work best. Light, plain colors like white, navy, or beige photograph well — busy patterns and dark colors tend to work less well." },
  { q: '撮影中に着替えることはできますか？', qEn: 'Can I change outfits during the shoot?',
    a: '着替えもできます（1〜2着が目安です）。撮影中に着替える場合は、お着替えの服を撮影当日にすべてご持参ください（撮影の途中で取りに戻ることはできません）。なお、着替えのお時間も撮影時間（45分）に含まれます。上に羽織るだけ・重ね着を脱ぐだけなど、すぐに替えられる服を選ぶと、撮影の時間をたっぷり使えます。',
    aEn: "Yes — one or two outfits is a good guide. If you'd like to change during the shoot, please bring all your changes of clothes with you on the day (there is no time to go and get them during the shoot). Note that the time it takes to change is included in the shoot time (45 minutes), so clothes that are quick to switch — like a jacket you can put on or a layer you can take off — leave you more time for photos." },
  { top: true, q: '何時から何時まで撮影できますか？', qEn: 'What hours can I book a shoot?',
    a: '朝6時から夜22時まで撮影できます（開始時刻は6:00〜21:30、30分ごと）。出勤前の早朝や、仕事帰りの夜にもご予約いただけます。空いている時間はカメラマンによって異なるので、空き枠カレンダーでご確認ください。17時以降は暗くなるため、撮影場所は名古屋エリアは栄エリア、岐阜エリアは岐阜駅周辺のみとなります。',
    aEn: 'You can shoot from 6:00 am to 10:00 pm (start times from 6:00 am to 9:30 pm, every 30 minutes), so early mornings before work and evenings after work both work. Open times vary by photographer, so please check the availability calendar. Because it gets dark, shoots that start at 5:00 pm or later take place only in the Sakae area (Nagoya) or around Gifu Station (Gifu).' },
  { q: '夕方・夜（17時以降）の撮影はできますか？', qEn: 'Can I book a shoot in the evening (5:00 pm or later)?',
    a: 'はい、17時以降の撮影も承っています。ただし、17時以降は日の入りで暗くなるため、撮影場所は、名古屋エリアは栄エリアのみ、岐阜エリアは岐阜駅周辺のみとなります（集合場所も、名古屋はオアシス21前、岐阜は岐阜駅南口です）。街の明かりを背景にした撮影も可能です。',
    aEn: "Yes, we also take shoots that start at 5:00 pm or later. Because it gets dark after sunset, these shoots take place only in the Sakae area in the Nagoya area, and only around Gifu Station in the Gifu area (meeting in front of Oasis 21 in Nagoya and at Gifu Station South Exit in Gifu). You can also shoot with the city lights as your backdrop." },
  { q: 'カフェで撮影することはできますか？', qEn: 'Can we shoot in a cafe?',
    a: '撮影は、公園や街なか、アーケードなどの公共の場所が基本です。お店の中での撮影には、お店ごとの許可が必要なため、お客様ご自身でお店に撮影の許可をとっていただいた場合に限り、カメラマンと相談のうえで対応します。その場合も、集合場所からお店までの移動時間や待ち時間は45分の撮影時間に含まれ、飲食代はお客様のご負担です。待ち時間を減らすため、テイクアウトの飲み物をお持ちいただくのがおすすめです。',
    aEn: "Shoots are mainly in public places like parks, streets and arcades. Shooting inside a shop needs that shop's permission, so we can only do it — after checking with your photographer — if you have asked the shop and received permission yourself. Even then, travel from the meeting point and any waiting time count toward the 45-minute shoot, and food and drinks are at your own cost. Bringing a takeout drink is a good way to save time." },
  { q: '人に見られない場所で撮ってもらうことはできますか？', qEn: 'Can we shoot somewhere away from other people?',
    a: '撮影は公共の場所で行うため、完全に人目を避けることはできませんが、できるだけ人通りの少ないスポットや時間帯を選んで撮影します。ご希望は、ご予約後の事前カウンセリングやカメラマンとのチャットでお伝えください。',
    aEn: "Because we shoot in public places we can't completely avoid other people, but we choose quieter spots and times whenever possible. Let your photographer know your preference in the pre-shoot questionnaire or in chat after you book." },
  { q: 'すべてスマホで撮ってもらうことはできますか？', qEn: 'Can the whole shoot be done on a smartphone?',
    a: 'できます。「スマホプラン」（45分・スマホ20枚納品）をお選びください。',
    aEn: 'Yes. Choose the "Smartphone Plan" (45 min, 20 photos delivered, shot on a smartphone).' },
  { q: '撮った写真は、マッチングアプリ以外にも使えますか？', qEn: 'Can I use the photos for things other than dating apps?',
    a: 'もちろんお使いいただけます。SNSのアイコンやLINEのプロフィール写真などにお使いの方もいらっしゃいます。個人的な利用の範囲を超える使い方（商用利用など）をされる場合は、事前にご相談ください。',
    aEn: 'Of course. Many people also use them for social media icons or their LINE profile picture. If you plan to use them beyond personal use (for example, commercially), please contact us first.' },
];

// label は AREAS 定数（名古屋／岐阜）と揃える。
export const MEETING_POINTS = [
  // mapQuery は緯度経度で固定（同名店舗が他にもあり得るテキスト検索より確実なため）。
  // 出典: https://www.google.com/maps/place/.../@35.1719812,136.909068,...
  // 名古屋も、撮影日の季節で集合場所が変わる（秋は名城公園のスターバックス、冬は栄のオアシス21前）。17時以降は（暗くなるため）栄エリアのみなので、オアシス21前。
  { key: 'nagoya', label: '名古屋', labelEn: 'Nagoya', detail: 'ファミリーマート オアシス21前店 前（〒461-0005 愛知県名古屋市東区東桜1丁目10-33）', detailEn: 'In front of FamilyMart Oasis 21 Mae store (1-10-33 Higashisakura, Higashi-ku, Nagoya, Aichi 461-0005)', evening: '17時以降の撮影は、暗くなるため栄エリアのみとなります（集合は、季節にかかわらずオアシス21前のファミリーマート）。', eveningEn: 'Because it gets dark, shoots that start at 5:00 pm or later are held in the Sakae area only (meet at the FamilyMart in front of Oasis 21, whatever the season).', mapQuery: '35.1719812,136.909068',
    seasonal: {
      spring: { detail: '庄内緑地公園 グリーンプラザ入口前', detailEn: 'In front of the Green Plaza entrance, Shonai Ryokuchi Park', mapQuery: '庄内緑地 グリーンプラザ' },
      summer: { detail: 'ファミリーマート 名古屋港店 前', detailEn: 'In front of FamilyMart Nagoya-ko store', mapQuery: 'ファミリーマート 名古屋港店' },
      autumn: { detail: 'スターバックス コーヒー 名城公園店 前（tonarino 1階／〒462-0846 愛知県名古屋市北区名城1丁目4-1）', detailEn: 'In front of Starbucks Coffee Meijo Park store (tonarino 1F, 1-4-1 Meijo, Kita-ku, Nagoya, Aichi 462-0846)', mapQuery: 'スターバックス コーヒー 名城公園店' },
      winter: { detail: 'ファミリーマート オアシス21前店 前（〒461-0005 愛知県名古屋市東区東桜1丁目10-33）', detailEn: 'In front of FamilyMart Oasis 21 Mae store (1-10-33 Higashisakura, Higashi-ku, Nagoya, Aichi 461-0005)', mapQuery: '35.1719812,136.909068' },
    } },
  // 岐阜は、撮影日の季節（SEASONS）で集合場所が変わる（seasonal）。17時以降の撮影は（暗くなるため）岐阜駅周辺のみなので、
  // 集合は季節にかかわらず岐阜駅（detail）。どの集合場所になるかは meetingPointForArea で決める。
  { key: 'gifu1', label: '岐阜', labelEn: 'Gifu', detail: '岐阜駅 南口 ドトールコーヒーショップ アスティ岐阜店 付近', detailEn: 'Near Doutor Coffee Shop (Asty Gifu), Gifu Station South Exit', evening: '17時以降の撮影は、暗くなるため岐阜駅周辺のみとなります（集合は、季節にかかわらず岐阜駅 南口のドトール付近）。', eveningEn: 'Because it gets dark, shoots that start at 5:00 pm or later are held around Gifu Station only (meet near Doutor at the South Exit, whatever the season).', mapQuery: 'ドトールコーヒーショップ アスティ岐阜店',
    seasonal: {
      spring: { detail: '川原町広場 トイレ付近', detailEn: 'Near the restrooms at Kawaramachi Hiroba', mapQuery: '川原町広場 岐阜市' },
      summer: { detail: 'メディアコスモス内 エントランスのエスカレーター付近', detailEn: 'Inside Media Cosmos, by the escalator at the entrance', mapQuery: 'みんなの森 ぎふメディアコスモス' },
      autumn: { detail: '清水緑地 トイレ付近', detailEn: 'Near the restrooms at Shimizu Ryokuchi', mapQuery: '清水緑地 岐阜市' },
      winter: { detail: '岐阜駅 南口 ドトールコーヒーショップ アスティ岐阜店 付近', detailEn: 'Near Doutor Coffee Shop (Asty Gifu), Gifu Station South Exit', mapQuery: 'ドトールコーヒーショップ アスティ岐阜店' },
    } },
];

// サイトの季節デザイン（Instagram広告などと雰囲気をそろえる期間限定の装い）。
// 'newyear2027'：2027年初旬（梅・金のきらめき・水引の線・「2027年の出会いは、新しい写真から。」）。
// 通常のデザインに戻すときは null にして `node scripts/build-articles.mjs` を実行する。
// （トップページの <html> に class="pm-theme-newyear" を付け外しするだけ。装飾は css/components.css の末尾）
export const SITE_THEME = null;
export const SITE_THEME_CLASS = { newyear2027: 'pm-theme-newyear' };

// 季節ごとのおすすめ撮影ロケーション（トップページ）。season は SEASONS の key。
// mapUrl は Google マップの共有リンク（運営が指定したものをそのまま使う）。
export const SEASONS = [
  { key: 'spring', months: [3, 4, 5], label: '春', labelEn: 'Spring', range: '3〜5月', rangeEn: 'Mar–May', icon: '🌸' },
  { key: 'summer', months: [6, 7, 8], label: '夏', labelEn: 'Summer', range: '6〜8月', rangeEn: 'Jun–Aug', icon: '🌿' },
  { key: 'autumn', months: [9, 10, 11], label: '秋', labelEn: 'Autumn', range: '9〜11月', rangeEn: 'Sep–Nov', icon: '🌳' },
  { key: 'winter', months: [12, 1, 2], label: '冬', labelEn: 'Winter', range: '12〜2月', rangeEn: 'Dec–Feb', icon: '🚉' },
];
// 予約は30日先まで取れるので、季節の最後の月（2・5・8・11月）は、翌月1日から始まる次の季節を返す。
// それ以外の月は null。{ season, from: 'YYYY-MM-DD', month }
export function upcomingSeasonChange(todayIso = jstDateIso()) {
  const y = Number(todayIso.slice(0, 4));
  const m = Number(todayIso.slice(5, 7));
  const nextMonth = m === 12 ? 1 : m + 1;
  const next = seasonForMonth(nextMonth);
  if (next.key === seasonForMonth(m).key) return null;
  return { season: next, month: nextMonth, from: `${m === 12 ? y + 1 : y}-${String(nextMonth).padStart(2, '0')}-01` };
}
// 今の季節（JST の月で判定）。
export function seasonForMonth(month) {
  return SEASONS.find((s) => s.months.includes(month)) || SEASONS[0];
}
// img（任意）：実際に撮ったロケーションの写真（assets/location-<エリア>-<季節>.jpg、横長3:2・最大1200×800）。
// 無いスポットは写真なしのカードになる。
export const SEASONAL_LOCATIONS = [
  {
    key: 'nagoya', label: '名古屋', labelEn: 'Nagoya',
    // 17時以降（EVENING_START_TIME）に始まる撮影の、固定の撮影場所と集合場所（時間帯バーの表示用）。
    evening: { place: '栄エリア', placeEn: 'in the Sakae area', meet: 'オアシス21前', meetEn: 'in front of Oasis 21', spotSeason: 'winter' },
    spots: [
      { season: 'spring', name: '庄内緑地公園周辺', nameEn: 'Shonai Ryokuchi Park',
        catch: '季節の彩りと、開放感を一枚に。', catchEn: 'Seasonal color and open space, in one shot.',
        desc: '広い芝生と季節の花々。春の桜や新緑を背景に、明るい写真を。', descEn: 'Wide lawns and seasonal flowers. Bright photos framed by spring cherry blossoms and fresh greenery.',
        mapUrl: 'https://maps.app.goo.gl/v2TLAb2xZ2wrv88u6',
        img: 'assets/location-nagoya-spring.webp', imgAlt: '庄内緑地公園の芝生広場と赤いモニュメント', imgAltEn: 'The lawn and red monument at Shonai Ryokuchi Park' },
      { season: 'summer', name: 'ガーデンふ頭臨港緑園', nameEn: 'Garden Pier Rinko Ryokuen',
        catch: '海と空が広がる、爽やかなロケーション。', catchEn: 'A refreshing spot where the sea meets the sky.',
        desc: '水辺と広場の緑を背景に、港ならではの開放感を写真に。', descEn: 'The waterfront and green plazas bring the open feel of the harbor into your photos.',
        mapUrl: 'https://maps.app.goo.gl/TY7FRXSZe7WJiHZq9',
        img: 'assets/location-nagoya-summer.webp', imgAlt: 'ガーデンふ頭の芝生広場と南極観測船ふじ', imgAltEn: 'The lawn at Garden Pier, with the Antarctic research ship Fuji' },
      { season: 'autumn', name: '名城公園', nameEn: 'Meijo Park',
        catch: '緑と水辺に、季節を映して。', catchEn: 'The season, reflected in greenery and water.',
        desc: '木々や芝生、おふけ池を背景に、落ち着きと自然の奥行きを感じる一枚を。', descEn: 'Trees, lawns, and Ofuke Pond create calm photos with natural depth.',
        mapUrl: 'https://maps.app.goo.gl/e3Q5GFvrvEU4iBfc9',
        img: 'assets/location-nagoya-autumn.webp', imgAlt: '名城公園のおふけ池と、木々の向こうに見える名古屋城', imgAltEn: 'Ofuke Pond at Meijo Park, with Nagoya Castle beyond the trees' },
      { season: 'winter', name: '栄駅周辺', nameEn: 'Around Sakae Station', note: '都会的な街並みが魅力', noteEn: 'Stylish city streets',
        catch: '昼も夜も、都会的な一枚を。', catchEn: 'An urban look, day or night.',
        desc: '昼は青空とテレビ塔、夜は街や店舗の明かりを背景に。時間帯を問わず、都会ならではの雰囲気を写真に。', descEn: 'Blue sky and the TV tower by day, city and shop lights after dark — a distinctly urban atmosphere in your photos at any hour.',
        mapUrl: 'https://maps.app.goo.gl/NYJhfg4vKjhtz7J28',
        img: 'assets/location-nagoya-winter.webp', imgAlt: 'オアシス21の水の宇宙船から見た中部電力 MIRAI TOWER と栄の街並み', imgAltEn: 'Chubu Electric Power MIRAI TOWER and the Sakae skyline, seen from Oasis 21' },
    ],
  },
  {
    key: 'gifu', label: '岐阜', labelEn: 'Gifu',
    evening: { place: '岐阜駅周辺', placeEn: 'around Gifu Station', meet: '岐阜駅 南口', meetEn: 'Gifu Station South Exit', spotSeason: 'winter' },
    spots: [
      { season: 'spring', name: '川原町広場周辺', nameEn: 'Around Kawaramachi Hiroba',
        catch: '古い町並みと、春の彩りを。', catchEn: 'Old streets and the colors of spring.',
        desc: '川原町の古い町並み、日中友好庭園、岐阜公園など。風情ある景色を背景に、やわらかな雰囲気の一枚を。', descEn: 'The historic Kawaramachi streets, the Japan-China Friendship Garden, Gifu Park and more — a soft, atmospheric backdrop.',
        access: '岐阜駅からバスで約15分（250円）', accessEn: 'About 15 min by bus from Gifu Station (¥250)',
        mapUrl: 'https://maps.app.goo.gl/Ek6m1ttjTNZU1AsJ6?g_st=ic',
        img: 'assets/location-gifu-spring-hq.webp', imgAlt: '川原町の、石垣と木造の家並みが続く細い坂道', imgAltEn: 'A narrow lane lined with stone walls and wooden houses in Kawaramachi' },
      { season: 'summer', name: '岐阜市役所・メディアコスモス周辺', nameEn: 'Around Gifu City Hall & Media Cosmos',
        catch: '木陰の緑で、涼やかな一枚を。', catchEn: 'Cool, shady greenery for summer.',
        desc: '木陰の多い緑地に、暑い日でも涼めるテラスやスターバックスも。夏でも快適に、爽やかな写真を。', descEn: 'Plenty of shade, plus a terrace and a Starbucks to cool off on hot days — fresh photos in comfort, even in summer.',
        access: '岐阜駅からバスで約15分（250円）', accessEn: 'About 15 min by bus from Gifu Station (¥250)',
        mapUrl: 'https://maps.app.goo.gl/RUGa3BWXUrxph3AU9?g_st=ic',
        img: 'assets/location-gifu-summer-hq.webp', imgAlt: 'メディアコスモス周辺の、木陰が続く並木道と芝生', imgAltEn: 'A shady tree-lined path and lawn around Media Cosmos' },
      { season: 'autumn', name: '清水緑地', nameEn: 'Shimizu Ryokuchi',
        catch: '水と緑の遊歩道で、自然体の一枚を。', catchEn: 'Natural shots along a leafy waterside path.',
        desc: '岐阜駅近くの、川沿いに続く緑地。木々と水辺を背景に、秋の落ち着いた雰囲気の写真を。', descEn: 'A green strip along a stream near Gifu Station. Trees and water set a calm autumn mood.',
        access: '岐阜駅から徒歩約5分', accessEn: 'About 5 min on foot from Gifu Station',
        mapUrl: 'https://maps.app.goo.gl/J5JH9QHbvvrGB24u6?g_st=ic',
        img: 'assets/location-gifu-autumn-hq.webp', imgAlt: '清水緑地の、緑と花に囲まれた木の遊歩道', imgAltEn: 'A wooden boardwalk among greenery and flowers at Shimizu Ryokuchi' },
      { season: 'winter', name: '岐阜駅周辺', nameEn: 'Around Gifu Station', note: '天候に左右されない', noteEn: 'Rain or shine',
        catch: '天候に左右されず、街の一枚を。', catchEn: 'City shots, whatever the weather.',
        desc: '室内撮影は複合商業施設「ACTIVE G」、夜はイルミネーションの夜景。カフェや街並みでの撮影も、緑地へも徒歩5分。', descEn: 'Indoor shots at the ACTIVE G shopping complex, illuminated night views after dark, cafés and streets — and greenery just 5 min away on foot.',
        access: '岐阜駅すぐ', accessEn: 'Right by Gifu Station',
        // 共有リンクの指定がないため、Google マップの「岐阜駅」の検索結果を開く。
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=%E5%B2%90%E9%98%9C%E9%A7%85',
        img: 'assets/location-gifu-winter-station-hq.webp', imgAlt: '岐阜駅周辺の、ビルと緑が見える駅前のデッキ', imgAltEn: 'The deck by Gifu Station, with buildings and greenery' },
    ],
  },
];

// エリア別のランディングページ（nagoya.html / gifu.html）。scripts/area-pages.mjs が
// このデータと PRICING_PLANS / SEASONAL_LOCATIONS / MEETING_POINTS から静的HTMLを生成する。
// key は AREAS・SEASONAL_LOCATIONS の key と同じ。
export const AREA_PAGES = [
  {
    key: 'nagoya', name: '名古屋', city: '名古屋市', eyebrow: 'NAGOYA', columnTag: '名古屋ローカル', columnIds: ['nagoya-compare', 'nagoya', 'nagoya-spots', 'nagoya-date'], compareColumnId: 'nagoya-compare', eveningPlace: '栄エリア',
    title: '名古屋のマッチングアプリ写真撮影｜プロが45分で出張撮影 ¥7,800〜 | PhotoMatch',
    description: '名古屋で、マッチングアプリ用プロフィール写真の出張撮影を予約できます。集合は季節のスポット（秋は名城公園、冬は栄・オアシス21前）。審査済みのプロカメラマンが45分で自然な一枚を撮影。¥7,800〜（税込）、通常3営業日以内に納品。',
    h1: '名古屋でマッチングアプリの写真撮影',
    lead: '名古屋の街並みや公園を背景に、審査済みのプロカメラマンが、アプリ映えする自然な一枚を撮影します。',
    howTo: '季節ごとの集合場所（秋は名城公園のスターバックス、冬は栄のオアシス21前）に集合して、45分で撮影。表情やポーズはカメラマンがリードするので、撮られ慣れていない方も安心です。',
    spotsLead: '庄内緑地公園・ガーデンふ頭・名城公園・栄。季節ごとに、いちばん映えるスポットで撮影できます。',
    ctaTitle: '名古屋で、次のマッチングにつながる一枚を。',
  },
  {
    key: 'gifu', name: '岐阜', city: '岐阜市', eyebrow: 'GIFU', columnTag: '岐阜ローカル', columnIds: ['gifu', 'pro-natural', 'camera-shy', 'outfit'], compareColumnId: 'price', eveningPlace: '岐阜駅周辺',
    title: '岐阜のマッチングアプリ写真撮影｜プロが45分で出張撮影 ¥7,800〜 | PhotoMatch',
    description: '岐阜で、マッチングアプリ用プロフィール写真の出張撮影を予約できます。川原町・清水緑地など季節のスポットに集合して、審査済みのプロカメラマンが45分で撮影。¥7,800〜（税込）。',
    h1: '岐阜でマッチングアプリの写真撮影',
    lead: '川原町の古い町並みや駅近くの緑地を背景に、審査済みのプロカメラマンが、アプリ映えする自然な一枚を撮影します。',
    howTo: '季節ごとのスポットに集合して、45分で撮影。表情やポーズはカメラマンがリードするので、撮られ慣れていない方も安心です。',
    spotsLead: '川原町・メディアコスモス・清水緑地・岐阜駅周辺。季節ごとに、いちばん映えるスポットで撮影できます。',
    ctaTitle: '岐阜で、次のマッチングにつながる一枚を。',
  },
];

// 撮影エリア（AREAS の label、例「名古屋エリア」）に対応する集合場所。
// 撮影日（'YYYY-MM-DD'）を渡すと、季節で変わるエリア（岐阜）はその季節の集合場所を返す。
// 17時以降に始まる撮影（startTime 'HH:MM'）は、季節にかかわらず基本の集合場所（名古屋はオアシス21前、岐阜は岐阜駅）。
// 撮影日を渡さないとき（日付を選ぶ前など）は、基本の集合場所（seasonal つき）を返す。
export const EVENING_START_TIME = '17:00';
export function meetingPointForArea(areaLabel, bookingDate, startTime) {
  const mp = MEETING_POINTS.find((m) => String(areaLabel || '').startsWith(m.label)) || null;
  if (!mp || !mp.seasonal || !bookingDate) return mp;
  if (startTime && String(startTime).slice(0, 5) >= EVENING_START_TIME) return mp;
  const season = seasonForMonth(Number(String(bookingDate).slice(5, 7))).key;
  return { ...mp, ...mp.seasonal[season], season };
}

// 予約の撮影場所（SEASONAL_LOCATIONS のスポット）。撮影日の季節で決まり、17時以降に始まる撮影は
// 暗くなるため固定エリアのスポット（evening.spotSeason、栄駅周辺／岐阜駅周辺）。evening: true を付けて返す。
export function shootingSpotFor(areaLabel, bookingDate, startTime) {
  const area = AREAS.find((a) => a.label === areaLabel);
  const loc = area && SEASONAL_LOCATIONS.find((l) => l.key === area.key);
  if (!loc || !bookingDate) return null;
  if (startTime && String(startTime).slice(0, 5) >= EVENING_START_TIME && loc.evening) {
    const spot = loc.spots.find((s) => s.season === loc.evening.spotSeason);
    return spot ? { ...spot, evening: true, eveningPlace: loc.evening.place, eveningPlaceEn: loc.evening.placeEn } : null;
  }
  const season = seasonForMonth(Number(String(bookingDate).slice(5, 7))).key;
  return loc.spots.find((s) => s.season === season) || null;
}

// 季節で集合場所が変わるエリアの一覧（表示用）：[{ season, label, labelEn, range, rangeEn, detail, detailEn, mapQuery }]。
export function seasonalMeetingList(mp) {
  if (!mp || !mp.seasonal) return [];
  return SEASONS.map((s) => ({ season: s.key, label: s.label, labelEn: s.labelEn, range: s.range, rangeEn: s.rangeEn, ...mp.seasonal[s.key] }));
}

export const mapUrlFor = (mp) => `https://www.google.com/maps?q=${encodeURIComponent(mp.mapQuery)}`;

// お客様の性別（登録時に選ぶ）。「異性スタッフ写真セレクト」は、男性・女性のどちらかを
// 選んだお客様だけが使える（異性のスタッフが写真を選ぶため）。
export const CUSTOMER_GENDERS = [
  { key: 'male', label: '男性', labelEn: 'Male' },
  { key: 'female', label: '女性', labelEn: 'Female' },
  { key: 'other', label: '回答しない', labelEn: 'Prefer not to say' },
];
export const isValidCustomerGender = (g) => CUSTOMER_GENDERS.some((x) => x.key === g);
// 予約画面の「PhotoMatchを何で知りましたか？」（任意）。bookings.referral_source に key を残し、売上管理で集計する。
export const REFERRAL_SOURCES = [
  { key: 'ai', label: 'ChatGPTなどのAI', labelEn: 'ChatGPT or another AI' },
  { key: 'google', label: 'Google検索・Googleマップ', labelEn: 'Google Search / Google Maps' },
  { key: 'sns', label: 'Instagram・XなどのSNS', labelEn: 'Instagram, X or other social media' },
  { key: 'friend', label: '友人・知人の紹介', labelEn: 'A friend or acquaintance' },
  { key: 'agency', label: '結婚相談所の紹介', labelEn: 'My matchmaking agency' },
  { key: 'other', label: 'その他', labelEn: 'Other' },
];
export const isValidReferralSource = (k) => REFERRAL_SOURCES.some((x) => x.key === k);

// ---- 撮影後のアンケート（マイページ。回答は surveys テーブル、運営と担当カメラマンが見る）----
// delivery：納品後（撮影の満足度）。day30：撮影日から SURVEY_DAY30_DAYS 日後（アプリでの変化。メールで案内）。
// 回答は選択肢の key で残し、表示のときに label に直す。type：rating（★1〜5）・scale10（0〜10）・single・multi・number・text。
export const SURVEY_DAY30_DAYS = 30;
const SURVEY_RATING = ['とても不満', '不満', 'ふつう', '満足', 'とても満足'];
export const SURVEY_RATING_LABELS = SURVEY_RATING;
export const SURVEYS = {
  delivery: {
    title: '撮影についてのアンケート', titleEn: 'About your shoot',
    lead: '今後のサービス改善のため、撮影の感想をお聞かせください（数問・任意）。', leadEn: 'Tell us how your shoot went so we can keep improving (a few questions, optional).',
    questions: [
      { id: 'overall', type: 'rating', required: true, label: '撮影全体の満足度', labelEn: 'Overall satisfaction' },
      { id: 'photographer', type: 'rating', required: true, label: 'カメラマンの対応（話しやすさ・緊張をほぐしてくれたか など）', labelEn: 'Your photographer (easy to talk to, helped you relax, etc.)' },
      { id: 'photos', type: 'rating', required: true, label: '納品された写真の満足度', labelEn: 'The photos you received' },
      { id: 'recommend', type: 'scale10', required: true, label: '友人や知人に、PhotoMatchをすすめたいと思いますか？', labelEn: 'How likely are you to recommend PhotoMatch to a friend?', minLabel: 'すすめたくない', minLabelEn: 'Not likely', maxLabel: 'ぜひすすめたい', maxLabelEn: 'Very likely' },
      { id: 'good', type: 'text', label: 'よかった点（あれば）', labelEn: 'What went well (optional)', placeholder: '例：ポーズを細かく教えてくれた', placeholderEn: 'e.g. they guided my poses' },
      { id: 'improve', type: 'text', label: 'もっとこうだったら、と思った点（あれば）', labelEn: 'What could be better (optional)', placeholder: '例：撮影場所をもう少し選びたかった', placeholderEn: 'e.g. more choice of locations' },
    ],
  },
  day30: {
    title: '写真を使ってみてのアンケート', titleEn: 'After using your photos',
    lead: '撮影から1か月ほど経ちました。写真を使ってみての変化をお聞かせください（数問・任意）。', leadEn: 'About a month has passed since your shoot. How have things changed? (a few questions, optional)',
    questions: [
      { id: 'usedMain', type: 'single', required: true, label: '納品された写真を、アプリのメイン写真に使いましたか？', labelEn: 'Did you use a delivered photo as your main photo?',
        options: [{ key: 'main', label: 'メイン写真に使った', labelEn: 'Yes, as my main photo' }, { key: 'sub', label: 'サブ写真だけに使った', labelEn: 'Only as sub photos' }, { key: 'no', label: 'まだ使っていない', labelEn: 'Not yet' }] },
      { id: 'matches', type: 'single', required: true, label: '写真を変えてから、マッチ数はどう変わりましたか？', labelEn: 'How did your matches change after switching photos?',
        options: [{ key: 'muchUp', label: '大きく増えた', labelEn: 'Went up a lot' }, { key: 'up', label: '少し増えた', labelEn: 'Went up a little' }, { key: 'same', label: '変わらない', labelEn: 'No change' }, { key: 'down', label: '減った', labelEn: 'Went down' }, { key: 'unknown', label: 'まだわからない', labelEn: 'Not sure yet' }] },
      { id: 'beforeWeek', type: 'number', label: '写真を変える前の、1週間あたりのマッチ数（だいたいで大丈夫です）', labelEn: 'Matches per week before switching (a rough number is fine)' },
      { id: 'afterWeek', type: 'number', label: '写真を変えた後の、1週間あたりのマッチ数', labelEn: 'Matches per week after switching' },
      { id: 'progress', type: 'multi', label: '写真を変えてから、あったこと（複数選択可）', labelEn: 'What happened after switching (select all that apply)',
        options: [{ key: 'messages', label: 'メッセージが続く人が増えた', labelEn: 'More conversations kept going' }, { key: 'date', label: '実際に会う約束ができた', labelEn: 'I set up a date' }, { key: 'none', label: '特になし', labelEn: 'Nothing in particular' }] },
      { id: 'comment', type: 'text', label: 'ほかに感じた変化や感想（あれば）', labelEn: 'Any other changes or comments (optional)', placeholder: '例：プロフィールを見てもらえる回数が増えた', placeholderEn: 'e.g. more people viewed my profile' },
    ],
  },
};
// アンケートに答えられるか（キャンセルでない・納品済み。day30 は撮影日から30日後から）。
export function surveyAvailable(b, kind, todayIso = jstDateIso()) {
  if (!b || b.status === 'canceled' || b.status === 'pending_payment' || !b.delivered_at) return false;
  if (kind === 'day30') return addDaysToIso(b.booking_date, SURVEY_DAY30_DAYS) <= todayIso;
  return kind === 'delivery';
}
// 回答を表示用の文字にする（運営・カメラマンの画面）。
export function surveyAnswerText(kind, q, value) {
  if (value == null || value === '' || (Array.isArray(value) && !value.length)) return '';
  if (q.type === 'rating') return `${'★'.repeat(value)}${'☆'.repeat(5 - value)}（${SURVEY_RATING[value - 1] || value}）`;
  if (q.type === 'scale10') return `${value} / 10`;
  if (q.type === 'single') return (q.options.find((o) => o.key === value) || {}).label || String(value);
  if (q.type === 'multi') return value.map((v) => (q.options.find((o) => o.key === v) || {}).label || v).join('・');
  return String(value);
}
export const referralSourceLabel = (k) => (REFERRAL_SOURCES.find((x) => x.key === k) || {}).label || '';
export const OPPOSITE_SEX_OPTION_KEY = 'oppositeSexPick';

// 「服装コーディネート」：撮影の前に、アパレル経験のあるコーディネーター（外部の方。profiles.role = 'coordinator'、
// schema.sql の coordinators）が、依頼者と専用のチャット（coord_messages、画像も送れる）でやり取りして、
// 撮影用のコーデを2案（修正1回）提案する。担当は運営が予約ごとに割り当てる（bookings.coordinator_id）。
//   ・申し込めるのは撮影日の COORDINATE_DEADLINE_DAYS 日前まで（予約時、または予約後にマイページから追加）
//   ・カメラマンの報酬の対象外（NON_PAYOUT_OPTION_KEYS）。コーディネーターには、提案を「完了」にしたとき
//     COORDINATE_REWARD を記録し（coordinate_rewards）、完了月末締め・翌月25日に本人の口座へ振り込む
//   ・完了したあとは、撮影日の3日前までのキャンセルでも、このオプションの料金は返金しない（cancellationQuote）
export const COORDINATE_OPTION_KEY = 'coordinate';
export const COORDINATE_DEADLINE_DAYS = 5;
export const COORDINATE_REWARD = 3000; // 税込・1件
// 受付のオン・オフ。false の間は、予約画面とマイページの「オプションを追加」に出さず、決済でも断る。
// すでに申し込み済みの予約（チャット・担当の割り当て・報酬・返金のルール）は、そのまま動く。
// 再開するときは true に戻す。
export const COORDINATE_OPTION_ENABLED = false;
export const hasCoordinate = (b) => ((b && b.options) || []).some((o) => o.key === COORDINATE_OPTION_KEY);
// その撮影日なら申し込めるか（日本時間で、撮影日の5日前まで）。
export function coordinateBookableFor(bookingDate, todayIso = jstDateIso()) {
  if (!COORDINATE_OPTION_ENABLED) return false;
  return !!bookingDate && daysBetweenIso(todayIso, String(bookingDate)) >= COORDINATE_DEADLINE_DAYS;
}
// コーディネートのチャットを使える予約か（申し込み済み・キャンセルされていない）。撮影日を過ぎたら読むだけ。
export const coordinateChatOpen = (b, todayIso = jstDateIso()) => hasCoordinate(b) && b.status !== 'canceled' && String(b.booking_date) >= todayIso;
// 「はじめの質問」：依頼者がコーデのチャットを初めて開いたときに答える（js/coordIntake.js）。何度も聞き返さなくて済むように、
// 身長・なりたい雰囲気などを先にまとめて受け取る。coord_chats.intake に key で保存し、チャットの上に出す。
export const COORD_INTAKE_FIELDS = [
  { key: 'height', type: 'number', required: true, min: 120, max: 220, ja: '身長（cm）', en: 'Height (cm)' },
  { key: 'size', type: 'single', ja: 'ふだんの服のサイズ', en: 'Usual clothing size', short: ['服のサイズ', 'Size'], options: [['S', 'S以下', 'S or smaller'], ['M', 'M', 'M'], ['L', 'L', 'L'], ['XL', 'XL以上', 'XL or larger']] },
  { key: 'looks', type: 'multi', required: true, maxPick: 3, ja: 'なりたい雰囲気（3つまで）', en: 'The look you want (up to 3)', options: [['clean', '清潔感', 'Clean'], ['kind', 'やさしい', 'Kind'], ['fresh', '爽やか', 'Fresh'], ['mature', '大人っぽい', 'Mature'], ['stylish', 'おしゃれ', 'Stylish'], ['natural', '自然体', 'Natural'], ['sincere', '誠実', 'Sincere'], ['any', 'おまかせ', 'Up to you']] },
  { key: 'buy', type: 'single', required: true, ja: '服の買い足し', en: 'Buying new items', options: [['own', '手持ちの服だけで', 'Only clothes I own'], ['some', '必要なら買い足せる', 'I can buy a few if needed']] },
  { key: 'app', type: 'text', max: 60, ja: 'お使いのマッチングアプリ', en: 'Dating app you use', short: ['アプリ', 'App'], placeholder: ['例：Pairs、結婚相談所', 'e.g. Pairs, Tinder'] },
  { key: 'avoid', type: 'text', max: 300, ja: '苦手な服・色、体型で気になるところ', en: 'Clothes, colors or fits to avoid', short: ['苦手・気になる点', 'To avoid'], placeholder: ['例：ぴったりした服は苦手、黒が多い', 'e.g. No tight clothes, I wear a lot of black'] },
  { key: 'note', type: 'text', max: 500, ja: 'そのほか伝えておきたいこと', en: 'Anything else', short: ['そのほか', 'Other'], placeholder: ['自由記入', 'Optional'] },
];
export const COORD_INTAKE_MAX_PHOTOS = 10;
// 「はじめの質問」に答えたとき、チャットに残る1行（英語表示の依頼者には訳して出す）。
export const COORD_INTAKE_MESSAGE = 'はじめの質問に答えました。';
// 入力を確かめて、保存する形にする → { answers, missing: [key] }（画面とサーバーで共用）。
export function normalizeCoordIntake(input) {
  const src = input && typeof input === 'object' ? input : {};
  const answers = {};
  COORD_INTAKE_FIELDS.forEach((f) => {
    const v = src[f.key];
    if (f.type === 'number') {
      const n = Math.round(Number(String(v ?? '').replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))));
      if (n >= f.min && n <= f.max) answers[f.key] = n;
    } else if (f.type === 'single') {
      if (f.options.some(([k]) => k === v)) answers[f.key] = v;
    } else if (f.type === 'multi') {
      const picked = f.options.map(([k]) => k).filter((k) => Array.isArray(v) && v.includes(k)).slice(0, f.maxPick);
      if (picked.length) answers[f.key] = picked;
    } else {
      const text = String(v ?? '').trim().slice(0, f.max);
      if (text) answers[f.key] = text;
    }
  });
  return { answers, missing: COORD_INTAKE_FIELDS.filter((f) => f.required && answers[f.key] === undefined).map((f) => f.key) };
}
// 保存した回答 → [見出し, 答え] の一覧（チャットの上に出す）。
export function coordIntakeRows(answers, lang = 'ja') {
  const en = lang === 'en';
  return COORD_INTAKE_FIELDS.filter((f) => answers && answers[f.key] !== undefined).map((f) => {
    const v = answers[f.key];
    const label = (k) => { const o = (f.options || []).find(([key]) => key === k); return o ? (en ? o[2] : o[1]) : k; };
    const text = f.options ? [].concat(v).map(label).join(en ? ', ' : '・') : f.type === 'number' ? `${v}cm` : String(v);
    return [f.short ? f.short[en ? 1 : 0] : (en ? f.en : f.ja).replace(/（3つまで）| \(up to 3\)|（cm）| \(cm\)/, ''), text];
  });
}
// コーディネーターの報酬の締め：完了した日（日本時間）の月末締め・翌月25日払い。
export const coordinateRewardBasisDate = (r) => jstDateIso(new Date(r.completed_at));

// 「異性スタッフ写真セレクト」でお渡しする内容（bookings.staff_pick_note に JSON 文字列で保存）。
// おすすめの写真3枚（Googleドライブのファイル名＋ひとこと）と、そのうち「いちばんのおすすめ」1枚
// へのコメント。以前の自由入力のテキストは { legacy } として読む。
//   { v: 1, picks: [{ file, note, url }, …3件], best: 0〜2, comment }
// url：その写真の Googleドライブのリンク（2026-12 から必須。カードに写真のサムネイルを出し、タップするとその写真が開く。
// それより前に送った分は url が無いことがあり、そのときはファイル名だけで出す）。
export const STAFF_PICK_COUNT = 3;
export const STAFF_PICK_LIMITS = { file: 120, note: 80, comment: 600, url: 500 };
export const isStaffPickPhotoUrl = (u) => /^https:\/\/(drive|docs)\.google\.com\/[^\s<>"']+$/.test(String(u || '')) && String(u).length <= STAFF_PICK_LIMITS.url;
// Googleドライブの写真のリンク（…/file/d/<ID>/view、…?id=<ID>）からファイルIDを取り出す。フォルダのリンクは '' 。
export function driveFileId(url) {
  if (!isStaffPickPhotoUrl(url)) return '';
  const m = String(url).match(/\/file\/d\/([\w-]{10,})/) || (!/\/folders\//.test(url) && String(url).match(/[?&]id=([\w-]{10,})/));
  return m ? m[1] : '';
}
// カードに出すサムネイルの画像URL（Googleドライブのサムネイル。フォルダが「リンクを知っている全員」に共有されていれば見える）。
// Google が正式に公開している仕組みではないので、読み込めないときはカード側でファイル名だけの表示に戻す。
export function staffPickThumbUrl(url, width = 800) {
  const id = driveFileId(url);
  return id ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${width}` : '';
}
export function parseStaffPick(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  if (text.startsWith('{')) {
    try {
      const p = JSON.parse(text);
      if (p && Array.isArray(p.picks)) return { picks: p.picks, best: Number(p.best) || 0, comment: p.comment || '' };
    } catch (e) { /* 自由入力のテキストとして扱う */ }
  }
  return { legacy: text };
}
// 入力を確かめて整える。{ error } か { value（保存する JSON 文字列）, pick }。
export function normalizeStaffPick(input) {
  const picks = (Array.isArray(input && input.picks) ? input.picks : []).slice(0, STAFF_PICK_COUNT)
    .map((x) => ({ file: String((x && x.file) || '').trim(), note: String((x && x.note) || '').trim(), url: String((x && x.url) || '').trim() }));
  if (picks.length !== STAFF_PICK_COUNT || picks.some((x) => !x.file)) return { error: `おすすめの写真を${STAFF_PICK_COUNT}枚とも入力してください（ファイル名や何枚目か）。` };
  if (picks.some((x) => x.file.length > STAFF_PICK_LIMITS.file)) return { error: `ファイル名は${STAFF_PICK_LIMITS.file}文字以内で入力してください。` };
  if (picks.some((x) => x.note.length > STAFF_PICK_LIMITS.note)) return { error: `写真ごとのひとことは${STAFF_PICK_LIMITS.note}文字以内で入力してください。` };
  const noUrl = picks.findIndex((x) => !x.url);
  if (noUrl >= 0) return { error: `${noUrl + 1}枚目の写真のリンクを貼ってください（Googleドライブで写真を右クリック →「共有」→「リンクをコピー」）。カードに写真が表示されます。` };
  const badUrl = picks.findIndex((x) => !driveFileId(x.url));
  if (badUrl >= 0) return { error: `${badUrl + 1}枚目の写真のリンクは、Googleドライブの写真1枚のリンク（https://drive.google.com/file/d/…）を貼ってください（フォルダのリンクではありません）。` };
  const best = Number(input && input.best);
  if (!Number.isInteger(best) || best < 0 || best >= STAFF_PICK_COUNT) return { error: 'いちばんのおすすめを1枚選んでください。' };
  const comment = String((input && input.comment) || '').trim();
  if (!comment || comment.length > STAFF_PICK_LIMITS.comment) return { error: `いちばんのおすすめへのコメントを、${STAFF_PICK_LIMITS.comment}文字以内で入力してください。` };
  const pick = { picks, best, comment };
  return { pick, value: JSON.stringify({ v: 1, ...pick }) };
}
// 選んだスタッフ（依頼者と異性）。
export const staffPickStaffLabel = (customerGender) => ({ male: '女性スタッフ', female: '男性スタッフ' }[customerGender] || 'スタッフ');
export const staffPickStaffLabelEn = (customerGender) => ({ male: 'a female staff member', female: 'a male staff member' }[customerGender] || 'our staff');
export const needsGenderForOptions = (optionKeys) => (optionKeys || []).includes(OPPOSITE_SEX_OPTION_KEY);

// セレクト専用のスタッフ（profiles.role = 'staff'、schema.sql の staff_pickers）。
// お客様と異性のスタッフだけが選べる（性別が「その他」・未登録のお客様は、どちらのスタッフでも可）。
export const STAFF_PICK_REWARD = 1500; // おすすめを初めて送ったときの報酬（受取先のカメラマンの報酬と一緒に振り込む）
export const STAFF_GENDER_LABELS = { male: '男性', female: '女性' };
export function staffCanPick(staffGender, customerGender) {
  if (customerGender === 'male') return staffGender === 'female';
  if (customerGender === 'female') return staffGender === 'male';
  return staffGender === 'male' || staffGender === 'female';
}
// 報酬の締め：送った日（日本時間）の月末締め・翌月25日払い。
export const staffRewardBasisDate = (r) => jstDateIso(new Date(r.picked_at));
export const staffRewardMonthClosed = (r, todayIso = jstDateIso()) => staffRewardBasisDate(r).slice(0, 7) < todayIso.slice(0, 7);

export const MONITOR_CONDITIONS = [
  '名古屋・岐阜いずれかの集合場所での撮影に来場できる方',
  '現在マッチングアプリで使用中の写真がある方（施策前後の変化の比較にご協力いただきます）',
  '撮影から約1ヶ月後を目安に、任意のアンケートへのご協力をお願いできる方（回答は必須ではありません）',
  'PhotoMatchの実績紹介（お名前・個人が特定できる情報は伏せた状態）にご協力いただける方',
];

export const MONITOR_STEPS = [
  { step: '1', title: '応募フォームから申し込み', titleEn: 'Apply with the form', desc: 'このページの応募フォームから必要事項をご入力ください。', descEn: 'Fill in the application form on this page.' },
  { step: '2', title: '審査結果のご連絡', titleEn: 'We email you the result', desc: '先着順・簡単な審査の上、当選可否をメールでご連絡します（定員に達し次第、締め切りとなります）。', descEn: 'Applications are reviewed first-come, first-served with a simple screening, and we email you the result (applications close once the limit is reached).' },
  { step: '3', title: '通常フローで撮影日を予約', titleEn: 'Book your shoot as usual', desc: '当選後、通常の予約フローからご都合の良い日時をお選びいただけます。', descEn: 'Once you are selected, choose a date and time that suits you through the regular booking flow.' },
  { step: '4', title: '撮影・任意アンケート', titleEn: 'Shoot and optional survey', desc: '撮影から約1ヶ月後を目安に、マッチング数の変化について任意のアンケートにご協力いただきます。', descEn: 'About one month after your shoot, we ask you to take an optional survey about how your match numbers changed.' },
];

// MONITOR_CONDITIONS と同じ順番の英語版（表示専用）。
export const MONITOR_CONDITIONS_EN = [
  'You can come to a meeting point in Nagoya or Gifu for your shoot',
  'You have photos you are currently using on a dating app (we will ask for your help comparing before and after)',
  'You are willing to take an optional survey about one month after your shoot (responding is not required)',
  'You are happy for us to feature your results in PhotoMatch case studies (your name and any identifying details are withheld)',
];

// トップページの「撮影のお悩み・コツ」に載せるコラム（この順）。
export const TOP_COLUMN_IDS = ['pro-natural', 'no-match', 'photo-gap', 'main-sub'];

export const COLUMN_ARTICLES = [
  {
    id: 'nagoya', priority: 1, keyword: 'マッチングアプリ 写真 名古屋', tag: '名古屋ローカル', readMin: 5,
    title: '名古屋でマッチングアプリの写真を撮るなら？自撮り卒業のすすめ',
    lead: '栄・大須・名古屋城――写真映えするスポットが徒歩圏に揃う名古屋は、実はプロフィール撮影に向いた街です。名古屋でマッチングアプリ用の写真を用意する方法を、費用と時間の観点から整理します。',
    image: { src: 'assets/column-nagoya.webp', og: 'assets/column-nagoya-og.jpg', w: 1000, h: 1000, alt: '名古屋城を背景に、木漏れ日の中でカメラマンに撮影される男性。自撮りを卒業し、自然な笑顔で写るイラスト' },
    survey: {
      source: 'partnerAgent', after: 0, percent: '35.5',
      finding: '婚活用の写真を専門の写真館か近所の写真館で撮ってもらった人の合計です。名古屋に限定した調査ではありません。',
      tip: '撮りたい写真を決めてから、友人やプロに頼むか、自分で撮るかを選ぶと、予算を立てやすくなります。',
    },
    related: ['nagoya-spots', 'nagoya-date', 'pro-natural'],
    sections: [
      { h: '名古屋で写真を用意する3つの方法', b: '費用を抑えて試すなら手持ちのスマホで撮影できます。照明や背景をそろえたいときはスタジオ、街並みや緑も入れたいときは屋外の出張撮影が候補です。依頼するときはデータ代を含めた総額を確認しましょう。', link: { href: 'column-nagoya-compare.html', text: '名古屋の撮影サービス5社を比較する' } },
      { h: 'なぜ屋外ロケがマッチングアプリ向きなのか', b: 'マッチングアプリのメイン写真で好まれるのは、スタジオの作り込んだ写真より「休日にたまたま撮れたような自然体の1枚」。栄の街並みや鶴舞公園の緑を背景にすると、清潔感と親しみやすさが同時に伝わります。', link: { href: 'column-nagoya-spots.html', text: '名古屋の季節別おすすめ撮影スポットを見る' } },
      { h: '名古屋・岐阜での撮影は45分', b: 'PhotoMatchでは名古屋と岐阜で45分の撮影を予約できます。名古屋の集合場所は季節によって変わり、17時以降は栄エリアです。写真は通常3営業日以内にお届けします。', link: { href: 'nagoya.html', text: '名古屋エリアの撮影・料金・集合場所を見る' } },
    ],
  },
  {
    id: 'howto-men', priority: 4, keyword: 'マッチングアプリ 写真 撮り方 男', tag: 'ノウハウ', readMin: 6,
    title: 'マッチングアプリでモテる写真の撮り方【男性版・保存必須】',
    lead: 'どの一枚を最初に見せるか、迷っていませんか。表情が伝わるメイン写真と、休日の過ごし方が見えるサブ写真に分けて、撮り方を紹介します。',
    image: { src: 'assets/column-howto-men.webp', og: 'assets/column-howto-men-og.jpg', w: 1000, h: 1000, alt: '白いシャツで自然に笑う男性と、周りに並ぶ3枚の写真（笑顔のアップ・全身・カフェ）。ハートのアイコンが増えていき、いいねが集まるイメージのイラスト' },
    survey: {
      source: 'ibjWomen', after: 0, percent: '78.9',
      finding: '男性のプロフィールで最初に見る項目に、顔写真を挙げた女性の割合です。最大3つまで選べる設問でした。',
      tip: '候補をスマホに小さく並べて、目元と口元が見やすい一枚を探してみましょう。',
    },
    related: ['howto-women', 'main-sub', 'outfit'],
    sections: [
      { h: 'メイン写真は清潔感と自然な笑顔を意識する', b: '第一印象を決めるメイン写真は、上半身・正面・自然な笑顔が鉄則。歯を見せすぎない口角の上げ方、カメラ目線と外しのバランスで印象は大きく変わります。サングラスや帽子で顔が隠れる写真、加工が強すぎる写真は避けましょう。' },
      { h: 'サブ写真で“生活感”と“ギャップ”を見せる', b: 'メインで好印象を持たれても、サブ写真が自撮りばかりだと不安を与えます。全身がわかる私服カット、趣味やアウトドアのシーン、後ろ姿や横顔など、複数の角度で人柄を伝えるのが効果的です。', link: { href: 'column-main-sub.html', text: 'メイン写真とサブ写真の組み合わせ方を読む' } },
      { h: '光と背景で顔を見やすくする', b: '曇りの日は、光がやわらかく顔に回ります。夕方は光が横から入る位置で、目元が暗くなりすぎないか確かめてみてください。背景がにぎやかな場所では、数歩横に移動するだけで看板や人の映り込みを減らせます。', link: { href: 'column-nagoya-spots.html', text: '写真映えする名古屋の撮影スポットを見る' } },
    ],
  },
  {
    id: 'no-match', priority: 6, keyword: 'マッチングアプリ マッチしない 原因 写真', tag: 'お悩み解決', readMin: 5,
    title: 'マッチングアプリでマッチしない原因は写真？見直すべき5つの点',
    lead: '毎日ログインしているのに、なかなかマッチしない。そんなときに写真から見直せる5つのポイントを紹介します。',
    image: { src: 'assets/column-no-match.webp', og: 'assets/column-no-match-og.jpg', w: 1000, h: 1000, alt: '公園のベンチでスマホを見て悩む男性。暗い自撮り・遠くからの写真・集合写真には×、笑顔のアップにはハート、5項目のチェックリストが浮かぶイラスト' },
    survey: {
      source: 'zweiWomen', after: 2, percent: '52.3',
      finding: '相手の婚活写真で避けたい印象に、髪型に清潔感がないことを挙げた女性の割合です。女性の回答で最も多い項目でした。',
      tip: 'メイン写真の候補をスマホに並べ、前髪で目元が隠れていないか、寝ぐせが残っていないかを見比べてみましょう。',
    },
    related: ['selfie', 'photo-refresh', 'main-sub'],
    sections: [
      { h: '① メイン写真が自撮りになっていないか', b: '腕を伸ばした自撮りで表情が硬くなるなら、スマホを少し離してタイマーで撮ってみましょう。友人と話しながら撮ってもらった写真があれば、目元や口元の違いを比べてみてください。', link: { href: 'column-selfie.html', text: '自撮りと他撮りで写りが変わる理由を見る' } },
      { h: '② 顔がはっきり見えるか／③ 写真が1枚だけになっていないか', b: '暗い・遠い・加工が強い写真は、顔の情報が伝わらず敬遠されます。また写真が1枚だけだと情報不足で不安に。3〜5枚を目安に、表情や場面を変えて載せましょう。', link: { href: 'column-main-sub.html', text: '載せる枚数と組み合わせ方を読む' } },
      { h: '④ 清潔感が伝わるか／⑤ 全身がわかる写真があるか', b: '服装・髪型・背景の生活感まで含めて「清潔感」は判断されます。全身写真がないと体型を隠していると受け取られることも。私服の全身カットを1枚入れるのが効果的です。', link: { href: 'column-outfit.html', text: '清潔感が伝わる服装の選び方を読む' } },
    ],
  },
  {
    id: 'selfie', priority: 8, keyword: 'マッチングアプリ 自撮り NG', tag: 'ノウハウ', readMin: 4,
    title: 'マッチングアプリの自撮りと他撮り｜距離・角度・背景で変わる印象',
    lead: '自撮りだと、鏡で見たときと顔の印象が違う。そんなときに試したいカメラの位置と、誰かに撮ってもらうときの頼み方を紹介します。',
    image: { src: 'assets/column-selfie.webp', og: 'assets/column-selfie-og.jpg', w: 1000, h: 1000, alt: '左は薄暗い部屋で見上げるように撮る、こわばった表情の自撮り。右は明るい公園でカメラマンに撮られ、自然に笑う他撮りの対比イラスト' },
    survey: {
      source: 'partnerAgent', after: 0, percent: '20.5',
      finding: '婚活用の写真をスマホやデジカメなどで自分で撮った人の割合です。腕を伸ばす方法とタイマー撮影は区別していません。',
      tip: '自分で撮った写真でも、腕を伸ばした一枚と、スマホを置いて離れた一枚を比べると、顔の写りの違いがわかります。',
    },
    related: ['no-match', 'pro-natural', 'no-photographer'],
    sections: [
      { h: '腕を伸ばした自撮りで気になる3つの点', b: 'スマホが顔に近いと、レンズに近い部分が大きく写ります。下から見上げる角度だと、あごのラインも変わって見えます。いったんスマホを目の高さに置き、背景に気になるものが写っていないかも確認しましょう。' },
      { h: '他撮りは「客観的な魅力」が写る', b: '少し離れた位置から撮る他撮りは、顔の比率が自然で、全身のバランスや雰囲気まで伝わります。第三者の目線で撮られた写真は、見る人に安心感を与えます。', link: { href: 'column-no-photographer.html', text: '撮ってくれる人がいないときの工夫を見る' } },
      { h: 'プロの他撮りなら“自然さ”も演出できる', b: 'カメラマンが表情やポーズをリードするため、「頑張って撮った感」のない自然な1枚に。作り込みすぎず、でも垢抜けて見える——その絶妙なラインを狙えます。', link: { href: 'column-pro-natural.html', text: 'プロの写真が「キメすぎ」に見えない撮り方を読む' } },
    ],
  },
  {
    id: 'outfit', priority: 9, keyword: 'マッチングアプリ 写真 服装', tag: 'ノウハウ', readMin: 4,
    title: 'マッチングアプリ写真の服装｜清潔感が伝わる色と選び方',
    lead: '写真の印象は服装で大きく変わります。マッチングアプリのプロフィールで好印象を与える服の色・シルエット・避けたいアイテムをまとめました。',
    image: { src: 'assets/column-outfit.webp', og: 'assets/column-outfit-og.jpg', w: 1000, h: 1000, alt: '白シャツ・紺のニット・ベージュのチノパン・白いスニーカー・腕時計・革のバッグを並べた服装のイラスト。白・ネイビー・ベージュの色見本にチェックマーク' },
    survey: {
      source: 'zweiWomen', after: 1, percent: '42.4',
      finding: '婚活写真で避けたい印象に、服装に清潔感がないことを挙げた女性の割合です。',
      tip: '鏡の前で立ったときに加えて、椅子に座ったときの襟元やお腹まわりも確かめてみましょう。',
    },
    related: ['first-date-outfit', 'winter-photo', 'howto-men'],
    sections: [
      { h: 'まずは白・ネイビー・ベージュ', b: '明るめの無地は肌をきれいに見せ、清潔感が伝わります。特に白シャツやネイビーのニットは万人受けする鉄板。派手な柄や真っ黒のコーデは顔色が沈みやすいので避けましょう。' },
      { h: 'サイズ感は“ジャストか少しゆとり”', b: 'オーバーサイズすぎると清潔感が損なわれ、ぴったりすぎると窮屈な印象に。体に合ったシルエットが好印象です。撮影当日は1〜2着替えを持参すると、印象違いのカットが撮れます。' },
      { h: '小物で“人柄”をさりげなく', b: '腕時計やメガネなど、悪目立ちしない小物は個性を伝えるのに有効。ただし盛りすぎは禁物です。迷ったらシンプルを選びましょう。', link: { href: 'column-first-date-outfit.html', text: '初デートの服装と、写真との関係を読む' } },
    ],
  },
  {
    id: 'pairs', priority: 10, keyword: 'Pairs メイン写真 コツ', tag: 'アプリ別', readMin: 4,
    title: 'Pairsのメイン写真の選び方｜表情と背景を見比べるコツ',
    lead: 'Pairsのメイン写真にはどれを使う？　似た写真で迷ったときの見比べ方と、サブ写真で人柄を伝える方法を紹介します。',
    image: { src: 'assets/column-pairs.webp', og: 'assets/column-pairs-og.jpg', w: 1000, h: 1000, alt: 'カフェでスマホのプロフィール写真一覧を見る女性。笑顔の1枚だけが光って目に留まり、ストップウォッチのアイコンが第一印象の速さを表すイラスト' },
    survey: {
      source: 'ibjWomen', after: 0, percent: '78.9',
      finding: '男性のプロフィールで最初に見る項目に、顔写真を挙げた女性の割合です。最大3つまで選べる設問で、調査対象はブライダルネットの会員です。',
      tip: 'Pairsに載せる前にも、一覧のように小さく表示して、顔が背景に埋もれていないか見てみましょう。',
    },
    related: ['app-types', 'tapple', 'main-sub'],
    sections: [
      { h: '小さく表示しても表情が伝わるか', b: '写真を選ぶときは、候補をスマホのアルバムで並べてみましょう。顔の向きや笑顔がわかりやすい一枚を選び、拡大したときにピントが合っているかも確かめます。', link: { href: 'column-app-types.html', text: 'アプリの種類ごとの傾向と合う写真を読む' } },
      { h: '避けるべきメイン写真の典型例', b: '友人と写った集合写真（どれが本人か分からない）、加工アプリの盛りすぎ、暗い・遠い写真、証明写真のような無表情。いずれもスワイプされて終わりがちです。' },
      { h: 'サブ写真と“1セット”で設計する', b: 'メインで惹きつけ、サブで人柄を補足する。この流れを1回の撮影でまとめて用意できるのがプロ撮影の強みです。Pairs・With・Omiaiなど複数アプリに使い回せます。', link: { href: 'column-main-sub.html', text: 'サブ写真の選び方と枚数の目安を読む' } },
    ],
  },
  {
    id: 'gifu', priority: 2, keyword: 'マッチングアプリ 写真 岐阜', tag: '岐阜ローカル', readMin: 5,
    title: '岐阜でマッチングアプリの写真を撮るなら？川原町・清水緑地など季節のおすすめスポット',
    lead: '岐阜でプロフィール写真を撮るなら、川原町の古い町並みや駅近くの緑地など、名古屋とはひと味違う落ち着いたロケーションが魅力です。季節ごとのおすすめスポットと、撮影の進め方を紹介します。',
    image: { src: 'assets/column-gifu.webp', og: 'assets/column-gifu-og.jpg', w: 1000, h: 1000, alt: '岐阜・川原町の古い町並みと長良川を背景に、カメラマンに撮影される女性。遠くに金華山と岐阜城が見える、落ち着いた自然体のイラスト' },
    survey: {
      source: 'zweiWomen', after: 0, percent: '31.1',
      finding: '相手の婚活写真で最も重視する点に、雰囲気の良さを選んだ女性の割合です。全国の女性会員の回答で最も多い項目でした。',
      tip: '川原町なら町並みを少し入れた一枚、清水緑地なら緑の中を歩く一枚。服や背景も含めて選んでみましょう。',
    },
    related: ['pro-natural', 'camera-shy', 'outfit'],
    sections: [
      { h: '岐阜は“落ち着いた自然体”が撮りやすい街', b: '岐阜駅周辺は名古屋の繁華街に比べて人の流れがゆったりしていて、周りの目を気にせず撮影に集中しやすいのが特長です。古い町並み、緑地、駅前の街並みと、背景のバリエーションも十分。都会的すぎない、やわらかい雰囲気の写真は「話しかけやすそう」という印象につながり、マッチングアプリのメイン写真にぴったりです。' },
      { h: '春：川原町広場周辺', b: '川原町の古い町並み、日中友好庭園、岐阜公園などが集まるエリアです。格子戸の町家や庭園の緑を背景にすると、落ち着きのある、やわらかな雰囲気の一枚になります。春は新緑や花が加わり、季節感のある写真が撮れます。岐阜駅からバスで約15分（250円）です。' },
      { h: '夏：岐阜市役所・メディアコスモス周辺', b: '木陰が多く、暑い日でも涼めるテラスやカフェがあるエリアです。夏の撮影は汗や日差しで表情が硬くなりがちですが、日陰でこまめに休みながら撮れるので、爽やかな表情を保てます。緑の中の自然光は肌をきれいに見せてくれます。岐阜駅からバスで約15分（250円）です。' },
      { h: '秋：清水緑地／冬：岐阜駅周辺', b: '清水緑地は岐阜駅から徒歩約5分、川沿いに続く緑地です。木々と水辺を背景に、秋らしい落ち着いた写真が撮れます。冬や天気が心配な日は岐阜駅周辺へ。複合商業施設「ACTIVE G」での屋内撮影、夜はイルミネーションの夜景、カフェや街並みでの撮影もでき、天候に左右されません。' },
      { h: '集合場所も季節ごと、撮影は45分', b: 'PhotoMatchの岐阜エリアは、撮影日の季節に合わせた上記のスポットに集合して撮影します（集合は、春は川原町広場、夏はメディアコスモス、秋は清水緑地、冬は岐阜駅南口。17時以降の撮影は岐阜駅南口）。撮影は45分、料金は¥7,800〜（税込）、写真は通常3営業日以内にお届けします。', link: { href: 'gifu.html', text: '岐阜エリアの撮影について詳しく見る' } },
    ],
  },
  {
    id: 'nagoya-spots', priority: 3, keyword: '名古屋 写真映え スポット', tag: '名古屋ローカル', readMin: 5,
    title: '名古屋で写真映えする撮影スポット｜プロフィール写真に向く場所を季節別に紹介',
    lead: 'マッチングアプリのプロフィール写真は、背景の選び方で印象が大きく変わります。名古屋でプロフィール写真に向いている撮影スポットを、季節ごとに紹介します。',
    image: { src: 'assets/column-nagoya-spots.webp', og: 'assets/column-nagoya-spots-og.jpg', w: 1000, h: 1000, alt: '名古屋の春（庄内緑地の桜）・夏（ガーデンふ頭の海辺）・秋（名城公園のいちょう）・冬（栄駅周辺のイルミネーション）で撮影される4つの季節のイラスト' },
    survey: {
      source: 'omiai', after: 0, percent: '44.3',
      finding: '「いいね」をもらうときに、自分の人柄や自分らしさに魅力を感じてほしいと答えた人の割合です。撮影地の人気を調べたものではありません。',
      tip: '散歩が好きなら緑の中の遊歩道、街歩きが好きなら栄の路地など、休日によく行く場所に近い背景を選んでみましょう。',
    },
    related: ['nagoya', 'winter-photo', 'outfit'],
    sections: [
      { h: 'プロフィール写真に向くスポットの条件', b: 'ポイントは3つです。①背景がごちゃごちゃしていないこと（人物が引き立つ）、②自然光が入ること（肌がきれいに見える）、③季節感や雰囲気があること（会話のきっかけになる）。観光名所そのものより、「休日に出かけた先で撮った」ように見える場所が、アプリでは好印象です。', link: { href: 'column-nagoya.html', text: '名古屋で写真を用意する方法と費用を読む' } },
      { h: '春：庄内緑地公園周辺', b: '広い芝生と季節の花々が広がる公園です。春は桜や新緑を背景に、明るく開放感のある写真が撮れます。芝生の上での全身カットや、木陰でのやわらかい表情のカットなど、メイン写真とサブ写真をまとめて撮りやすいスポットです。' },
      { h: '夏：ガーデンふ頭臨港緑園', b: '海と空が広がる、港ならではの開放感が魅力です。水辺と広場の緑を背景にすると、爽やかで健康的な印象の写真になります。夏の強い日差しは、時間帯を選ぶことで、まぶしさを抑えた自然な表情を撮れます。' },
      { h: '秋：名城公園／冬：栄駅周辺', b: '名城公園は、木々や芝生、おふけ池を背景に、落ち着きと自然の奥行きを感じる写真が撮れるスポットです。秋の色づきは、大人っぽく穏やかな雰囲気を後押しします。冬は栄駅周辺へ。昼は青空とテレビ塔、夜は街や店舗の明かりを背景にした写真が撮れ、どちらも都会的で洗練された印象になります。夜の街スナップは、サブ写真にも向いています。' },
      { h: '撮影場所は季節ごとに1か所', b: 'PhotoMatchの名古屋エリアは、撮影日の季節に合わせたスポットで撮影します（春は庄内緑地公園周辺、夏はガーデンふ頭臨港緑園、秋は名城公園、冬は栄駅周辺）。集合場所も季節ごとで、春は庄内緑地公園のグリーンプラザ入口前、夏はファミリーマート名古屋港店前、秋はスターバックス コーヒー 名城公園店前、冬と17時以降の撮影は栄のオアシス21前です。「爽やかに見せたい」「落ち着いた雰囲気にしたい」など、なりたいイメージは、予約後のカウンセリングシートで事前にお伝えください。', link: { href: 'nagoya.html', text: '名古屋エリアの撮影について詳しく見る' } },
    ],
  },
  {
    id: 'main-sub', priority: 5, keyword: 'マッチングアプリ サブ写真 枚数', tag: 'ノウハウ', readMin: 5,
    title: 'マッチングアプリのメイン写真とサブ写真の役割｜何枚・どんな写真を載せる？',
    lead: 'メイン写真には力を入れても、サブ写真はなんとなく選んでいませんか？メインとサブにはそれぞれ役割があります。載せる枚数の目安と、組み合わせ方を解説します。',
    image: { src: 'assets/column-main-sub.webp', og: 'assets/column-main-sub-og.jpg', w: 1000, h: 1000, alt: '木のテーブルに並んだ写真カード。中央に笑顔の大きなメイン写真、まわりに全身・料理・カフェ・街歩きの4枚のサブ写真があり、点線でつながっているイラスト' },
    survey: {
      source: 'omiai', after: 2, percent: '86.4',
      finding: '「いいね」を送るときに、相手の人柄やその人らしさが大切だと答えた人の割合です。',
      tip: '枚数を増やすときは、似た笑顔を重ねるより、服装や好きなことが新たにわかる一枚を選んでみましょう。',
    },
    related: ['howto-men', 'message-continue', 'phone-vs-camera'],
    sections: [
      { h: 'メインは「入口」、サブは「中身」', b: 'メイン写真は、検索結果やおすすめ一覧で目に入る「入口」です。顔がはっきり見えて、明るく、自然に笑っている一枚が基本。一方サブ写真は、プロフィールを開いた人が「どんな人か」を確かめるための「中身」です。全身の雰囲気、休日の過ごし方、表情のバリエーションなど、メインでは伝えきれない情報を補います。', link: { href: 'column-phone-vs-camera.html', text: 'スマホと一眼の写りを比べる' } },
      { h: '枚数の目安は3〜5枚', b: '写真が1枚だけだと情報が足りず、相手は判断に迷います。反対に、似た写真を何枚も並べると、かえって印象が薄まります。メイン1枚＋サブ2〜4枚を目安に、それぞれ違う情報が伝わるように選ぶのがおすすめです。' },
      { h: 'サブ写真の組み合わせ例', b: '①私服の全身カット（体型や服装の雰囲気が伝わる）、②横顔や目線を外した自然な表情（素の雰囲気が伝わる）、③趣味や好きな場所でのカット（会話のきっかけになる）、④服装や場所を変えた雰囲気違いのカット（意外な一面が伝わる）。この4つから選ぶと、バランスのよいプロフィールになります。' },
      { h: '避けたいサブ写真', b: '本人がどれかわからない集合写真ばかり、加工が強すぎる写真、何年も前の写真、顔が小さすぎて見えない写真は避けましょう。食べ物や風景だけの写真も、多すぎると本人の情報が減ってしまいます。入れるなら1枚までにして、本人が写った写真を中心にします。', link: { href: 'column-no-match.html', text: 'マッチしない写真の5つのチェックポイントを読む' } },
      { h: '1回の撮影でメインとサブをまとめて', b: 'メインとサブを別々の日に用意するのは大変です。PhotoMatchの撮影は45分で、場所や向き、表情を変えながら撮影し、スタンダードプランなら20枚をお届けします。その中からメインとサブを選べるので、統一感のあるプロフィールが一度に揃います。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'camera-shy', priority: 7, keyword: '写真 苦手 笑顔 コツ', tag: 'お悩み解決', readMin: 5,
    title: '写真が苦手でも大丈夫？撮影当日の流れと自然な笑顔のコツ',
    lead: '「写真を撮られるのが苦手」「笑顔がぎこちなくなる」――そんな方こそ、プロに撮ってもらう価値があります。撮影当日の流れと、自然な表情で写るためのコツを紹介します。',
    image: { src: 'assets/column-camera-shy.webp', og: 'assets/column-camera-shy-og.jpg', w: 1000, h: 1000, alt: '照れて口元を手で隠して笑う女性と、優しく話しかけるカメラマン。緊張がほぐれていく様子のイラスト' },
    survey: {
      source: 'zweiWomen', after: 2, percent: '47.1',
      finding: '相手の婚活写真で避けたい印象として、表情が暗いことを挙げた女性の割合です。',
      tip: 'レンズを見ると緊張する方は、撮影中に好きな食べ物の話をしてみてください。話し終わりの笑顔も撮ってもらえます。',
    },
    related: ['grooming', 'pro-natural', 'outfit'],
    sections: [
      { h: '写真が苦手な人ほど、プロ撮影が向いている', b: '写真への苦手意識の多くは、「どこに立てばいいか」「どんな顔をすればいいか」がわからないことから生まれます。プロの撮影では、立ち位置やポーズ、目線をカメラマンが一つずつリードします。自分で考える必要がないので、表情づくりだけに集中できます。', link: { href: 'column-pro-natural.html', text: 'プロの撮影で自然に写るコツを読む' } },
      { h: '撮影当日の流れ', b: '予約後、カウンセリングシートで「なりたい雰囲気」や「気になる部分」を事前に伝えられます。当日は集合場所でご挨拶し、撮影イメージを確認してから撮影へ。撮影は45分で、終わったらその場で解散です。写真は通常3営業日以内にお届けするので、仕上がりを見てからメインとサブを選べます。' },
      { h: '自然な笑顔のコツ', b: '「笑ってください」と言われて作る笑顔より、会話の中でこぼれる表情のほうが自然に写ります。撮影中はカメラマンと話しながら撮るのがおすすめです。ほかにも、息を吐いてから口角を上げる、歩きながら撮る、カメラから目線を外したカットを入れる、といった方法で、表情のこわばりがほぐれます。' },
      { h: '前日・当日にできる準備', b: '前日はしっかり眠り、顔のむくみを防ぎましょう。当日は髪を整え、服は清潔感のある普段着で。着替えを1〜2着持っていくと、雰囲気違いのカットが撮れます。リップやハンドクリームなど、身だしなみを整える小物もあると安心です。' },
      { h: '緊張していても大丈夫', b: '撮影の最初は、誰でも緊張しています。数分たつと場の空気に慣れて、表情がやわらかくなっていくことがほとんどです。緊張している様子も含めて、カメラマンは何度も見てきています。「写真が苦手です」と最初に伝えてもらえれば、それに合わせて進めます。', link: { href: 'meeting-points.html', text: '集合場所・撮影当日の案内を見る' } },
    ],
  },
  {
    id: 'omiai-with', priority: 11, keyword: 'Omiai with 写真', tag: 'アプリ別', readMin: 5,
    title: 'Omiai・withのプロフィール写真｜誠実さと人柄が伝わる選び方',
    lead: '写真の基本はどのアプリでも同じですが、アプリによって利用者が重視するポイントは少しずつ違います。Omiaiとwithで、それぞれの特徴に合わせた写真の選び方を紹介します。',
    image: { src: 'assets/column-omiai-with.webp', og: 'assets/column-omiai-with-og.jpg', w: 1000, h: 1000, alt: '水色のシャツで誠実に微笑むメイン写真と、料理・カフェで読書・登山のサブ写真。握手のアイコンとハートのアイコンが点線でつながるイラスト' },
    survey: {
      source: 'marriage', after: 2, percent: '44.5',
      finding: '相手のプロフィールから知りたいことに、人柄を挙げた割合です。婚活サービス「ブライダルネット」での複数回答の調査です。',
      tip: 'Omiaiやwithで趣味を紹介するときは、何を楽しんでいるかが伝わる写真を添えてみましょう。',
    },
    related: ['app-types', 'pairs', 'main-sub'],
    sections: [
      { h: '基本はどのアプリでも共通', b: '顔がはっきり見えること、明るく自然な笑顔であること、清潔感があること。この3つはどのアプリでも欠かせません。そのうえで、アプリの雰囲気や利用者が重視する点に合わせて、メインとサブの選び方を調整すると、より効果的です。', link: { href: 'column-app-types.html', text: 'アプリの種類ごとの傾向を読む' } },
      { h: 'Omiai：誠実さと清潔感を前面に', b: 'Omiaiは、真剣な出会いを求める人が多いアプリとして知られています。メイン写真は、落ち着いた服装で顔がはっきり見える、明るい一枚がおすすめです。ジャケットや襟付きのシャツのカットを1枚入れると、誠実な印象が伝わります。奇抜な写真や強い加工は控えめにしましょう。' },
      { h: 'with：人柄と趣味が伝わるサブ写真を', b: 'withは、性格や価値観をきっかけに出会うことを大切にしているアプリです。プロフィール文と写真の一貫性があると、好印象につながります。趣味や好きな場所、自然体の表情など、会話のきっかけになるサブ写真を入れると、メッセージのやり取りも始めやすくなります。' },
      { h: '複数のアプリで使い回すなら', b: 'フォーマル寄りとカジュアル寄りの2パターンを撮っておくと便利です。Omiaiではフォーマル寄りの写真をメインに、withではカジュアル寄りの写真をメインにするなど、アプリごとに入れ替えられます。撮影当日に着替えを1着持っていけば、1回の撮影で両方を用意できます。' },
      { h: 'Pairsの写真もチェック', b: 'Pairsなどほかのアプリでも、メイン写真の考え方は共通です。いいねが増えるメイン写真の条件は、別のコラムで詳しく紹介しています。', link: { href: 'column-pairs.html', text: 'Pairsのメイン写真の選び方を読む' } },
    ],
  },
  {
    id: 'app-types', priority: 4.5, keyword: 'マッチングアプリ 種類 写真', tag: 'アプリ別', readMin: 6,
    title: 'マッチングアプリの種類別｜アプリごとの傾向と、合うプロフィール写真の選び方',
    lead: '同じ写真でも、アプリによって伸び方は変わります。利用者の目的や、相手を探す画面のつくりが違うからです。マッチングアプリを5つのタイプに分けて、それぞれの傾向と相性のよい写真を紹介します。',
    image: { src: 'assets/column-app-types.webp', og: 'assets/column-app-types-og.jpg', w: 1000, h: 1000, alt: '5台のスマホに、シャツ・白T・アップ・カフェ・ジャケットと、タイプの違う同じ男性のプロフィール写真が並ぶ。アプリごとに合う写真が違うことを表したイラスト' },
    survey: {
      source: 'marriage', after: 1, percent: '36.1',
      finding: '相手のプロフィールで知りたいことに、結婚観を挙げた割合です。婚活サービスの会員が複数回答した結果です。',
      tip: '結婚を意識しているなら、一緒に過ごしたい休日を自己紹介に一文書き、写真でその場面を補う方法もあります。',
    },
    related: ['pairs', 'omiai-with', 'main-sub'],
    sections: [
      { h: 'アプリによって「最初に見られるもの」が違う', b: 'アプリ選びでまず違うのは、利用者の目的（結婚を意識した出会いか、気軽な出会いか）と、相手を探す画面のつくり（一覧で並ぶか、1人ずつスワイプするか）です。真剣度が高いアプリでは「誠実そうか」が、スワイプ型のアプリでは「ひと目で印象が伝わるか」が重視されやすくなります。顔がはっきり見える・明るい・自然な笑顔・清潔感、という基本はどのアプリでも共通。そのうえで、アプリのタイプに合わせてメイン写真とサブ写真の選び方を調整すると、より結果につながります。' },
      { h: '① 婚活寄り（Omiai・ゼクシィ縁結び など）：誠実さと清潔感', b: '結婚を意識した真剣な出会いを求める人が多いタイプです。メイン写真は、顔がはっきり見える明るい1枚に、落ち着いた服装を合わせるのがおすすめ。サブ写真にジャケットや襟付きシャツのカットを1枚入れると、誠実な印象が伝わります。休日の過ごし方がわかる自然なカットも、「一緒に過ごすイメージ」につながります。奇抜な写真、強い加工、お酒の席の写真は控えめにしましょう。' },
      { h: '② 総合型（Pairs など）：明るい第一印象と、話題になるサブ写真', b: '利用者が多く、年代や目的も幅広いタイプです。たくさんのプロフィールが並ぶ中で目に留まるよう、メイン写真は明るい背景で表情がよく見える1枚を。プロフィールを開いてもらった後は、サブ写真で人柄を伝えます。趣味や好きな場所でのカットは、共通の話題（Pairsなら「コミュニティ」など）とつながり、メッセージのきっかけになります。' },
      { h: '③ スワイプ型（タップル・Tinder・Bumble など）：ひと目で伝わる1枚', b: '写真が画面いっぱいに表示され、1人ずつ「いいね」か「スキップ」を選ぶタイプです。判断は一瞬なので、写真の比重がとても大きくなります。メイン写真は顔が大きめに写り、背景がすっきりした明るい1枚に。2枚目以降に全身や、趣味・おでかけ先のカットを入れて、スワイプしながら人柄が伝わる順番にします。タップルは趣味をきっかけにした出会い、Bumbleは女性から最初のメッセージを送る仕組みが特徴なので、趣味が伝わる写真や、話しかけやすそうな柔らかい表情が効果的です。', link: { href: 'column-tapple.html', text: 'タップルの写真選びを詳しく読む' } },
      { h: '④ 価値観重視（with など）：人柄が伝わる自然体', b: '性格診断や価値観をきっかけに出会うことを大切にしているタイプです。写真とプロフィール文の雰囲気がそろっていると、好印象につながります。作り込んだ1枚より、自然な笑顔や、横顔・目線を外したカットなど、素の雰囲気が伝わる写真を。趣味や好きなことの写真は、価値観の近さを感じてもらうきっかけになります。' },
      { h: '⑤ 審査制・ハイステータス系（東カレデート など）：品のよさと写真のクオリティ', b: '入会時に審査があるタイプでは、写真の印象が審査にも、その後の出会いにも関わります。きれいめの服装と、すっきりした街並みやホテルラウンジのような落ち着いた背景で、品のよさが伝わる写真がおすすめです。自撮りや画質の粗い写真は避け、明るさや構図の整った写真を用意しましょう。' },
      { h: '早見表：タイプ別のメイン写真のポイント', b: '婚活寄り＝誠実さ・清潔感（落ち着いた服装）／総合型＝明るい第一印象（表情がよく見える）／スワイプ型＝ひと目で伝わる（顔大きめ・背景すっきり）／価値観重視＝自然体（素の表情）／審査制・ハイステータス系＝品のよさ（きれいめの服装と背景）。どのタイプでも、メイン1枚＋サブ2〜4枚を、それぞれ違う情報が伝わるように選ぶのが基本です。', link: { href: 'column-main-sub.html', text: 'メイン写真とサブ写真の選び方を読む' } },
      { h: '複数のアプリを使うなら、2パターン撮っておく', b: 'アプリを併用するなら、きれいめ（ジャケット・襟付き）とカジュアル（ニット・Tシャツ）の2パターンを撮っておくと便利です。婚活寄りや審査制のアプリではきれいめを、スワイプ型や価値観重視のアプリではカジュアルをメインにするなど、アプリごとに入れ替えられます。PhotoMatchの撮影は45分で、着替えを1着持ってくれば両方を撮影できます。予約後のカウンセリングシートで使っているアプリを選べるので、事前に伝えておきましょう。どの写真をメインにするか迷ったら、異性のスタッフが好印象な3枚を選ぶオプション「異性スタッフ写真セレクト」も利用できます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'photo-gap', priority: 13, keyword: 'マッチングアプリ 写真と違う 実物', tag: 'お悩み解決', readMin: 4,
    title: '「写真と違う」と思われたくない｜マッチングアプリで実物とのギャップをなくす写真の選び方',
    lead: '「会ったら写真と違うと思われたらどうしよう」「盛れた写真を使うべき？」――マッチングアプリでよくある悩みです。初デートでがっかりされないための、写真の考え方をまとめました。',
    image: { src: 'assets/column-photo-gap.webp', og: 'assets/column-photo-gap-og.jpg', w: 1000, h: 1000, alt: 'カフェで待ち合わせ。スマホのプロフィール写真と同じ笑顔でやって来た男性に、女性がほっとして笑顔を向けるイラスト' },
    survey: {
      source: 'zweiAll', after: 0, percent: '60.0',
      finding: '実際に会ったとき、写真よりも印象が悪かった経験があると答えた人の割合です。「かなり」と「やや」の合計で、原因が加工だったかはわかりません。',
      tip: '今の髪型や眼鏡で写った最近の一枚を入れると、待ち合わせの目印にもなります。',
    },
    related: ['main-sub', 'first-date-outfit', 'pro-natural'],
    sections: [
      { h: 'ギャップが生まれるのは「盛りすぎ」の写真', b: '加工アプリで肌や輪郭を大きく変えた写真、何年も前の写真、奇跡の1枚だけを載せたプロフィールは、会ったときの「あれ？」につながりやすくなります。マッチングはしても、2回目につながらない原因になることもあります。' },
      { h: '目指すのは「いちばん良い日の、いつもの自分」', b: '大切なのは、実物より良く見せることではなく、実物の良さがきちんと伝わることです。明るい場所で、自然な笑顔で、清潔感のある服装で撮った写真なら、会ったときに「写真どおりの人だ」と安心してもらえます。' },
      { h: 'サブ写真で「実物の情報」を足す', b: 'メイン写真に加えて、全身が分かる写真や、横顔・自然な表情の写真をサブに入れると、体型や雰囲気のイメージが具体的になり、会ったときのギャップが小さくなります。メイン1枚＋サブ2〜4枚が目安です。', link: { href: 'column-main-sub.html', text: 'メインとサブの組み合わせ方を読む' } },
      { h: '加工より「撮り方」で印象は変わる', b: '同じ人でも、光の向き・背景・表情の作り方で、写真の印象は大きく変わります。PhotoMatchの撮影は、加工に頼らず、自然光と会話の中の表情で撮影します。名古屋・岐阜で45分、メイン写真もサブ写真もまとめてそろいます。「写真どおり」の自分で会いに行きませんか。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'first-date-outfit', priority: 14, keyword: 'マッチングアプリ 初デート 服装', tag: 'お悩み解決', readMin: 4,
    title: 'マッチングアプリの初デート、何を着ていく？｜清潔感が伝わる服装と、写真との意外な関係',
    lead: '「初デートに何を着ていけばいいか分からない」という悩みはとても多いもの。好印象につながる服装の基本と、プロフィール写真とそろえるとよい理由を紹介します。',
    image: { src: 'assets/column-first-date-outfit.webp', og: 'assets/column-first-date-outfit-og.jpg', w: 1000, h: 1000, alt: '初デートの前に、紺のニットと白いシャツを手に鏡の前でどちらを着るか考える男性。ベッドにはベージュのチノパンと白いスニーカー' },
    survey: {
      source: 'dateOutfit', after: 0, percent: '73.4',
      finding: '初デートで清潔感を損なうと感じる点に、服のシワやヨレ、汚れを挙げた女性の割合です。',
      tip: '服を決めたら、当日の髪型で上着まで着て、顔まわりと襟元を一緒に確認してみましょう。',
    },
    related: ['outfit', 'nagoya-date', 'second-date'],
    sections: [
      { h: '基本は「清潔感」と「サイズ感」', b: 'おしゃれさより、まずは清潔感。シワや毛玉のない服、汚れていない靴、整えた髪と爪が基本です。服は体に合ったサイズを選び、白・ネイビー・ベージュなど明るめの無地を中心にすると、誰からも好印象になりやすいです。', link: { href: 'column-outfit.html', text: '写真映えする服の色と選び方を読む' } },
      { h: 'お店と場所に合わせる', b: '初デートは、カフェなどでお茶をする1〜2時間くらいが定番です。きれいめカジュアル（襟付きシャツやニット＋きれいめのパンツなど）なら、カフェでも街歩きでも浮きません。気合いの入りすぎた服や、ラフすぎる部屋着風の服は避けましょう。', link: { href: 'column-nagoya-date.html', text: '名古屋の初デートにおすすめのエリアを見る' } },
      { h: 'プロフィール写真と「同じ雰囲気」で行く', b: '意外と大切なのが、プロフィール写真の印象とそろえることです。写真とかけ離れた服装だと、相手は「写真と違う」と感じやすくなります。逆に、写真と同じ系統の服で行けば、「写真のとおりの人だ」と安心してもらえ、会話もスムーズに始まります。' },
      { h: 'デートで着る服で、写真を撮っておく', b: 'PhotoMatchの撮影では、初デートに着ていけるきれいめの服で撮るのがおすすめです。着替えを1〜2着持ってくれば、雰囲気違いの写真もまとめて撮れます。服装に迷ったら、予約後のカウンセリングシートで相談できます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'message-continue', priority: 15, keyword: 'マッチングアプリ メッセージ 続かない', tag: 'お悩み解決', readMin: 4,
    title: 'マッチングしてもメッセージが続かない…｜会話が広がるプロフィールと写真の作り方',
    lead: '「マッチングはするのに、数往復でメッセージが途切れてしまう」――よくある悩みですが、原因はメッセージの文章だけでなく、プロフィールにあることも少なくありません。',
    image: { src: 'assets/column-message-continue.webp', og: 'assets/column-message-continue-og.jpg', w: 1000, h: 1000, alt: 'ソファでスマホのメッセージ画面を見る男性。相手のプロフィール写真から、コーヒー・カメラ・山・犬・ラーメンなど会話の話題のアイコンが広がるイラスト' },
    survey: {
      source: 'tapple', after: 0, percent: '57.3',
      finding: 'メッセージ交換が楽しいと感じる場面に、会話がスムーズでテンポよく進むときを挙げた割合です。',
      tip: '質問を一つに絞り、自分の話を短く添えると、相手が返信する話題を選びやすくなります。',
    },
    related: ['self-intro', 'main-sub', 'second-date'],
    sections: [
      { h: '話題がないと、メッセージは続かない', b: 'メッセージが続かないとき、多くの場合は「何を話せばいいか分からない」状態です。プロフィールに相手が質問したくなる材料がないと、挨拶と自己紹介だけで終わってしまいます。' },
      { h: '最初のメッセージは「相手のプロフィール」から', b: '「はじめまして」だけでなく、相手の趣味や写真に触れて、答えやすい質問を1つ添えると返信が来やすくなります。質問攻めにせず、自分のことも少し話して、会話のキャッチボールを意識しましょう。', link: { href: 'column-self-intro.html', text: '会話が続く自己紹介文の書き方を読む' } },
      { h: 'サブ写真は「話題のタネ」になる', b: '趣味の様子、好きな場所、休日の過ごし方が分かる写真があると、相手から「これはどこですか？」「何をしているんですか？」と話しかけてもらいやすくなります。写真は見た目を伝えるだけでなく、会話のきっかけを作る役割もあるのです。', link: { href: 'column-main-sub.html', text: '話題になるサブ写真の選び方を読む' } },
      { h: '話しかけたくなるプロフィールを、写真から', b: 'PhotoMatchの撮影では、名古屋・岐阜の季節のスポットで、表情や雰囲気の違うカットをまとめて撮影します。メイン写真で目に留まり、サブ写真で話が広がるプロフィールを、1回の撮影でそろえませんか。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'second-date', priority: 16, keyword: 'マッチングアプリ 2回目のデート 続かない', tag: 'お悩み解決', readMin: 4,
    title: '初デートの後、2回目につながらない｜マッチングアプリで次につなげるための見直しポイント',
    lead: '「初デートまでは行けるのに、2回目の約束につながらない」という悩みもよく聞きます。デートの中身だけでなく、会う前の印象づくりも見直してみましょう。',
    image: { src: 'assets/column-second-date.webp', og: 'assets/column-second-date-og.jpg', w: 1000, h: 1000, alt: '初デートの帰り道、カフェを出て並んで歩く男女。男性が次に行く場所を指さし、女性が笑顔でうなずくイラスト' },
    survey: {
      source: 'dateTalk', after: 1, percent: '36.1',
      finding: '付き合う前のデートで、実際に会話が弾んだ、または弾みそうな話題に趣味や特技を挙げた人の割合です。複数回答で最も多かった話題です。',
      tip: '「最近はどんなものを作ったの？」など、相手が楽しそうに話した趣味について、もう一歩聞いてみましょう。',
    },
    related: ['first-date-outfit', 'nagoya-date', 'photo-gap'],
    sections: [
      { h: '初デートは「短め」で「もう少し話したい」を残す', b: '初デートは、カフェで1〜2時間くらいが目安です。長すぎると疲れてしまい、印象がぼやけます。「もう少し話したかった」くらいで切り上げると、次の約束につなげやすくなります。別れたあとは、その日のうちにお礼のメッセージを送りましょう。' },
      { h: '話すより「聞く」を意識する', b: '自分の話ばかりにならないよう、相手の話に興味を持って質問し、相づちを打ちながら聞くことが大切です。共通の話題が見つかったら、「今度そこに行ってみませんか」と、自然に次の予定の話につなげられます。' },
      { h: '「写真との差」が、2回目を遠ざけることも', b: '会ってみて、写真の印象と大きく違うと、それだけで次に進みにくくなることがあります。加工の強い写真や昔の写真ではなく、今の自分が自然に写った写真を使うことが、初デートの「第一印象」を守ることにつながります。', link: { href: 'column-photo-gap.html', text: '実物とのギャップをなくす写真の選び方を読む' } },
      { h: '会う前から、印象を整えておく', b: 'プロフィール写真は、実際に会う前の「もう一つの第一印象」です。PhotoMatchでは、名古屋・岐阜で45分、プロのカメラマンが自然な表情を引き出して撮影します。写真どおりの自分で会いに行けば、2回目につながる初デートの土台ができます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'pro-natural', priority: 6.5, keyword: 'マッチングアプリ 写真 プロ バレる', tag: 'お悩み解決', readMin: 3,
    title: 'マッチングアプリの写真、プロに頼むとバレる？｜自然に写るコツと聞かれたときの答え方',
    lead: 'プロに頼んだと気づかれたら、気合いが入りすぎだと思われそう。そんな心配があるときは、初めて会う日の服装や表情を思い浮かべてみてください。撮影の頼み方から、写真について聞かれたときの答え方まで紹介します。',
    image: { src: 'assets/column-pro-natural.webp', og: 'assets/column-pro-natural-og.jpg', w: 1000, h: 1000, alt: '街路樹の歩道を、カメラを持った女性カメラマンと笑い合いながら歩く男性。スタジオではなく街なかで自然体のまま撮影するイラスト' },
    survey: {
      source: 'tinder', after: 0, percent: '85',
      finding: 'アプリのプロフィールで本当の自分を表現することが大切だと答えた人の割合です。プロが撮ったと気づくかを聞いた設問ではありません。',
      tip: '撮影を頼むときは、ポーズを決めた一枚と、歩きながら話している一枚を撮り比べてみましょう。',
    },
    related: ['camera-shy', 'no-photographer', 'phone-vs-camera'],
    sections: [
      { h: 'プロの写真だと気づく人もいます', b: '背景のぼけ方や整った光を見て、プロが撮ったのかなと思う人もいます。そんなときに役立つのが、普段のあなたが伝わる一枚です。たとえば、いつも着ているシャツで、よく散歩する場所に似た並木道を歩いてみましょう。' },
      { h: '「自然に」を、具体的な動きに置き換える', b: 'カメラの前で笑顔を保つのが苦手なら、「歩いているところで名前を呼んでもらえますか」とお願いしてみてください。振り向いたところで一枚、会話が始まってからもう一枚。どちらの表情が自分らしいか、撮り比べるとわかりやすくなります。', link: { href: 'column-camera-shy.html', text: '写真が苦手な人向けの撮影当日の流れ' } },
      { h: 'メインとサブで、違う一面を見せる', b: 'メインに明るい顔写真を選んだら、次は最近のお出かけの写真を並べます。たとえば、旅行先で地図を見ている一枚なら、行き先の話もできます。顔の輪郭や肌の質感が写真ごとに大きく変わっていないかも見比べましょう。', link: { href: 'column-photo-gap.html', text: '会ったときにギャップが出にくい写真の選び方' } },
      { h: '「誰に撮ってもらったの？」と聞かれたら', b: '「自分の写真が少なかったから、カメラマンさんにお願いしたよ」とそのまま話して大丈夫です。「栄で撮ったんだけど、夕方の街がきれいだったよ」と撮影場所の話を添えるのも一案です。実際に楽しかったことを一つ思い出してみてください。' },
      { h: '予約後に、好きな写真の雰囲気を伝える', b: 'PhotoMatchでは予約後のカウンセリングシートに、なりたい雰囲気や気になる部分を書けます。「友人と話しているときのように笑いたい」など、普段の場面を一つ書いてみましょう。名古屋・岐阜で45分の撮影枠を選べます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'howto-women', priority: 4.2, keyword: 'マッチングアプリ 写真 女性', tag: 'ノウハウ', readMin: 5,
    title: '【女性版】マッチングアプリでいいねが増える写真の撮り方｜盛りすぎず「会ってみたい」と思われる1枚',
    lead: '「いいねはもらえるけれど、合う人となかなかマッチしない」――女性によくある悩みです。どんな人から選ばれるかは、写真で大きく変わります。誠実な相手に「会ってみたい」と思ってもらえる写真の撮り方を紹介します。',
    image: { src: 'assets/column-howto-women.webp', og: 'assets/column-howto-women-og.jpg', w: 1000, h: 1000, alt: '淡いラベンダーのブラウスで明るく笑う女性と、全身・カフェ・海辺のサブ写真。女性カメラマンが撮影し、ハートが集まるイラスト' },
    survey: {
      source: 'zweiMen', after: 1, percent: '38.3',
      finding: '相手の婚活写真で避けたい印象に、加工が強すぎることを挙げた男性の割合です。',
      tip: '加工前の写真と並べて、目元や輪郭、肌の質感が普段の自分から離れていないか見比べてみてください。',
    },
    related: ['photo-gap', 'main-sub', 'camera-shy'],
    sections: [
      { h: 'メイン写真は「顔がはっきりわかる、明るい笑顔」', b: 'メイン写真は、顔がはっきり見える上半身のカットが基本です。マスクやサングラス、顔を隠すスタンプ、遠くから撮った写真は、どんな人かが伝わらず、真剣な相手ほど見送ってしまいます。明るい自然光の下で、少し口角を上げた笑顔を。正面から少しだけ角度をつけると、表情がやわらかく見えます。' },
      { h: '加工は「肌を整える」程度まで', b: '輪郭や目の大きさまで変える加工は、会ったときに「写真と違う」と思われる原因になります。肌の明るさやトーンを少し整えるくらいにとどめ、いちばん良い日の「いつもの自分」が写っている写真を選びましょう。盛りすぎない写真のほうが、初デートでの安心感にもつながります。', link: { href: 'column-photo-gap.html', text: '実物とのギャップをなくす写真の選び方を読む' } },
      { h: 'サブ写真で「雰囲気」と「休日の過ごし方」を', b: 'サブ写真には、全身がわかる1枚と、カフェや旅行、趣味など休日の様子がわかる写真を。友人と写った写真は、どれが本人かわかりにくくなるので少なめにします。露出の多い服より、普段のきれいめな服装のほうが、誠実な相手から選ばれやすくなります。', link: { href: 'column-main-sub.html', text: 'メインとサブの組み合わせ方を読む' } },
      { h: '服は「淡い色」で顔まわりを明るく', b: '白・ベージュ・淡いブルーやラベンダーなど、やわらかい色は顔まわりを明るく見せ、親しみやすい印象になります。首元がすっきりしたトップスを選ぶと、顔の印象がはっきりします。大きな柄より無地のほうが、写真では上品にまとまります。' },
      { h: '女性カメラマンの指名もできます', b: 'フォトマッチでは、女性カメラマンの指名や、同伴者ありでの撮影もご相談いただけます。撮影は名古屋・岐阜の季節のロケーションで45分。カメラマンと話しながら撮るので、作った笑顔ではなく自然な表情が残ります。メインもサブも、1回の撮影でそろえられます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'age-30-40', priority: 4.3, keyword: '30代 男性 マッチングアプリ 写真 例 40代', tag: 'ノウハウ', readMin: 3,
    title: '30代・40代男性のマッチングアプリ写真｜顔・全身・趣味の3枚の組み合わせ例',
    lead: 'スーツ姿の写真はあるけれど、休日の写真がほとんどない。そんなときは「顔・全身・趣味」の3枚を並べて、何が足りないかを確認しましょう。30代・40代の男性を想定した、服装と構図の例を紹介します。',
    image: { src: 'assets/column-age-30-40.webp', og: 'assets/column-age-30-40-og.jpg', w: 1000, h: 1000, alt: '紺のニットに白いシャツを合わせ、並木道で穏やかに微笑む30代後半の男性。料理やカフェで読書をするサブ写真が並ぶ、落ち着いた雰囲気のイラスト' },
    survey: {
      source: 'marriage', after: 2, percent: '44.5',
      finding: '婚活相手のプロフィールで知りたいことに、人柄を挙げた会員の割合です。複数回答で、30代・40代に限定した集計ではありません。',
      tip: '料理が好きなら、完成した一皿に加えて、盛り付けている自分の姿も候補にしてみましょう。',
    },
    related: ['outfit', 'main-sub', 'grooming'],
    sections: [
      { h: '1枚目は、待ち合わせで見つけやすい顔写真', b: '今と同じ髪型や眼鏡で、胸から上が写る一枚を選びます。たとえば白いシャツに紺のニットを重ね、並木道の明るい日陰で撮る組み合わせです。写真を親指くらいの大きさに縮めて、目元と口元がわかるか確認しましょう。', link: { href: 'column-grooming.html', text: '撮影前の身だしなみを確認する' } },
      { h: '2枚目は、休日に会う姿が浮かぶ全身写真', b: '仕事の写真がジャケット姿なら、休日用のシャツと細身のパンツで歩く姿を足してみましょう。靴まで入るように少し引いて撮ると、服のバランスも伝わります。座った写真ばかりの人にもおすすめです。', link: { href: 'column-outfit.html', text: '写真に写る服の色とサイズの選び方' } },
      { h: '3枚目は、相手が質問できる趣味の写真', b: '料理が好きなら、パスタを盛り付ける横顔を一枚。自己紹介に「週末はトマトソースを作り置きしています」と添えると、得意料理の話につながります。実際によくすることを選ぶと、自分の言葉で話せます。', link: { href: 'column-self-intro.html', text: '写真と自己紹介文を組み合わせる例を見る' } },
      { h: '30代・40代の組み合わせを、手持ちの写真で試す', b: '30代で旅行の全身写真があるなら、ニット姿の顔写真、旅先の一枚、料理中の横顔という順に。40代で仕事用の顔写真があるなら、最近の笑顔、ジャケット姿の全身、趣味のカメラを持つ姿も一案です。どちらも構成例なので、年齢にかかわらず普段の過ごし方に合わせて入れ替えてください。' },
      { h: '足りない写真を、撮影前に伝える', b: '趣味の写真がすでにあれば、撮影では顔と全身の二つに集中できます。予約後のカウンセリングシートに「普段着で歩く姿と、笑顔の上半身を撮りたい」と書いてみましょう。PhotoMatchでは名古屋・岐阜で45分の撮影を予約できます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'winter-photo', priority: 3.5, keyword: 'プロフィール写真 冬 服装', tag: 'ノウハウ', readMin: 4,
    title: '冬のプロフィール写真｜コート・ニットで好印象に撮るコツと、名古屋・岐阜の冬のロケ地',
    lead: '冬は「服が重く見える」「写真が暗くなりがち」と思われがちですが、実はニットやコートで温かい雰囲気が出せる季節です。冬のプロフィール写真を好印象に撮るコツを紹介します。',
    image: { src: 'assets/column-winter-photo.webp', og: 'assets/column-winter-photo-og.jpg', w: 1000, h: 1000, alt: '冬の夕方、イルミネーションが灯る駅前広場で、ベージュのコートと白いニット・マフラー姿の男性が温かい飲み物を手に笑顔で撮影されるイラスト' },
    survey: {
      source: 'zweiWomen', after: 1, percent: '42.4',
      finding: '相手の婚活写真で、服装に清潔感がない印象を避けたいと答えた女性の割合です。季節を限定せずに聞いた結果です。',
      tip: 'コートの襟や袖に毛玉やほこりがないかを見てから、前を開けたときのインナーのシワも確認しましょう。',
    },
    related: ['outfit', 'nagoya-spots', 'camera-shy'],
    sections: [
      { h: '冬の写真は「明るい色」を1つ入れる', b: '黒やグレーのコートだけでまとめると、写真では重く暗い印象になりがちです。白やベージュのニット、明るい色のマフラーなど、顔まわりに明るい色を1つ入れるだけで、表情がぱっと明るく見えます。' },
      { h: 'コートは前を開けて、中の服を見せる', b: 'コートの前を閉じたままだと、着ぶくれして見えやすくなります。前を開けて中のニットやシャツを見せると、すっきりして清潔感が伝わります。コートを脱いだカットも撮っておくと、体型や雰囲気がわかるサブ写真になります。' },
      { h: '寒さで表情がこわばらないように', b: '寒いと顔がこわばり、鼻や頬が赤くなりやすくなります。撮影の直前まで暖かい場所で待ち、カイロや温かい飲み物で体を温めておきましょう。冬は日が短いので、自然光で撮るなら昼間の時間帯がおすすめです。17時以降は、街の明かりを背景にした夜らしい1枚が撮れます。' },
      { h: '名古屋・岐阜の冬のロケ地', b: 'フォトマッチの冬の撮影は、名古屋は栄駅周辺、岐阜は岐阜駅周辺で行います。どちらも駅から近く、寒い日でも移動が少なく済みます。昼は都会的な街並み、夜は街の明かりを背景に撮影できます。', link: { href: 'column-nagoya-spots.html', text: '季節ごとの撮影スポットを見る' } },
      { h: '冬こそ、温かみのある1枚を', b: '撮影は45分なので、寒い時期でも長時間外にいる必要はありません。カメラマンと話しながら撮るので、自然な笑顔が残ります。年末年始やバレンタインの前に、プロフィール写真を新しくしておきませんか。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'self-intro', priority: 4.6, keyword: 'マッチングアプリ 自己紹介文 例文', tag: 'ノウハウ', readMin: 5,
    title: 'マッチングアプリの自己紹介文｜写真と組み合わせて会話が続く書き方と例文',
    lead: '写真で興味を持ってもらったあと、相手が次に読むのが自己紹介文です。何を書けばいいかわからない、短くなってしまう――そんな方のために、写真と組み合わせて「話しかけたくなる」自己紹介文の書き方を、例文つきで紹介します。',
    image: { src: 'assets/column-self-intro.webp', og: 'assets/column-self-intro-og.jpg', w: 1000, h: 1000, alt: 'カフェでスマホの自己紹介文を書きながら微笑む女性。コーヒー・料理・公園の趣味のアイコンと吹き出しが浮かび、画面にはカフェでの自分の写真が表示されているイラスト' },
    survey: {
      source: 'omiai', after: 1, percent: '88.6',
      finding: 'アプリの情報や機能だけで自分らしさを伝えるのが難しいと感じたことがある人の割合です。「とても」と「ある程度」の合計です。',
      tip: '「カフェが好き」を「土曜の朝は喫茶店で本を読みます」に変えると、相手が場面を想像できます。',
    },
    related: ['message-continue', 'main-sub', 'howto-women'],
    sections: [
      { h: '自己紹介文は「写真の続き」', b: '写真で第一印象を持ってもらい、文章で人柄を知ってもらう。自己紹介文は、写真を見て「いいな」と思った人が、次に確かめる場所です。写真の雰囲気と文章の内容がつながっていると、「この人は信頼できそう」という安心感が生まれます。' },
      { h: '基本の構成は4つ', b: '①あいさつと、アプリを始めたきっかけ（前向きに）、②仕事と休日の過ごし方、③趣味や好きなこと、④どんな人と出会いたいか・締めのひとこと。この順に書けば、自然とまとまります。長さは200〜400字くらいが目安です。短すぎると人柄が伝わらず、長すぎると最後まで読まれにくくなります。' },
      { h: '例文：この4つで書くと', b: '「はじめまして、プロフィールを見ていただきありがとうございます。名古屋で営業の仕事をしています。休日はカフェ巡りや、季節ごとに近くの公園を散歩するのが好きです。最近は料理にもはまっていて、週末にスパイスからカレーを作っています。一緒に笑って過ごせる、自然体でいられる方と出会えたらうれしいです。まずはメッセージで気軽にお話しできたらと思います。」――仕事・休日・趣味・出会いたい人が、無理なく入っています。' },
      { h: '避けたい書き方', b: '「出会いがなくて仕方なく」「冷やかしの方はお断り」のような、ネガティブな言い回しや強い条件の羅列は、読む人を身構えさせてしまいます。ひとことだけ、空欄のまま、といった短すぎる文章も、真剣さが伝わりません。「こんな人が好き」と前向きな言葉で書くのがコツです。' },
      { h: '写真と文章で「話しかけるきっかけ」を', b: 'サブ写真に写っている趣味や場所を、自己紹介文にも書いておきましょう。たとえばカフェの写真があれば「カフェ巡りが好き」と一言添えるだけで、相手は「おすすめのお店はありますか？」とメッセージを送りやすくなります。写真と文章がそろうと、会話のきっかけが生まれます。', link: { href: 'column-message-continue.html', text: 'メッセージが続くプロフィールの作り方を読む' } },
      { h: '自己紹介文に合う写真を、1回の撮影で', b: 'フォトマッチの撮影では、予約後のカウンセリングシートで「なりたい雰囲気」や好きなことを事前に伝えられます。自己紹介文に書く趣味や休日の雰囲気に合わせて、名古屋・岐阜の季節のロケーションで、メインもサブも45分でそろえられます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'grooming', priority: 7.5, keyword: '撮影前 身だしなみ 髪型 眉 肌', tag: 'ノウハウ', readMin: 4,
    title: '撮影前の身だしなみ｜髪型・眉・肌で、プロフィール写真の印象はここまで変わる',
    lead: 'プロに撮ってもらうなら、少しの準備で仕上がりはさらに良くなります。撮影の前日・当日にできる身だしなみのポイントを、髪型・眉・肌・手元に分けて紹介します。',
    image: { src: 'assets/column-grooming.webp', og: 'assets/column-grooming-og.jpg', w: 1000, h: 1000, alt: '朝の洗面所で鏡を見ながら髪を整える男性。カウンターにはヘアワックス・眉用のコーム・化粧水・カミソリ、横にアイロンをかけたシャツが掛かっているイラスト' },
    survey: {
      source: 'ibjMen', after: 1, percent: '13.5',
      finding: '婚活のプロフィール写真に向けて眉毛を整えたと答えた男性の割合です。写真を撮る側の準備について聞いた結果です。',
      tip: '普段のひげや眉の形を生かしながら、撮影前に窓辺で毛先や左右のバランスを確認してみましょう。',
    },
    related: ['camera-shy', 'outfit', 'age-30-40'],
    sections: [
      { h: '髪：カットは撮影の1週間前に', b: '切った直後の髪は、写真では不自然に見えがちです。撮影の1週間ほど前にカットしておくと、ちょうどよくなじみます。当日はスタイリング剤を少量にして、自然な質感に。前髪が目にかからないようにすると、表情がはっきり写ります。' },
      { h: '眉：形を整えるだけで印象が変わる', b: '眉は顔の印象を大きく左右します。余分な毛を処理して長さをそろえるだけで、すっきりと清潔感のある顔立ちになります。描き足す場合は、髪色になじむ色で自然に。整えすぎて細くしすぎないのがポイントです。' },
      { h: '肌：前日は保湿と睡眠を', b: '前日はしっかり眠り、夜の塩分やお酒を控えるとむくみを防げます。洗顔後の保湿で、肌の質感もやわらかく写ります。ひげは、カミソリ負けを避けるため、撮影当日の朝にていねいに。皮脂が気になる方は、あぶらとり紙を持っていくと安心です。', link: { href: 'column-camera-shy.html', text: '撮影当日の流れと、自然な笑顔のコツを読む' } },
      { h: '手元と服：意外と写る細かいところ', b: '手を顔の近くに添えたり、カップを持ったりするカットでは、手元もよく写ります。爪は短く清潔に整えておきましょう。服のしわや毛玉、靴の汚れも、全身写真では意外と目立ちます。前日のうちにアイロンや毛玉取りをしておくと安心です。', link: { href: 'column-outfit.html', text: '清潔感が伝わる服の色と選び方を読む' } },
      { h: '完璧でなくて大丈夫。気になる部分は事前に相談を', b: '大切なのは、作り込んだ見た目より清潔感です。フォトマッチでは、予約後のカウンセリングシートで「気になる部分」や「なりたい雰囲気」を事前に伝えられます。撮影は名古屋・岐阜の季節のロケーションで45分。準備をして、いちばん良い状態の自分を残しましょう。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'photo-refresh', priority: 8.5, keyword: 'マッチングアプリ 写真 変える タイミング', tag: 'お悩み解決', readMin: 4,
    title: 'マッチングアプリの写真を変えるタイミング｜反応が落ちてきたら見直す3つのサイン',
    lead: '「始めた頃はいいねが来ていたのに、最近は反応が少ない」――そんなときは、プロフィール写真を見直すタイミングかもしれません。写真を変えるべきサインと、効率よく入れ替える方法を紹介します。',
    image: { src: 'assets/column-photo-refresh.webp', og: 'assets/column-photo-refresh-og.jpg', w: 1000, h: 1000, alt: 'ソファでスマホのプロフィール写真を入れ替える男性。冬の古い写真に×、明るい新緑の中の新しい笑顔の写真にハートが付き、矢印とカレンダーのアイコンが添えられたイラスト' },
    survey: {
      source: 'tinder', after: 3, percent: '52',
      finding: 'プロフィール写真の選び方に難しさを感じると答えた人の割合です。写真の入れ替えによるマッチ数の変化は、この設問では測っていません。',
      tip: '迷ったら、今の髪型や服装に一番近い写真を候補に残し、友人に「待ち合わせで見つけられそう？」と聞いてみましょう。',
    },
    related: ['no-match', 'main-sub', 'winter-photo'],
    sections: [
      { h: '写真を見直したい3つのサイン', b: '①いいねやマッチの数が、始めた頃より明らかに減った。②今の写真を撮ってから1年以上たっている。③髪型や体型、メガネなど、見た目が写真から変わった。どれか1つでも当てはまれば、写真を変えることで反応が戻る可能性があります。' },
      { h: '季節が合っていない写真は、古く見える', b: '真夏に厚手のコート、真冬に半袖――季節と合わない写真は、「この写真はいつのものだろう」と相手に思わせてしまいます。半年に1回くらい、その季節の服で撮った写真に入れ替えると、プロフィール全体が今の自分として伝わります。', link: { href: 'column-nagoya-spots.html', text: '季節ごとの撮影スポットを見る' } },
      { h: '全部変えなくていい。まずはメイン写真から', b: 'いちばん効果が大きいのは、メイン写真の入れ替えです。メインが変わるだけで、プロフィールの第一印象は大きく変わります。サブ写真は、古いものや季節外れのものを1〜2枚入れ替えるだけでも十分です。', link: { href: 'column-main-sub.html', text: 'メイン写真とサブ写真の役割を読む' } },
      { h: '変える前に、今の写真をチェック', b: '自撮りになっていないか、顔がはっきり見えるか、写真が1枚だけになっていないか、清潔感が伝わるか、全身がわかる写真があるか。新しい写真を用意する前に、今の写真のどこが弱いかを知っておくと、撮り直しの効果がぐっと上がります。', link: { href: 'column-no-match.html', text: 'マッチしない写真の5つのチェックポイントを読む' } },
      { h: '撮り直すなら、メインもサブもまとめて', b: 'フォトマッチなら、名古屋・岐阜の季節のロケーションで、45分でメインとサブをまとめて撮り直せます。季節に合った服と背景で撮るので、プロフィール全体が「今の自分」に新しくなります。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'tapple', priority: 10.5, keyword: 'タップル 写真', tag: 'アプリ別', readMin: 4,
    title: 'タップルの写真選び｜スワイプ型アプリで「ひと目で伝わる」1枚と、趣味が伝わるサブ写真',
    lead: 'タップルは、写真を見て1人ずつ「いいかも」か「イマイチ」かを選んでいくスワイプ型のアプリです。判断は一瞬なので、写真の比重がとても大きくなります。タップルで選ばれる写真のポイントを紹介します。',
    image: { src: 'assets/column-tapple.webp', og: 'assets/column-tapple-og.jpg', w: 1000, h: 1000, alt: 'スマホに大きく表示された笑顔の男性のプロフィール写真と、後ろに重なる全身・カフェ・登山のサブ写真。指でスワイプしようとしていて、コーヒー・カメラ・山の趣味のアイコンが浮かぶイラスト' },
    survey: {
      source: 'tapple', after: 3, percent: '22.0',
      finding: '初回のメッセージでもらうとうれしい内容として、趣味などプロフィールの具体的な話題に触れるコメントを選んだ割合です。複数回答の設問です。',
      tip: '趣味の写真には、相手が最初の一言を送りやすいよう、場所や最近のエピソードを添えてみましょう。',
    },
    related: ['app-types', 'pairs', 'self-intro'],
    sections: [
      { h: 'タップルは「写真」と「趣味」で選ばれる', b: 'スワイプ型のアプリでは、相手は写真を見てすぐに判断します。プロフィール文を読むのは、写真で興味を持ってからです。さらにタップルは趣味をきっかけにした出会いが特徴なので、写真で「どんな休日を過ごす人か」が伝わると強くなります。', link: { href: 'column-app-types.html', text: 'アプリの種類ごとの傾向と合う写真を読む' } },
      { h: 'メイン写真は「顔が大きめ・明るい・背景すっきり」', b: 'スマホの画面いっぱいに表示されても、ひと目で顔と表情がわかる1枚を選びましょう。顔が大きめに写り、明るい自然光で、背景がごちゃごちゃしていない写真が理想です。遠くから撮った写真や、暗い室内の写真は、スワイプの一瞬では伝わりません。' },
      { h: '2枚目以降は「スワイプしながら人柄が伝わる順番」に', b: '2枚目に全身がわかる写真、3枚目に趣味やおでかけ先の写真、4枚目にカフェなど自然な表情の写真。このように順番を考えて並べると、写真をめくるうちに人柄が伝わります。友人との写真は、本人がわかりにくくなるので少なめにします。' },
      { h: '趣味の写真は、プロフィールの内容と合わせる', b: 'プロフィールに書いた趣味と、写真に写っている内容がそろっていると、相手は「この話題で話しかけよう」と思いやすくなります。カフェ巡りが好きならカフェでのカット、アウトドアが好きなら公園や自然の中のカットを入れておきましょう。', link: { href: 'column-self-intro.html', text: '写真とつながる自己紹介文の書き方を読む' } },
      { h: 'スワイプで止まる1枚を、プロと45分で', b: 'フォトマッチでは、名古屋・岐阜の季節のロケーションで、メイン写真と趣味が伝わるサブ写真をまとめて撮影できます。カメラマンと話しながら撮るので、明るく楽しそうな、自然な表情が残ります。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'nagoya-date', priority: 3.2, keyword: '名古屋 初デート エリア', tag: '名古屋ローカル', readMin: 5,
    title: '名古屋の初デートにおすすめのエリア｜栄・大須・名城公園など、マッチングアプリで会う日の場所選び',
    lead: 'マッチングアプリで知り合った人と、はじめて会う日。どこで待ち合わせて、どこで過ごせばいいか迷いますよね。名古屋で初デートに向いているエリアを、雰囲気や過ごし方別に紹介します。',
    image: { src: 'assets/column-nagoya-date.webp', og: 'assets/column-nagoya-date-og.jpg', w: 1000, h: 1000, alt: 'テレビ塔とガラス屋根の建物が見える栄の公園の並木道を、コーヒーを手に笑顔で並んで歩く男女。カフェ・木・地図のピンのアイコンが浮かぶ初デートのイラスト' },
    survey: {
      source: 'dateSpot', after: 0, percent: '38.3',
      finding: '初デートで行きたい場所にカフェ・レストランを選んだ人の割合です。名古屋に限らない調査で、最も多い回答でした。',
      tip: '栄で会うなら、カフェの近くで少し散歩できる場所を一つ覚えておくと、当日の気分で選べます。',
    },
    related: ['second-date', 'first-date-outfit', 'nagoya'],
    sections: [
      { h: '初デートは「カフェ＋少し歩ける場所」が基本', b: '初デートは、1〜2時間ほどカフェでお茶をするくらいがちょうどいい長さです。話が弾んだら、近くを少し散歩する。そんな流れが作れるエリアを選ぶと、無理なく過ごせます。お互いが行きやすいよう、駅から近い場所を選ぶのも大切です。', link: { href: 'column-second-date.html', text: '初デートを2回目につなげるコツを読む' } },
      { h: '栄：迷ったらここ。待ち合わせしやすく、公園も近い', b: '地下鉄の栄駅を中心に、カフェや商業施設が集まる名古屋の中心地です。待ち合わせ場所がわかりやすく、雨の日でも地下街で移動できます。カフェのあとは、久屋大通公園やオアシス21のまわりを散歩するのも定番。夜は街の明かりがきれいで、夕方からの待ち合わせにも向いています。', link: { href: 'nagoya.html', text: '名古屋エリアの撮影スポット・集合場所を見る' } },
      { h: '大須：会話のきっかけが多い、にぎやかな街', b: '大須観音のまわりに商店街が広がる、食べ歩きが楽しいエリアです。古着屋や雑貨店、いろいろな国の食べ物のお店が並び、歩いているだけで話題が生まれます。気取らない雰囲気なので、緊張しやすい人の初デートにもおすすめです。' },
      { h: '名城公園：緑の中で、ゆっくり話したい人に', b: '名古屋城の北に広がる大きな公園です。木々に囲まれた園内を歩きながら、落ち着いて話ができます。カフェでお茶をしたあとに、ゆっくり散歩するのにぴったり。季節ごとに景色が変わるので、2回目のデートで違う季節に来るのも楽しめます。', link: { href: 'column-nagoya-spots.html', text: '名古屋の季節ごとの撮影スポットを見る' } },
      { h: '覚王山・名古屋駅周辺：雰囲気や行きやすさで選ぶ', b: '落ち着いた雰囲気が好きなら、日泰寺の参道に小さなカフェや雑貨店が並ぶ覚王山がおすすめです。相手が遠方から来る場合や、雨の日は、名古屋駅周辺が便利。駅から近い屋内で過ごせるので、天気を気にせず会えます。' },
      { h: '会う前に、プロフィール写真も整えておく', b: '初デートの安心感は、「写真どおりの人だった」というところから始まります。今の自分が自然に写った写真を使っておけば、会ったときのギャップがなく、会話にも集中できます。フォトマッチなら、名古屋の季節のロケーションで、45分でメインとサブがそろいます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'nagoya-compare', priority: 2.5, keyword: '名古屋 マッチングアプリ 写真 撮影サービス 比較', tag: '名古屋ローカル', readMin: 4,
    title: '名古屋のマッチングアプリ写真撮影5社を比較【2027年版】｜45分の料金と納品枚数',
    lead: '名古屋でプロフィール写真を頼みたいけれど、プランによって時間も枚数も違って迷う。そこで、撮影時間が約45分の定番プランを5社から選び、税込料金、受け取れる写真の枚数、撮影できる時間帯を比べました。',
    image: { src: 'assets/column-nagoya-compare.webp', og: 'assets/column-nagoya-compare-og.jpg', w: 1000, h: 1000, alt: '名古屋のテレビ塔が見えるテラスで、スタジオと屋外で撮った自分の写真を見比べる女性' },
    survey: {
      source: 'ibjMen', after: 0, percent: '15.7',
      finding: 'プロフィール写真の準備として、写真館やプロに撮影を依頼した男性の割合です。ブライダルネット会員への調査で、5社の利用率を比べたものではありません。',
      tip: '依頼する場合は、料金表と一緒に、希望の時間帯に撮った作例も見比べましょう。',
    },
    related: ['price', 'phone-vs-camera', 'nagoya'],
    sections: [
      {
        h: '5社の料金と枚数をひと目で比較',
        table: [
          ['サービス', '税込料金', '納品', '時間帯'],
          ['PhotoMatch', '7,800円', 'スマホ20枚', '6〜22時'],
          ['サクフォト', '8,800円', 'スマホ30枚', '要相談'],
          ['PhotoMatch', '9,800円', '一眼20枚', '6〜22時'],
          ['マッチングフォト', '10,800円', '35枚', '10〜20時'],
          ['フォトジョイ', '14,300円', '一眼30枚', '10〜18時'],
          ['オトフィー', '16,500円', '全データ', '要相談'],
        ],
        b: '2027年1月1日に各社の公式サイトで確認した、45分の定番プランの販売価格です。追加オプションは含めていません。オトフィーは、このほかにカフェ代がかかります。料金がいちばん低いのはPhotoMatchのスマホプランで、枚数はほかのサービスのほうが多くなります。時間帯は、フォトジョイは予約時に選べる時間、マッチングフォトは公式サイトの撮影営業時間です。サクフォトとオトフィーは、希望の日時を送って調整します。予約前に最新の料金と対応エリアをご確認ください。',
      },
      { h: 'PhotoMatch｜スマホ7,800円・一眼9,800円、各20枚', b: 'スマホプランもスタンダード（一眼）も45分の撮影です。名古屋の集合場所は季節で変わり、17時以降は栄エリアです。仕事帰りに撮る予定なら、駅からの移動時間も含めて空き枠を選びましょう。撮影から30日使ってマッチが増えなければ、無料で撮り直せます。', link: { href: 'nagoya.html', text: 'PhotoMatchの名古屋の料金と集合場所を見る' } },
      { h: 'サクフォト｜8,800円・スマホ30枚', b: 'スマホ撮影に特化したサービスで、スタンダードプランは45分・30枚です。愛知の撮影場所は栄駅周辺で、岐阜は対応エリアに入っていません（2027年1月1日時点）。写真は撮影の2日後に届きます。カフェの店内で撮るときは、カメラマンの分も含めた飲食代がかかります。マッチが増えなかったときの保証は、公式サイトのプラン案内には見当たりませんでした。', link: { href: 'https://sakuphoto.jp/products/standard', text: 'サクフォト公式でプランを確認する' } },
      { h: 'マッチングフォト｜10,800円・35枚', b: 'スタンダードプランは約45分で、明るさや彩度の調整を含みます。納品後に自分で表情の違いを見比べたいときは、35枚から選べます。スタッフによる写真選びを希望する場合は、オプション料金も確認してください。メイン写真を変えて1ヶ月でいいねが一つも増えなければ、撮影代が返金される保証があります。申請には、撮影前のいいね数を送っておくなどの条件があります。', link: { href: 'https://reservation.matching-photo.com/products/plan4', text: 'マッチングフォト公式でプランを確認する' } },
      { h: 'フォトジョイ｜14,300円・一眼レフ30枚', b: 'スタンダードは所要時間45分で、一眼レフの写真を30枚受け取れます。公式ページには色味調整あり、写真加工なしと記載されています。肌の補正などを希望する場合は、どこまで対応できるかを事前に確かめましょう。交通費は料金に含まれています。メイン写真を変えて1ヶ月でマッチが一つも増えなければ、1回まで無料で撮り直せます。', link: { href: 'https://reservation.photojoy.jp/products/plan-495', text: 'フォトジョイ公式でプランを確認する' } },
      { h: 'オトフィー｜16,500円＋カフェ代・全データ', b: '「ウケる写真を一式揃えるプラン」は45分以内の撮影です。一眼レフとスマホで撮り、撮影したデータをすべて受け取れます。料金のほかに、カフェや施設を使う費用がカメラマンの分も含めてかかります。いいねが増えなかったときの返金保証がありますが、撮影前のいいね数が5未満であることなど、細かい条件があります。申し込む前に確かめておきましょう。', link: { href: 'https://otophee.jp/', text: 'オトフィー公式でプランを確認する' } },
      { h: '自分で撮る、友人に頼む、スタジオで撮る方法も', b: '一枚だけ試したいなら、スマホのタイマーを使ったり、休日に友人と撮り合ったりする方法があります。好きな作風があるなら、個人カメラマンの作例を探してみましょう。結婚相談所から背景や構図を指定されたときは、条件に合わせて撮れるスタジオも候補です。', link: { href: 'column-no-photographer.html', text: 'ひとりで撮る手順と友人への頼み方' } },
      { h: '予約前に、欲しい写真を二つ書き出す', b: 'たとえば「笑顔がわかる上半身」と「服装が見える全身」です。作例にその両方があるか、希望の時間に集合場所へ行けるかを確認してみてください。PhotoMatchでは会員登録前に空き枠を確認できます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'no-photographer', priority: 5.5, keyword: 'マッチングアプリ 写真 撮ってくれる人がいない', tag: 'お悩み解決', readMin: 3,
    title: 'マッチングアプリの写真を撮ってくれる人がいない｜ひとりで撮る手順と頼み方',
    lead: '写真フォルダを開くと、風景と料理ばかり。友人に頼むのも少し気まずい。そんなときは、窓辺に椅子を一つ置いて、スマホのタイマーで顔がわかる一枚から撮ってみましょう。',
    image: { src: 'assets/column-no-photographer.webp', og: 'assets/column-no-photographer-og.jpg', w: 1000, h: 1000, alt: '窓辺の椅子に座り、卓上三脚に固定したスマホのタイマーで自分を撮る男性' },
    survey: {
      source: 'partnerAgent', after: 1, percent: '20.5',
      finding: '婚活のプロフィール写真を、スマホやデジカメなどを使って自分で用意した人の割合です。タイマーの使用までは尋ねていません。',
      tip: 'ひとりで撮るときは、スマホの位置を固定して椅子だけ動かすと、ちょうどいい距離を見つけやすくなります。',
    },
    related: ['selfie', 'camera-shy', 'main-sub'],
    sections: [
      { h: '窓を斜め前にして椅子を置く', b: '日中、直射日光が当たらない窓の近くに座ります。窓が背中側にあると顔が暗く写るので、椅子を少しずつ回して、両目に光が入る向きを探してください。背景に郵便物や鏡の映り込みがないかも確認しましょう。' },
      { h: 'スマホを目の高さに固定して、10秒タイマーで試す', b: '卓上三脚や安定したスタンドにスマホを縦に置き、座ったときの目の高さに合わせます。胸から上が入る距離まで椅子を離したら、タイマーをセット。最初の一枚で頭の上に少し余白があるかを確認します。' },
      { h: '同じ場所で、目線を変えてもう一枚', b: '一枚目はレンズを見て、ゆっくり息を吐きます。二枚目は少し横を向いて、カウントの最後にレンズへ視線を戻してみてください。二枚を小さく並べて、待ち合わせで自分を見つけてもらえそうな方をメインに選びます。', link: { href: 'column-main-sub.html', text: 'メイン写真とサブ写真の組み合わせを見る' } },
      { h: '全身だけ友人に頼むなら、短く具体的に', b: '「プロフィールに使いたいから、帰りに木の前で靴まで入れて2、3枚撮ってくれる？」と、使い道と構図をセットで伝えます。友人にも写真が必要なら、お互いに撮り合うのもいいですね。二人で写った写真を使いたいときは、掲載前に本人に確認しましょう。' },
      { h: '表情や立ち位置も相談したいときは', b: '何度撮っても肩に力が入るなら、撮影中に声をかけてくれる人に頼む方法もあります。PhotoMatchでは予約後のカウンセリングシートに「笑うと目を閉じやすい」など、気になることを書けます。名古屋・岐阜で45分の撮影枠を探せます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'phone-vs-camera', priority: 4.8, keyword: 'マッチングアプリ 写真 スマホ 一眼 どっち', tag: 'ノウハウ', readMin: 3,
    title: 'マッチングアプリの写真はスマホと一眼どっち？｜写りと料金で選ぶコツ',
    lead: '街の雰囲気まで写したいならスマホ、背景をぼかして表情を引き立てたいなら一眼が候補です。今のプロフィールを開いて、どんな一枚が足りないかを見ながら比べてみましょう。',
    image: { src: 'assets/column-phone-vs-camera.webp', og: 'assets/column-phone-vs-camera-og.jpg', w: 1000, h: 1000, alt: '同じ男性を、街並みが見えるスマホのスナップと背景をぼかした一眼のポートレートで描いた比較イラスト' },
    survey: {
      source: 'zweiWomen', after: 2, percent: '32.2',
      finding: '相手の婚活写真で避けたい印象に、過度な加工を挙げた女性の割合です。スマホと一眼の好みを比べた調査ではありません。',
      tip: 'スマホでも一眼でも、作例を見て肌の色や質感が自然に見える仕上がりか確認しましょう。',
    },
    related: ['price', 'pro-natural', 'main-sub'],
    sections: [
      { h: 'スマホで街の空気も残す', b: 'たとえば、並木道のカフェを背景に、歩きながらふっと笑った一枚。お店のひさしや街路樹が見えると、休日の過ごし方まで想像できます。背景に看板や人が多ければ、少し立つ位置を変えて顔の周りをすっきりさせましょう。' },
      { h: '一眼で表情に視線を集める', b: '同じ並木道でも、木々から離れて胸から上を撮ると、葉の緑がやわらかな背景になります。顔に目が向きやすいので、手元に全身写真が多い人のメイン候補にぴったりです。どのくらい背景を残すかは、撮る前にカメラマンと相談しましょう。' },
      { h: '自然に見えるかは、距離と目線でも変わる', b: 'スマホのポートレートモードで背景をぼかすことも、一眼で街並みをくっきり写すこともできます。自然な笑顔がほしいときは「話しながら、少し離れて撮ってください」と伝えてみてください。撮影例を見るときは、背景のぼけと表情を分けて比べると選びやすくなります。', link: { href: 'column-pro-natural.html', text: 'プロの撮影で自然な表情を残すコツ' } },
      {
        h: '45分・20枚で比べると、差額は2,000円',
        table: [
          ['機材', '税込料金', '写りの例'],
          ['スマホ', '7,800円', '街並みもくっきり'],
          ['一眼', '9,800円', '背景をぼかす'],
        ],
        b: 'PhotoMatchのスマホプランは税込7,800円、一眼で撮るスタンダードは税込9,800円です。どちらも撮影は45分で、納品は20枚。枚数が同じなので、欲しい写真の雰囲気に差額をかけたいかで考えられます。', link: { href: 'column-price.html', text: '予算に合わせたプランの選び方を見る' },
      },
      { h: '手持ちの写真に足す一枚を決めて予約する', b: '旅行先のスナップがそろっているなら、表情が伝わる一眼の写真を。きちんとした顔写真があるなら、スマホで休日らしい一枚を足してみましょう。名古屋・岐阜の空き枠から希望のプランを探せます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
  {
    id: 'price', priority: 7.2, keyword: '名古屋 マッチングアプリ 写真 安い 費用', tag: '料金', readMin: 3,
    title: '名古屋でマッチングアプリの写真を安く撮るには？｜予算別の選び方',
    lead: '撮影に使えるのは1万円まで。そんなとき、スマホと一眼のどちらを選ぶと予算に収まるでしょうか。自分で撮る場合からプロに頼む場合まで、名古屋での撮影費用を具体的に計算します。',
    image: { src: 'assets/column-price.webp', og: 'assets/column-price-og.jpg', w: 1000, h: 1000, alt: 'スタジオ撮影（コインが多い）と屋外ロケ撮影（コインが少なくチェックマーク）を見比べて、屋外を選ぶ男性のイラスト' },
    survey: {
      source: 'partnerAgent', after: 0, percent: '18.5',
      finding: '婚活用の写真をスマホやデジカメなどで友人・知人に撮ってもらった人の割合です。費用の有無はこの設問からはわかりません。',
      tip: '友人に全身写真を頼めるなら、プロにお願いしたいカットを顔写真に絞って見積もりを比べられます。',
    },
    related: ['nagoya-compare', 'phone-vs-camera', 'no-photographer'],
    sections: [
      { h: '撮影料0円で始めるなら、手持ちのスマホを使う', b: '最近の写真に全身が写ったものがあれば、まずは顔が見える一枚だけ足してみましょう。スマホを窓辺に固定して、タイマーで何枚か撮ってみます。友人と出かける予定があれば、その日にお互いの写真を撮るのも手軽です。', link: { href: 'column-no-photographer.html', text: 'スマホを置く位置と撮り方を見る' } },
      { h: '予算8,000円なら、移動費も計算する', b: 'PhotoMatchのスマホプランは45分・20枚で税込7,800円です。予算が8,000円なら残りは200円。往復の交通費が仮に600円なら合計8,400円なので、いつもの通勤経路で立ち寄れる場所かも確認してみましょう。', link: { href: 'nagoya.html', text: '名古屋の集合場所を確認する' } },
      {
        h: '予算1万円なら、スマホと一眼の両方が候補',
        table: [
          ['機材', '撮影料（税込）', '往復600円の例'],
          ['スマホ', '7,800円', '8,400円'],
          ['一眼', '9,800円', '10,400円'],
        ],
        b: '一眼で撮るスタンダードは45分・20枚で税込9,800円です。先ほどと同じ往復600円なら総額は10,400円。交通費込みで1万円に収めたい場合は、スマホプランなら1,600円の余裕が生まれます。', link: { href: 'column-phone-vs-camera.html', text: 'スマホと一眼の写りを比べる' },
      },
      { h: '婚活写真も必要なら、提出条件を先に確認', b: '結婚相談所に提出する場合は、背景や写真のサイズ、必要な構図を先に確認しましょう。スタジオの見積もりでは、撮影料に加えてデータ代やヘアメイク代が含まれるかもチェック。用途を伝えて総額を聞いておくと、追加費用を見落としにくくなります。' },
      { h: '空き枠を選ぶ前に、必要なカットを決める', b: 'メイン写真と全身写真の両方が欲しいときは、撮影前にその希望を伝えておきましょう。すでに持っている写真を見直すと、今回必要なカットが絞れます。PhotoMatchの空き枠で、希望の日時とプランを確認できます。', link: { href: 'search.html', text: '空き枠を見てみる' } },
    ],
  },
];

// The top page's pricing table, and also the standard plan set that ops
// approval (functions/api/photographers/visibility.js) registers for a
// photographer who has no plans yet — so keep name/price/desc in step with
// the `plans` rows in supabase/schema.sql. planNameText()/planDescText() in
// js/i18n.js translate the same wording where it's echoed back from the DB.
// カメラマンごとに、受け付けるプランを運営が選べる（plans.is_active。false で非表示）。
// 列がまだない（SQL 未実行の）データベースでは undefined なので、すべて受付中として扱う。
export const isActivePlan = (plan) => !!plan && plan.is_active !== false;

// 同じ「マッチングアプリ写真の専門サービス」との比較（トップの料金グラフと、名古屋・岐阜ページの表）。
// 条件をそろえるため、どの会社も45分の定番プランで比べる。数字は各社の公式サイトで確認したもの。
// スマホで撮るサービスもあるので、フォトマッチも一眼とスマホの両方（ours）を並べる。
// トップとエリアページでは社名を出さず、社名と出典はコラム（columnId）に載せる。
// 数字を変えるときは、確認日（checked）と、コラム nagoya-compare（日本語は下の COLUMN_ARTICLES、英語は js/i18n/columns-en.js）も一緒に直す。
// A：オトフィー「ウケる写真を一式揃えるプラン」（otophee.jp のプラン一覧・otophee.thebase.in/law の返金条件）
// B：フォトジョイ（photojoy.jp/topics/200/ のプラン一覧と撮影時間の選択肢・/topics/203/）
// C：マッチングフォト（reservation.matching-photo.com/products/plan4・matching-photo.com の撮影営業時間・/henkin/）
// D：サクフォト（sakuphoto.jp/products/standard。愛知は栄駅周辺で、岐阜は対応エリアにない → areas）
// areas：そのサービスが対応するエリア（AREA_PAGES の key）。対応していないエリアのページには出さない。
export const PRICE_COMPARE = {
  checked: '2027年1月1日', checkedEn: 'January 1, 2027', columnId: 'nagoya-compare',
  ours: [
    { plan: 'スタンダード', label: '一眼', photos: '一眼20枚' },
    { plan: 'スマホプラン', label: 'スマホ', photos: 'スマホ20枚' },
  ],
  oursHours: '6〜22時', oursGuarantee: '無料で撮り直し',
  services: [
    { name: '専門サービスA', nameEn: 'Specialist service A', price: '16,500', spec: '45分・全データ（カフェ代は別）', specEn: '45 min · all photos (café bill extra)', photos: '全データ', hours: '要相談', guarantee: '撮影代を返金', extra: '＋カフェ代', areas: ['nagoya', 'gifu'] },
    { name: '専門サービスB', nameEn: 'Specialist service B', price: '14,300', spec: '45分・一眼30枚', specEn: '45 min · 30 camera photos', photos: '一眼30枚', hours: '10〜18時', guarantee: '無料で撮り直し', areas: ['nagoya', 'gifu'] },
    { name: '専門サービスC', nameEn: 'Specialist service C', price: '10,800', spec: '45分・35枚', specEn: '45 min · 35 photos', photos: '35枚', hours: '10〜20時', guarantee: '撮影代を返金', areas: ['nagoya', 'gifu'] },
    { name: '専門サービスD', nameEn: 'Specialist service D', price: '8,800', spec: '45分・スマホ30枚', specEn: '45 min · 30 phone photos', photos: 'スマホ30枚', hours: '要相談', guarantee: '記載なし', areas: ['nagoya'] },
  ],
};

export const PRICING_PLANS = [
  { name: 'スマホプラン', nameEn: 'Smartphone Plan', price: '7,800', desc: '45分・スマホ20枚納品', descEn: '45 min · 20 smartphone photos delivered', photos: 20,
    recommend: ['まずは気軽にプロの撮影を試したい', 'スマホらしい自然な写り（盛りすぎない感じ）が好み'],
    recommendEn: ['You want to try a pro shoot without a big commitment', 'You like the natural look of smartphone photos'] },
  { name: 'スタンダード', nameEn: 'Standard', price: '9,800', desc: '45分・一眼20枚納品', descEn: '45 min · 20 photos delivered · shot on a pro camera', photos: 20, featured: true,
    recommend: ['アプリのメイン写真を本気で変えたい', '背景がきれいにぼける、一眼ならではの写真がほしい'],
    recommendEn: ['You want to seriously upgrade your main profile photo', 'You want the soft, blurred background only a pro camera gives'] },
  { name: 'スタンダードプラス', nameEn: 'Standard Plus', price: '11,800', desc: '45分・一眼20枚納品＋スマホ用5枚', descEn: '45 min · 20 photos delivered · shot on a pro camera + 5 smartphone crops', photos: 20,
    recommend: ['メイン写真もサブ写真も、まとめて揃えたい', 'スマホ用の写真（5枚）も一緒にほしい'],
    recommendEn: ['You want your main and sub photos all in one go', 'You also want the 5 smartphone-ready photos'] },
  { name: '結婚相談所', nameEn: 'Matchmaking Agency', price: '9,800', desc: '45分・一眼10枚納品', descEn: '45 min · 10 photos delivered · shot on a pro camera', photos: 10,
    recommend: ['結婚相談所に出すプロフィール写真が必要', 'きちんとした、誠実な印象の写真にしたい'],
    recommendEn: ['You need a profile photo for a matchmaking agency', 'You want a neat, sincere impression'] },
];

// 1枚あたりの価格（プラン料金 ÷ 一眼・スマホで撮った納品枚数。スタンダードプラスの「スマホ用5枚」は数えない）。
export const perPhotoPrice = (plan) => Math.round(Number(String(plan.price).replace(/,/g, '')) / plan.photos);
export const minPlanPrice = () => Math.min(...PRICING_PLANS.map((p) => Number(p.price.replace(/,/g, ''))));
export const minPerPhotoPrice = () => Math.min(...PRICING_PLANS.map(perPhotoPrice));

// 割引キャンペーンの見せ方（トップ・エリアページの料金欄）。キャンペーン中だけ
// { title, titleEn, label, labelEn, reason, reasonEn, until, untilEn } を入れ、プランに originalPrice・discountLabel を付ける。
// オープン記念の1,000円OFFは 2026-12 に終了（null のあいだは何も表示しない）。
export const DISCOUNT_CAMPAIGN = null;

// labelEn/descEn are additive display-only translations for the English
// toggle — .label/.desc/.price themselves must stay untouched: functions/
// _lib/pricing.js and functions/_lib/notifications.js (server-side) import
// this array directly and read those fields (pricing, and the Japanese
// confirmation email text).
// 撮影延長（perUnit）：15分単位で個数を選ぶ（最大 EXTEND_MAX_COUNT 個）。price は1個（15分）の料金。
// 予約の枠も延長分だけ長く押さえる（bookings.duration_min ＝ プランの時間＋延長分）。
// bookings.options には1件だけ { key: 'extend', qty, label, price（合計） } で入る。
// カメラマン報酬は、ほかのオプションとは別に15分ごと（EXTEND_PAYOUT_PER_UNIT）。
export const EXTEND_OPTION_KEY = 'extend';
export const EXTEND_UNIT_MIN = 15;
export const EXTEND_MAX_COUNT = 4;
export const EXTRA_OPTIONS = [
  { key: 'fullData', label: '全データ納品', labelEn: 'All Photos Delivered', desc: '撮った写真を、1枚残らずすべてお渡しします', descEn: 'Every single photo from your shoot, all delivered to you', price: 3800 },
  { key: 'extend', perUnit: true, label: '撮影延長', labelEn: 'Extra Shooting Time', desc: '15分単位で撮影時間を延ばせます（最大60分）。納品枚数は変わりません。撮影した全カットを受け取れる「全データ納品」との組み合わせがおすすめです。', descEn: 'Extend your shoot in 15-minute steps (up to 60 min). The number of delivered photos stays the same — we recommend pairing it with All Photos Delivered so you receive every shot.', price: 3800 },
  { key: 'retouch', label: 'スキンレタッチ（美肌補正）', labelEn: 'Skin Retouching', desc: '肌の質感・くすみを自然に補正（20枚まで。スタンダードプラスのスマホ用写真は対象外）', descEn: 'Natural-looking skin smoothing and tone correction (up to 20 photos; not the smartphone shots in Standard Plus)', price: 3800 },
  { key: 'speed', label: 'スピード納品', labelEn: 'Speed Delivery', desc: '撮影の翌営業日に写真が届きます（土日祝を除く。通常は撮影日から原則3営業日以内）。', descEn: 'Your photos arrive the next business day after your shoot (excluding weekends/holidays; usually within 3 business days).', price: 3800 },
  { key: 'reschedule', label: 'あんしん振替プラン', labelEn: 'Peace-of-Mind Reschedule Plan', desc: '前日・当日に体調を崩したり急用ができても、1回まで日程を変えられます（2日前〜当日に対応。3日前までは、プランなしでも無料）', descEn: 'Feeling unwell or something urgent comes up the day before or on the day? Reschedule once for free (covers 2 days before to the day itself; until 3 days before, rescheduling is free without the plan).', price: 4800 },
  { key: 'oppositeSexPick', label: '異性スタッフ写真セレクト', labelEn: 'Opposite-Gender Staff Pick', desc: '異性のスタッフ目線で、マッチングアプリで好印象につながる写真を3枚選び、いちばんのおすすめにはコメントを添えてお渡しします（納品後にお届け）', descEn: "A staff member of the opposite gender picks the 3 photos most likely to land well on dating apps, with a comment on their top pick (sent after delivery).", price: 3800 },
  { key: 'coordinate', label: '服装コーディネート', labelEn: 'Outfit Coordination', desc: 'アパレル経験のあるコーディネーターが、手持ちの服の写真をもとに、撮影用のコーデをチャットで2案ご提案します（修正1回）。撮影日の5日前までにお申し込みください', descEn: 'A coordinator with apparel experience suggests 2 outfits for your shoot over chat, based on photos of your own clothes (1 revision). Book at least 5 days before the shoot. (Chat in Japanese.)', price: 6500 },
];

// スマホだけで撮影するプラン（スマホプラン）か。説明の「スマホ撮影」（以前の説明）または
// 「スマホ20枚納品」で判定する。「一眼20枚納品＋スマホ用5枚」（スタンダードプラス）は一眼で撮る
// プランなので含まない。plan は plans の行（description）でも PRICING_PLANS（desc）でもよい。
export function isSmartphoneOnlyPlan(plan) {
  const desc = String((plan && (plan.description || plan.desc || plan.plan_description)) || '');
  if (desc) return desc.includes('スマホ撮影') || /スマホ\d+枚/.test(desc);
  return !!plan && (plan.name || plan.plan_name) === 'スマホプラン';
}
// 一眼とスマホの両方で撮るプラン（スタンダードプラス「一眼20枚納品＋スマホ用5枚」）か。
const hasSmartphoneExtras = (plan) => /スマホ用/.test(String((plan && (plan.description || plan.desc || plan.plan_description)) || ''));
// スキンレタッチの対象：一眼のプランは一眼で撮影した写真、単体のスマホプランはスマホで撮影した写真。
// スタンダードプラスのスマホ用5枚は対象外。予約画面と、予約メール・完了画面のオプションの説明で使う。
export function retouchScopeFor(plan) {
  if (isSmartphoneOnlyPlan(plan)) return { ja: 'スマホで撮影した写真の肌を自然に補正（20枚まで）', en: 'Natural-looking skin smoothing for your smartphone shots (up to 20 photos)' };
  if (hasSmartphoneExtras(plan)) return { ja: '一眼で撮影した写真の肌を自然に補正（20枚まで・スマホ用の写真は対象外）', en: 'Natural-looking skin smoothing for the camera shots (up to 20; the smartphone shots are not included)' };
  return { ja: '一眼で撮影した写真の肌を自然に補正（20枚まで）', en: 'Natural-looking skin smoothing for your camera shots (up to 20 photos)' };
}
// 予約画面に出すオプション。スキンレタッチだけ、プランに合わせて対象の説明を変える。
export function optionsForPlan(plan) {
  // 受付を休止しているオプション（服装コーディネート）は、選べる一覧に出さない。
  return EXTRA_OPTIONS.filter((o) => COORDINATE_OPTION_ENABLED || o.key !== COORDINATE_OPTION_KEY).map((o) => {
    if (o.key !== 'retouch') return o;
    const scope = retouchScopeFor(plan);
    return { ...o, desc: scope.ja, descEn: scope.en };
  });
}

// 予約の撮影延長の個数（0〜EXTEND_MAX_COUNT）。当日追加した延長は別の1件として入るので合計する。
export function extendCountOf(b) {
  return ((b && b.options) || []).filter((x) => x.key === EXTEND_OPTION_KEY)
    .reduce((n, o) => n + Math.max(1, Number(o.qty) || 1), 0);
}

// 当日・撮影後のオプション追加（納品前まで。/api/addons/create-session と マイページ・カメラマン管理画面で共用）。
// 撮影延長とスピード納品は、撮影日の当日だけ（撮影後に延長はできず、翌営業日の納品期限に間に合わないため）。
// 「あんしん振替プラン」は日程変更のためのものなので、当日追加の対象外。
export const ADDON_OPTION_KEYS = ['fullData', 'extend', 'retouch', 'speed', 'oppositeSexPick'];
export const ADDON_SHOOT_DAY_ONLY_KEYS = ['extend', 'speed'];
const ADDON_STATUSES = ['paid', 'confirmed', 'requested', 'completed'];
export function addonWindowOpen(b, todayIso = jstDateIso()) {
  return !!b && ADDON_STATUSES.includes(b.status) && !b.delivered_at && b.payout_status !== 'released'
    && String(b.booking_date) <= todayIso;
}
// 追加できるオプション：[{ ...EXTRA_OPTIONS の定義, maxQty（撮影延長のみ） }]。すでに付いているものは出さない。
export function addonOptionsFor(b, todayIso = jstDateIso()) {
  // 撮影前（撮影日の5日前まで）は「服装コーディネート」だけ追加できる。
  if (b && ['paid', 'confirmed'].includes(b.status) && !hasCoordinate(b) && coordinateBookableFor(b.booking_date, todayIso)) {
    return [EXTRA_OPTIONS.find((o) => o.key === COORDINATE_OPTION_KEY)];
  }
  if (!addonWindowOpen(b, todayIso)) return [];
  const shootDay = String(b.booking_date) === todayIso;
  const has = new Set(((b && b.options) || []).map((o) => o.key));
  const plan = { description: bookedPlanDesc(b), name: b.plan_name };
  return ADDON_OPTION_KEYS.flatMap((key) => {
    const def = optionsForPlan(plan).find((o) => o.key === key);
    if (!def) return [];
    if (ADDON_SHOOT_DAY_ONLY_KEYS.includes(key) && !shootDay) return [];
    if (key === EXTEND_OPTION_KEY) {
      const maxQty = EXTEND_MAX_COUNT - extendCountOf(b);
      return maxQty > 0 ? [{ ...def, maxQty }] : [];
    }
    if (has.has(key)) return [];
    if (key === OPPOSITE_SEX_OPTION_KEY && !['male', 'female'].includes(b.customer_gender)) return [];
    return [def];
  });
}
// 撮影延長の表示名（例「撮影延長 30分（15分×2）」）。
export const extendLabel = (qty) => `撮影延長 ${qty * EXTEND_UNIT_MIN}分（15分×${qty}）`;
export const extendLabelEn = (qty) => `Extra Shooting Time ${qty * EXTEND_UNIT_MIN} min (15 min × ${qty})`;
// 予約のオプション1件の表示名（運営画面・カメラマン管理画面用）。撮影延長は時間つき。
export function bookedOptionLabel(o) {
  const base = o && o.key === EXTEND_OPTION_KEY ? extendLabel(Math.max(1, Number(o.qty) || 1))
    : (EXTRA_OPTIONS.find((x) => x.key === (o && o.key)) || {}).label || (o && o.label) || '';
  if (!base || !o || !o.addon_id) return base;
  return o.key === COORDINATE_OPTION_KEY ? `${base}（予約後に追加）` : `${base}（当日追加）`;
}
// 予約のオプション（bookings.options）を、名前と金額つきで返す。金額は予約時に保存した
// ものを優先する（あとで料金を変えても、過去の予約の明細は変わらない）。古い予約は
// key だけなので、いまの EXTRA_OPTIONS の金額で補う。
// 予約したプランの説明。予約時に保存した説明を使い、古い予約は標準プランの説明で補う。
const bookedPlanDesc = (b) => String((b && b.plan_description) || (PRICING_PLANS.find((p) => p.name === (b && b.plan_name)) || {}).desc || '');
export function bookingOptionItems(b) {
  return ((b && b.options) || [])
    .map((o) => {
      const def = EXTRA_OPTIONS.find((x) => x.key === o.key);
      if (!def) return null;
      // スキンレタッチは、予約したプランに合わせた対象の説明にする（予約メール・完了画面で、
      // プラン内容の欄とは別に対象を書かなくて済むようにする）。
      const scope = o.key === 'retouch' ? retouchScopeFor({ description: bookedPlanDesc(b), name: b.plan_name }) : null;
      const qty = o.key === EXTEND_OPTION_KEY ? Math.max(1, Number(o.qty) || 1) : null;
      const label = qty ? extendLabel(qty) : def.label;
      const labelEn = qty ? extendLabelEn(qty) : def.labelEn;
      return {
        ...def,
        ...(scope ? { desc: scope.ja, descEn: scope.en } : {}),
        ...(qty ? { qty } : {}),
        // 当日・撮影後に追加したもの（booking_addons）は、そうと分かる名前にする。
        label: o.addon_id ? `${label}（当日追加）` : label,
        labelEn: o.addon_id ? `${labelEn} (added later)` : labelEn,
        ...(o.addon_id ? { addonId: o.addon_id } : {}),
        price: Number.isFinite(o.price) ? o.price : def.price * (qty || 1),
      };
    })
    .filter(Boolean);
}

// bookings.customer_contact は「メール / 電話番号」。表示用に分ける。
// 電話番号は2026年11月から予約時の必須項目（当日の緊急連絡用）。それより前の予約には無いことがある。
export function splitCustomerContact(contact) {
  const [email, ...rest] = String(contact || '').split(' / ');
  return { email: email.trim(), phone: rest.join(' / ').trim() };
}

// 電話番号の表記をそろえる（全角の数字・記号を半角に。長音「ー」などもハイフンに）。
export function normalizePhone(phone) {
  return String(phone || '').normalize('NFKC').replace(/[ー―‐−–—]/g, '-').trim();
}

// 国内の番号（0 から始まる10〜11桁）か、+ から始まる国際番号（10〜15桁）なら OK。
// ハイフン・空白・かっこは数えない。
export function isValidPhone(phone) {
  const digits = normalizePhone(phone).replace(/[\s\-()]/g, '');
  return /^0\d{9,10}$/.test(digits) || /^\+\d{10,15}$/.test(digits);
}

export const COUNSELING_QUESTIONS = [
  { id: 'ageBand', type: 'single', label: '年代', options: ['20代前半', '20代後半', '30代前半', '30代後半', '40代以上'] },
  { id: 'apps', type: 'multi', label: '主に使うマッチングアプリ・サービス', options: ['Pairs', 'with', 'Omiai', 'タップル', 'Tinder', 'Bumble', '結婚相談所', 'その他'] },
  { id: 'mainShot', type: 'single', label: 'メインで使いたい写真', options: ['正面の顔メイン', '全身', '趣味の様子', 'おまかせ'] },
  { id: 'impression', type: 'multi', label: '叶えたい印象（複数選択可）', options: ['清潔感', '親しみやすさ', '誠実さ', 'おしゃれ感', '明るさ'] },
  { id: 'mood', type: 'single', label: 'なりたい雰囲気', options: ['爽やか', '落ち着き', '自然体', 'おまかせ'] },
  { id: 'reference', type: 'text', label: '「こんな感じ」という参考イメージ（あれば）', placeholder: '例：休日にカフェで撮ったような自然な感じ' },
  { id: 'avoid', type: 'text', label: '逆に避けたい写真の傾向（あれば）', placeholder: '例：かしこまりすぎ・加工が強い など' },
  { id: 'outfit', type: 'text', label: '当日の服装の予定', placeholder: '例：白シャツ＋ベージュのパンツ' },
  { id: 'change', type: 'single', label: '着替え（2着目）', options: ['持参する', 'なし', '未定'] },
  { id: 'items', type: 'text', label: '写したい小物（メガネ・帽子・アクセサリー等）', placeholder: '例：黒縁メガネ' },
  { id: 'camera', type: 'single', label: '写真を撮られるのは得意ですか？', options: ['得意', 'ふつう', '苦手なのでリードしてほしい'] },
  { id: 'concern', type: 'text', label: '気にしている部分・写り方の希望（あれば）', placeholder: '例：左側から撮られるのが好き' },
  { id: 'other', type: 'text', label: 'その他、事前に伝えておきたいこと', placeholder: '自由記入' },
];

// ---- booking calendar constants ----
export const SLOT_TIMES = (() => {
  const slots = [];
  for (let h = 6; h <= 21; h++) {
    slots.push(String(h).padStart(2, '0') + ':00');
    slots.push(String(h).padStart(2, '0') + ':30');
  }
  return slots; // 06:00〜21:30（最終開始）、22:00終了
})();
export const WEEKDAY_JP = ['日', '月', '火', '水', '木', '金', '土'];
export const BOOKING_LEAD_DAYS = 3;
export const TOTAL_BOOKING_DAYS = 30;
// 日本の祝日（振替休日・国民の休日を含む）。カレンダーの色分けと、納品期限（営業日）の計算に使う。
// 2028年以降は追記が必要。
export const JP_HOLIDAYS = [
  '2026-01-01', '2026-01-12', '2026-02-11', '2026-02-23', '2026-03-20', '2026-04-29', '2026-05-03', '2026-05-04',
  '2026-05-05', '2026-05-06', '2026-07-20', '2026-08-11', '2026-09-21', '2026-09-22', '2026-09-23', '2026-10-12',
  '2026-11-03', '2026-11-23',
  '2027-01-01', '2027-01-11', '2027-02-11', '2027-02-23', '2027-03-21', '2027-03-22', '2027-04-29', '2027-05-03',
  '2027-05-04', '2027-05-05', '2027-07-19', '2027-08-11', '2027-09-20', '2027-09-23', '2027-10-11', '2027-11-03',
  '2027-11-23',
];

export function isoDate(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function buildBookingDays(count, anchor = new Date()) {
  const days = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(anchor);
    d.setDate(anchor.getDate() + BOOKING_LEAD_DAYS + i);
    const dow = d.getDay();
    const isHoliday = JP_HOLIDAYS.includes(isoDate(d));
    const labelColor = (dow === 0 || isHoliday) ? 'oklch(0.55 0.18 25)' : (dow === 6 ? 'oklch(0.5 0.16 250)' : 'oklch(0.3 0.02 240)');
    days.push({ index: i, date: d, iso: isoDate(d), label: WEEKDAY_JP[dow], dateLabel: (d.getMonth() + 1) + '/' + d.getDate(), labelColor });
  }
  return days;
}

export function addMinutes(timeStr, mins) {
  const [h, m] = timeStr.split(':').map(Number);
  const total = h * 60 + m + mins;
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}

// カメラマンへの報酬。サーバー側（functions/_lib/payouts.js など）もここを直接参照する。
//
// 定額ルール（カメラマン契約 第4条）：プランごとの定額＋オプション報酬。撮影日を問わず、まだ送金していない
// 予約と、PAYOUT_FIXED_FROM（JST）以降に送金した予約に適用する（11月以前の撮影にも適用。カメラマンと合意済み）。
//   ・金額はインボイス（適格請求書発行事業者）の登録の有無で変わる（FIXED_PLAN_PAYOUT / FIXED_OPTION_PAYOUT）
//   ・オプション報酬は、報酬対象のオプションが1件以上あれば、件数・内容にかかわらず1予約1回
//   ・撮影延長だけは別に、15分ごとに延長報酬（EXTEND_PAYOUT_PER_UNIT）。1予約1回のオプション報酬には数えない
//   ・モニター価格の予約も同じ定額。マッチング数保証の無料再撮影（plan_price 0）は報酬なし
//   photographerPayoutFor は「登録者の報酬額」を返し、未登録者との差額は taxDeductionFor が返す
//   （送金時に bookings.payout_tax_deduction へ記録。送金後に登録状況が変わっても額は変わらない）。
// PAYOUT_FIXED_FROM より前に送金済みの予約（旧ルール。実際に振り込んだ額のまま見せる）：プラン料金 ×
//   PHOTOGRAPHER_PAYOUT_RATE ＋ 報酬対象のオプション1件につき OPTION_PAYOUT_PER_ITEM。インボイス未登録で
//   差し引いた消費税相当額は payout_tax_deduction に記録済み。
// カメラマンの作業が増えないオプション（NON_PAYOUT_OPTION_KEYS）は、どちらのルールでも報酬の対象外。
export const PAYOUT_FIXED_FROM = '2026-12-01';
const PAYOUT_FIXED_FROM_MS = Date.parse(`${PAYOUT_FIXED_FROM}T00:00:00+09:00`);
export function usesFixedPayout(b) {
  if (!b) return false;
  if (b.payout_status !== 'released') return true;
  const at = Date.parse(b.payout_released_at || '');
  return Number.isFinite(at) && at >= PAYOUT_FIXED_FROM_MS;
}
export const FIXED_PLAN_PAYOUT = {
  smartphone: { registered: 3000, unregistered: 2700 },  // スマホプラン
  standard: { registered: 4000, unregistered: 3600 },    // スタンダード・スタンダードプラス・結婚相談所
};
export const FIXED_OPTION_PAYOUT = { registered: 1500, unregistered: 1350 };
export const EXTEND_PAYOUT_PER_UNIT = { registered: 1500, unregistered: 1350 }; // 撮影延長15分ごと
export const PHOTOGRAPHER_PAYOUT_RATE = 0.5;   // 旧ルール
export const OPTION_PAYOUT_PER_ITEM = 1500;    // 旧ルール
// 報酬の対象外のオプション：あんしん振替プラン（日程変更の権利）、異性スタッフ写真セレクト（運営スタッフが選ぶ）、
// 服装コーディネート（外部のコーディネーターが担当し、報酬は別に払う）。
export const NON_PAYOUT_OPTION_KEYS = ['reschedule', 'oppositeSexPick', 'coordinate'];
export const isPayoutOption = (option) => !NON_PAYOUT_OPTION_KEYS.includes(option && option.key);
// 報酬の対象になるオプションの件数。
export const payoutOptionCount = (booking) => (booking.options || []).filter(isPayoutOption).length;
// 定額ルールで「1予約1回のオプション報酬」の対象になるオプションの件数（撮影延長は別に15分ごとなので除く）。
export const onceOptionPayoutCount = (booking) => (booking.options || []).filter((o) => isPayoutOption(o) && o.key !== EXTEND_OPTION_KEY).length;
// お客様都合のキャンセルで、カメラマンへ補償として支払う額（税込）。当日（遅刻キャンセルを含む）¥2,000、
// 前日¥1,000。2日前より前のキャンセルは補償なし。キャンセルした時点の額を bookings.photographer_cancel_comp に記録する。
export const SAME_DAY_CANCEL_COMPENSATION = 2000;
export const DAY_BEFORE_CANCEL_COMPENSATION = 1000;
export const cancelCompensationFor = (daysBefore) => (daysBefore <= 0 ? SAME_DAY_CANCEL_COMPENSATION : daysBefore === 1 ? DAY_BEFORE_CANCEL_COMPENSATION : 0);
// キャンセル補償の明細の名前（遅刻キャンセル／当日／前日）。キャンセルした日（canceled_at）と撮影日で判定する。
export function cancelCompLabel(b) {
  if (b && b.cancel_reason === 'no_show') return '当日キャンセル補償（遅刻キャンセル）';
  const at = Date.parse((b && b.canceled_at) || '');
  if (Number.isFinite(at) && jstDateIso(new Date(at)) < String(b.booking_date)) return '前日キャンセル補償';
  return '当日キャンセル補償';
}

// モニター価格（当選者1回限り・半額）の対象プラン。
export const MONITOR_PLAN_NAMES = ['スタンダード', 'スマホプラン'];
// モニター価格は、募集したときの金額（オープン価格の半額）のまま固定する。オープン価格の割引が終わって
// プラン料金が上がっても、当選者に案内した額（スタンダード¥4,400・スマホ¥3,400）で予約できるように。
export const MONITOR_PRICES = { 'スタンダード': 4400, 'スマホプラン': 3400 };
export const monitorPriceFor = (planPrice, planName) => MONITOR_PRICES[planName] ?? Math.round(planPrice / 2);

const DAY_MS = 24 * 60 * 60 * 1000;

// 日本時間での日付（YYYY-MM-DD）。サーバー（UTC）でもブラウザでも同じ結果になる。
export function jstDateIso(now = new Date()) {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function addDaysToIso(iso, days) {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

function daysBetweenIso(fromIso, toIso) {
  return Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / DAY_MS);
}

// オプション料金の返金：3日前まで（無料キャンセルの期間）は全額返金。2日前・前日・当日のキャンセルと
// 遅刻キャンセルでは返金しない（プラン料金のキャンセル料に加えて、オプション料金も受け取る）。
// この扱いは、OPTIONS_NONREFUNDABLE_FROM 以降に作られた予約から（それより前の予約は、予約時の案内どおり
// オプション料金を全額返金する）。ただし、当日・撮影後に追加したオプション（addon_id つき）は、
// 追加するときの案内どおり、新しい扱いにする。
export const OPTIONS_NONREFUNDABLE_FROM = Date.parse('2026-12-02T00:00:00+09:00');
export function nonRefundableOptionsTotal(booking) {
  const created = Date.parse((booking && booking.created_at) || '');
  const paidOptions = (booking && booking.options) || [];
  if (Number.isFinite(created) && created >= OPTIONS_NONREFUNDABLE_FROM) {
    return booking.options_total != null ? booking.options_total : paidOptions.reduce((n, o) => n + (Number(o.price) || 0), 0);
  }
  return paidOptions.filter((o) => o.addon_id).reduce((n, o) => n + (Number(o.price) || 0), 0);
}

// お客様都合のキャンセルで、いくら返金し、いくらキャンセル料をいただくか。
// 規約どおり 3日前まで無料／2日前 50%／前日・当日 100%（プラン料金にかかる）。
// 2日前以降は、上のとおりオプション料金も返金しない（optionsKept）。fee は受け取る合計
// （プラン料金のキャンセル料＋返金しないオプション料金）、planFee はそのうちプラン分。
// 撮影開始時刻を過ぎたらマイページからはキャンセルできない（allowed: false）。
// サーバー（/api/bookings/cancel）とマイページの確認ダイアログで共用する。
export function cancellationQuote(booking, now = new Date()) {
  const start = new Date(`${booking.booking_date}T${String(booking.start_time).slice(0, 5)}:00+09:00`);
  if (!(now < start)) return { allowed: false };
  const daysBefore = daysBetweenIso(jstDateIso(now), booking.booking_date);
  const rate = daysBefore >= 3 ? 0 : daysBefore === 2 ? 0.5 : 1;
  const paid = booking.status === 'pending_payment' ? 0 : booking.total_price;
  const planFee = paid ? Math.min(paid, Math.round(booking.plan_price * rate)) : 0;
  // 服装コーディネートは、提案が完了していれば3日前までのキャンセルでも返金しない。
  const coordinateKept = booking.coordinate_done_at ? ((booking.options || []).find((o) => o.key === COORDINATE_OPTION_KEY) || {}).price || 0 : 0;
  const optionsKept = !paid ? 0 : Math.min(paid - planFee, daysBefore <= 2 ? nonRefundableOptionsTotal(booking) : coordinateKept);
  const fee = planFee + optionsKept;
  return {
    allowed: true,
    daysBefore,
    planFee,
    optionsKept,
    fee,
    refund: paid - fee,
    photographerComp: paid ? cancelCompensationFor(daysBefore) : 0,
  };
}

// 日程変更（お客様が同じカメラマン・同じプランで、日時だけを動かす）。
//   ・撮影日の3日前まで（日本時間）：誰でも無料。回数の制限なし
//   ・2日前〜撮影開始前：「あんしん振替プラン」に加入していて、まだ使っていない場合だけ、1回無料
//   ・それ以外：日程変更はできない（キャンセル規定どおりのキャンセルになる）
// サーバー（/api/bookings/reschedule）とマイページで同じ判定を使う。
export const RESCHEDULE_OPTION_KEY = 'reschedule';
export const RESCHEDULABLE_STATUSES = ['paid', 'confirmed', 'requested'];

// カメラマンの「予約を確認しました」。予約の確定・日程変更のたびに確認を求め
// （bookings.ack_requested_at）、PHOTOGRAPHER_ACK_HOURS 時間たっても押されなければ、
// 運営にメールで知らせ、カメラマンにも再度お知らせする（/api/bookings/ack-check）。
export const PHOTOGRAPHER_ACK_HOURS = 24;

// 確認待ちの予約か（確認を求めていて、まだ確認されておらず、有効な予約）。
export function awaitingPhotographerAck(b) {
  return !!(b && b.ack_requested_at && !b.photographer_ack_at && RESCHEDULABLE_STATUSES.includes(b.status));
}
export function rescheduleQuote(booking, now = new Date()) {
  if (!RESCHEDULABLE_STATUSES.includes(booking.status)) return { allowed: false, reason: 'status' };
  const start = new Date(`${booking.booking_date}T${String(booking.start_time).slice(0, 5)}:00+09:00`);
  if (!(now < start)) return { allowed: false, reason: 'started' };
  const daysBefore = daysBetweenIso(jstDateIso(now), booking.booking_date);
  if (daysBefore >= 3) return { allowed: true, daysBefore, usesPlan: false };
  const hasPlan = (booking.options || []).some((o) => o.key === RESCHEDULE_OPTION_KEY);
  if (!hasPlan) return { allowed: false, reason: 'no_plan', daysBefore };
  if (booking.reschedule_plan_used) return { allowed: false, reason: 'plan_used', daysBefore };
  return { allowed: true, daysBefore, usesPlan: true };
}

export const RESCHEDULE_DENIED_MESSAGE = {
  status: 'このご予約は日程変更できません。',
  started: '撮影開始時刻を過ぎたご予約は、日程変更できません。お問い合わせください。',
  no_plan: '撮影日の2日前からの日程変更は、「あんしん振替プラン」にご加入の方のみ可能です。ご都合がつかない場合は、キャンセル（キャンセル規定どおり）をご利用ください。',
  plan_used: '「あんしん振替プラン」の無料の日程変更は、1回までです。すでにご利用済みのため、これ以上は日程変更できません。',
};

// マッチング数保証：申請できるのは、撮影日＋30日（eligible_at）から14日間。
// 承認しても元の撮影の報酬は払うので、保証の申込み・申請はカメラマンへの送金を止めない。
export const GUARANTEE_WINDOW_DAYS = 30;
export const GUARANTEE_CLAIM_DAYS = 14;
export const guaranteeClaimDeadline = (claim) => addDaysToIso(claim.eligible_at, GUARANTEE_CLAIM_DAYS);

// カメラマンへの報酬は「納品月末締め・翌月25日払い」（フリーランス保護法の「給付の受領から
// 60日以内」に収まるように）。締めの基準日は納品日（JST）、キャンセルの補償は撮影日。
// 未納品の撮影は null。
export function payoutBasisDate(b) {
  if (b.status === 'canceled') return b.booking_date;
  return b.delivered_at ? jstDateIso(new Date(b.delivered_at)) : null;
}
// 締め済み（基準日の月が終わっている）＝今月25日の振込の対象か。
export function payoutMonthClosed(b, todayIso = jstDateIso()) {
  const d = payoutBasisDate(b);
  return !!d && d.slice(0, 7) < todayIso.slice(0, 7);
}

// モニター価格の定員（schema.sql の monitor_slots_left() と同じ値）。
export const MONITOR_CAPACITY = 10;

// 運営によるキャンセルの理由（/api/bookings/ops-cancel と運営画面で共用）。
export const OPS_CANCEL_REASONS = {
  photographer: 'カメラマンの都合により撮影ができなくなったため',
  weather: '悪天候により撮影ができなくなったため',
  transit: '公共交通機関の運休・遅延により撮影ができなくなったため',
  other: '運営の判断により',
};
// 運営による日程変更の理由（/api/bookings/reschedule と運営画面で共用）。label は画面、text はメール。
export const OPS_RESCHEDULE_REASONS = {
  transit: { label: '公共交通機関の運休・遅延（規約第5条・無料1回）', text: '公共交通機関の運休・遅延により集合時間に間に合わなかったため、利用規約第5条に基づき、無料で日程を変更いたしました（この無料の日程変更は1回限りです）。' },
  weather: { label: '悪天候', text: '悪天候のため、日程を変更いたしました。' },
  photographer: { label: 'カメラマンの都合', text: 'カメラマンの都合により、日程を変更いたしました。誠に申し訳ございません。' },
  other: { label: 'その他（お客様のご希望など）', text: '' },
};

// 納品期限（規約第6条：撮影日から通常3営業日以内。スピード納品は翌営業日）。
// 営業日は土日・祝日を除く日。
export const SPEED_DELIVERY_OPTION_KEY = 'speed';
export function addBusinessDays(iso, n) {
  let d = iso;
  let left = n;
  while (left > 0) {
    d = addDaysToIso(d, 1);
    const dow = new Date(`${d}T00:00:00Z`).getUTCDay();
    if (dow !== 0 && dow !== 6 && !JP_HOLIDAYS.includes(d)) left -= 1;
  }
  return d;
}
export function deliveryDueDate(booking) {
  const speed = (booking.options || []).some((o) => o.key === SPEED_DELIVERY_OPTION_KEY);
  return { date: addBusinessDays(booking.booking_date, speed ? 1 : 3), speed };
}
// 予約のプラン内容（確定メールで、お客様・カメラマンが内容を確認できるように）。
// プランの説明（例「45分・一眼20枚納品＋スマホ用5枚」）は予約時に bookings.plan_description に
// 保存したものを使い、古い予約は標準プラン（PRICING_PLANS）の説明で補う。
// 返り値は [{ k: '撮影時間', v: '45分' }, …]。
export function planDetailItems(b) {
  const desc = bookedPlanDesc(b);
  const optionKeys = ((b && b.options) || []).map((o) => o.key);
  const items = [];
  const minutes = (b && b.duration_min) || (desc.match(/(\d+)分/) || [])[1];
  const ext = extendCountOf(b);
  if (minutes) items.push({ k: '撮影時間', v: `${minutes}分${ext ? `（撮影延長${ext * EXTEND_UNIT_MIN}分を含む）` : ''}` });
  const count = desc.match(/(\d+)枚納品([＋+][^・]+)?/);
  if (count) items.push({ k: '納品枚数', v: `${count[1]}枚${count[2] ? `（${count[2].replace(/^[＋+]/, '＋')}）` : ''}${optionKeys.includes('fullData') ? '　※全データ納品オプションで、撮影した全カットもお渡しします' : ext ? '　※撮影延長をしても、納品枚数は変わりません' : ''}` });
  else if (desc) items.push({ k: 'プラン内容', v: desc });
  const smartphoneOnly = isSmartphoneOnlyPlan({ description: desc, name: b && b.plan_name });
  if (smartphoneOnly) items.push({ k: '撮影機材', v: 'スマートフォン' });
  else if (desc.includes('一眼')) items.push({ k: '撮影機材', v: '一眼カメラ' });
  if (b && b.booking_date) {
    const due = deliveryDueDate(b);
    const [, m, d] = due.date.split('-').map(Number);
    items.push({ k: '納品予定', v: `${m}月${d}日までに（撮影日から${due.speed ? '翌営業日・スピード納品' : '3営業日以内'}。土日祝を除く）` });
  }
  items.push({ k: '納品方法', v: 'Googleドライブの共有リンクを、メールとマイページでお届けします' });
  return items;
}

// 納品リンクとして受け付けるURL（https のみ）。
export const isValidDeliveryUrl = (u) => /^https:\/\/[^\s<>"']{4,490}$/.test(String(u || ''));

// 遅刻キャンセル（集合時間に15分以上遅れた場合。規約第5条）。運営が撮影開始後に
// 処理し、当日キャンセルと同じ扱いにする：プラン料金の100%をいただき、
// オプション料金は（OPTIONS_NONREFUNDABLE_FROM 以降の予約は）返金せず、カメラマンへは当日キャンセル補償。
// メールの送信記録（email_log.kind）の表示名。運営画面の予約カードで使う。
export const EMAIL_KIND_LABELS = {
  confirmed: '予約確定', rescheduled: '日程変更', ops_rescheduled: '日程変更（運営）', canceled: 'キャンセル',
  ops_canceled: 'キャンセル（運営）', no_show: '遅刻キャンセル', addon: 'オプション追加', delivered: '納品',
  delivery_updated: '納品リンクの更新', staff_pick: 'おすすめの3枚', message: 'メッセージの通知',
  guarantee_approved: '保証の承認', guarantee_rejected: '保証の審査結果', ack_reminder: '予約確認のお願い',
};

export const NO_SHOW_STATUSES = ['paid', 'confirmed', 'requested'];

// キャンセルより前に、Stripe の管理画面などで返金済みの額（予約の決済の分＋追加オプションの決済の分）。
// キャンセルで返金するときは、ここまでに返した分を差し引く（返しすぎを防ぐ）。
// addons：その予約の booking_addons（status・refunded_amount）。運営画面は予約の行に埋め込んで読む。
export function alreadyRefundedTotal(booking, addons = (booking && booking.booking_addons) || []) {
  const addonRefunds = (addons || []).filter((a) => a.status === 'paid').reduce((n, a) => n + (a.refunded_amount || 0), 0);
  return ((booking && booking.stripe_refunded_total) || 0) + addonRefunds;
}
export function noShowQuote(booking, now = new Date()) {
  const start = new Date(`${booking.booking_date}T${String(booking.start_time).slice(0, 5)}:00+09:00`);
  if (!NO_SHOW_STATUSES.includes(booking.status) || now < start || booking.payout_status === 'released') return { allowed: false };
  const paid = booking.total_price || 0;
  const planFee = Math.min(paid, booking.plan_price || 0);
  const optionsKept = Math.min(paid - planFee, nonRefundableOptionsTotal(booking));
  const fee = planFee + optionsKept;
  return { allowed: true, planFee, optionsKept, fee, refund: paid - fee, photographerComp: SAME_DAY_CANCEL_COMPENSATION };
}

// 売上管理（ops-sales.html）で使う、Stripe の決済手数料の概算率（決済額に対して）。
// 実際の率は Stripe との契約（ダッシュボードの「手数料」）に合わせて変更すること。
export const STRIPE_FEE_RATE = 0.036;
// 経費の科目（売上管理で入力）。並び順のまま選択肢に出る。
export const EXPENSE_CATEGORIES = ['広告宣伝費', '外注費（ヘアメイク等）', '交通費', '撮影機材・備品', '通信費・システム利用料', '支払手数料', '消耗品費', '会議費・交際費', 'その他'];
// 消費税率（売上の税抜表示用）。
export const CONSUMPTION_TAX_RATE = 0.10;

// 源泉徴収（カメラマンへの報酬＝写真の撮影料。個人への支払いは所得税・復興特別所得税を
// 差し引いて支払い、翌月10日までに税務署へ納付する）。1回の支払い（振込）ごとに、
// 100万円以下の部分は10.21%、100万円を超える部分は20.42%。1円未満は切り捨て。
// 報酬額は税込で、請求書で消費税を分けていないため、税込額を基準にする。
// 法人のカメラマンなど対象外の人は、運営画面で photographers.withholding_tax を外す。
export const WITHHOLDING_RATE = 0.1021;
export const WITHHOLDING_HIGH_RATE = 0.2042;
export const WITHHOLDING_THRESHOLD = 1000000;
export function withholdingTaxFor(amount) {
  const a = Math.max(0, Math.floor(amount || 0));
  if (a <= WITHHOLDING_THRESHOLD) return Math.floor(a * WITHHOLDING_RATE);
  // 2つの税率の部分を合わせてから切り捨てる（国税庁の計算方法）。
  return Math.floor(WITHHOLDING_THRESHOLD * WITHHOLDING_RATE + (a - WITHHOLDING_THRESHOLD) * WITHHOLDING_HIGH_RATE);
}
// 1回の支払いの源泉徴収額を、予約ごとの報酬額に比例して割り振る（記録・明細用）。
// 端数は報酬の大きい予約から1円ずつ足して、合計を支払い全体の税額に合わせる。
export function allocateWithholding(amounts, total) {
  const sum = amounts.reduce((n, a) => n + a, 0);
  if (!sum || !total) return amounts.map(() => 0);
  const shares = amounts.map((a) => Math.floor((total * a) / sum));
  let rest = total - shares.reduce((n, a) => n + a, 0);
  const order = amounts.map((a, i) => i).sort((i, j) => amounts[j] - amounts[i]);
  for (let k = 0; rest > 0; k = (k + 1) % order.length, rest -= 1) shares[order[k]] += 1;
  return shares;
}

// インボイス（適格請求書発行事業者）に登録していないカメラマンへの報酬は、運営が仕入税額控除を
// 受けられない（経過措置で一部のみ）ため、消費税相当額（税込報酬の 10/110、1円未満切り捨て）を
// 差し引いて支払う。不利益変更になるので、本人と合意し、契約書に定めたうえで、運営画面で
// 「控除を始める撮影日」（photographers.tax_deduction_from）を入れた日以降の撮影だけに適用する。
//   ・登録番号（photographers.invoice_number、T＋13桁）が入っている人には適用しない
//   ・キャンセルの補償は、撮影（役務）の対価ではない（不課税）ので適用しない
//   ・源泉徴収は、差し引いた後の報酬額を基準にする
// 送金を記録したときの額は bookings.payout_tax_deduction に残す（明細・売上管理はその額を使う）。
export const INVOICE_NUMBER_RE = /^T\d{13}$/;
export const isInvoiceRegistered = (photographer) => INVOICE_NUMBER_RE.test(String((photographer && photographer.invoice_number) || ''));
// インボイス未登録者からの差し引きを行うか（切り替え）。運営が消費税の免税事業者の間は行わず、
// 登録の有無にかかわらず全員に登録者の報酬額を支払う（2026-12 から）。運営が課税事業者になったら、
// カメラマンに事前に通知・協議したうえで true に戻す（契約 第4条）。送金済みの分の記録には影響しない。
export const INVOICE_DEDUCTION_ENABLED = false;
// 定額ルール（usesFixedPayout）の撮影は、契約で未登録者の報酬額が決まっているので、
// tax_deduction_from に関係なく、未登録なら差額を差し引く（INVOICE_DEDUCTION_ENABLED のときだけ）。
export function taxDeductionApplies(booking, photographer) {
  if (!INVOICE_DEDUCTION_ENABLED) return false;
  if (!booking || !photographer || booking.status === 'canceled') return false;
  if (isInvoiceRegistered(photographer)) return false;
  if (usesFixedPayout(booking)) return photographerPayoutFor(booking) > 0;
  if (!photographer.tax_deduction_from) return false;
  return String(booking.booking_date) >= String(photographer.tax_deduction_from);
}
export const consumptionTaxIncluded = (amount) => Math.floor((Math.max(0, amount || 0) * 10) / 110);
// 1件の予約の、インボイス未登録による差し引き（未送金の見込み）。送金済みは payout_tax_deduction を使う。
// 定額ルール：登録者と未登録者の報酬額の差（例 スタンダード＋オプション ¥5,500 − ¥4,950 ＝ ¥550）。
// 旧ルール：消費税相当額（10/110）。
export function taxDeductionFor(booking, photographer) {
  if (!taxDeductionApplies(booking, photographer)) return 0;
  if (usesFixedPayout(booking)) {
    const f = fixedPayoutParts(booking);
    return (f.plan.registered - f.plan.unregistered) + (f.option ? f.option.registered - f.option.unregistered : 0)
      + (f.extend ? f.extend.registered - f.extend.unregistered : 0);
  }
  return consumptionTaxIncluded(photographerPayoutFor(booking));
}
// 送金済みなら記録した額、未送金なら今の設定での見込み。
export function recordedOrEstimatedTaxDeduction(booking, photographer) {
  return booking.payout_status === 'released' ? (booking.payout_tax_deduction || 0) : taxDeductionFor(booking, photographer);
}

// 定額ルールの報酬の内訳（登録者・未登録者の両方の額）。無料の再撮影は null。
// extend：撮影延長の報酬（{ count, registered, unregistered }。count は15分の個数）。延長なしは null。
export function fixedPayoutParts(booking) {
  if (booking.reshoot_of || !(booking.plan_price > 0)) return null;
  const smartphone = isSmartphoneOnlyPlan({ name: booking.plan_name, plan_description: booking.plan_description });
  const ext = extendCountOf(booking);
  return {
    plan: smartphone ? FIXED_PLAN_PAYOUT.smartphone : FIXED_PLAN_PAYOUT.standard,
    option: onceOptionPayoutCount(booking) > 0 ? FIXED_OPTION_PAYOUT : null,
    extend: ext > 0
      ? { count: ext, registered: EXTEND_PAYOUT_PER_UNIT.registered * ext, unregistered: EXTEND_PAYOUT_PER_UNIT.unregistered * ext }
      : null,
  };
}
// 1件の予約についてカメラマンへ振り込む額（定額ルールは登録者の額。未登録者は taxDeductionFor を引く）。
// キャンセル済みはキャンセル補償（前日・当日）のみ。
export function photographerPayoutFor(booking) {
  if (booking.status === 'canceled') return booking.photographer_cancel_comp || 0;
  if (usesFixedPayout(booking)) {
    const f = fixedPayoutParts(booking);
    return f ? f.plan.registered + (f.option ? f.option.registered : 0) + (f.extend ? f.extend.registered : 0) : 0;
  }
  return Math.round(booking.plan_price * PHOTOGRAPHER_PAYOUT_RATE)
    + OPTION_PAYOUT_PER_ITEM * payoutOptionCount(booking);
}

// 決済待ち（pending_payment）の予約が枠を押さえておく時間（分）。Stripe Checkout の
// 有効期限（CHECKOUT_EXPIRES_MIN。Stripe の最短は30分）より長くしておく。そうしないと、
// 枠が空いたあとに先の人が支払えてしまい、同じ枠に2人が支払える。
// DB の booking_slots ビュー（schema.sql）の interval も同じ値にすること。
export const CHECKOUT_EXPIRES_MIN = 31;
export const PENDING_PAYMENT_HOLD_MIN = 35;

// モニター価格を使った予約が「使用済み」に数えられるか。キャンセル済みと、
// 決済されないまま枠の保持時間（PENDING_PAYMENT_HOLD_MIN）を過ぎた決済待ちは数えない（もう一度使える）。
export function monitorBookingCounts(b, now = new Date()) {
  if (b.status === 'canceled') return false;
  if (b.status === 'pending_payment' && now - new Date(b.created_at) > PENDING_PAYMENT_HOLD_MIN * 60 * 1000) return false;
  return true;
}

export function weatherIconFor(code) {
  if (code == null) return { icon: '', color: 'oklch(0.5 0.05 220)' };
  if (code <= 1) return { icon: '☀', color: 'oklch(0.68 0.17 55)' };
  if (code <= 48) return { icon: '☁', color: 'oklch(0.55 0.02 240)' };
  if (code >= 71 && code <= 77) return { icon: '❄', color: 'oklch(0.65 0.1 230)' };
  return { icon: '☂', color: 'oklch(0.55 0.15 245)' };
}

// ---- カレンダー（.ics の添付・カメラマンのカレンダー連携・「Googleカレンダーに追加」） ----
// 予定の中身（タイトル・説明・場所・日時）は、ここ1か所で決める。
// audience: 'customer' | 'photographer'。includeContact: 依頼者の連絡先を説明に入れるか
// （カレンダー連携のURLは外部に保存されるので、連絡先は入れない）。

// "2026-10-09" + "10:00:00"（日本時間） -> "20261009T010000Z"
export function calendarUtcStamp(dateIso, time) {
  const d = new Date(`${dateIso}T${String(time).slice(0, 5)}:00+09:00`);
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function bookingCalendarEvent(b, { audience, photographerName, origin, includeContact = true }) {
  const meeting = meetingPointForArea(b.area, b.booking_date, b.start_time);
  const forPhotographer = audience === 'photographer';
  const summary = forPhotographer
    ? `【PhotoMatch】撮影：${b.customer_name || '依頼者'} 様`
    : `【PhotoMatch】撮影（${photographerName || 'カメラマン'}）`;
  const description = [
    b.order_number ? `注文番号：${b.order_number}` : null,
    `プラン：${b.plan_name || '-'}`,
    `撮影エリア：${b.area || '-'}`,
    meeting ? `集合場所：${meeting.detail}` : null,
    meeting ? `地図：${mapUrlFor(meeting)}` : null,
    forPhotographer
      ? (includeContact ? `依頼者の連絡先：${b.customer_contact || '-'}` : '依頼者の連絡先・カウンセリングの回答は管理画面で確認できます。')
      : `カメラマン：${photographerName || '-'}`,
    origin ? `予約の確認：${origin}/${forPhotographer ? 'admin.html' : 'mypage.html'}` : null,
  ].filter(Boolean).join('\n');
  return {
    summary,
    description,
    location: meeting ? meeting.detail : (b.area || ''),
    start: calendarUtcStamp(b.booking_date, b.start_time),
    end: calendarUtcStamp(b.booking_date, b.end_time || b.start_time),
  };
}

// 「Googleカレンダーに追加」のリンク（開くと、内容が入った状態の予定作成画面になる）。
// maxLength を指定すると、超える場合は説明→場所の順に省く（LINEのボタンは1000文字まで）。
export function googleCalendarUrl(ev, { maxLength } = {}) {
  const build = (withDetails, withLocation) => {
    const q = new URLSearchParams({ action: 'TEMPLATE', text: ev.summary, dates: `${ev.start}/${ev.end}`, ctz: 'Asia/Tokyo' });
    if (withDetails && ev.description) q.set('details', ev.description);
    if (withLocation && ev.location) q.set('location', ev.location);
    return `https://calendar.google.com/calendar/render?${q.toString()}`;
  };
  if (!maxLength) return build(true, true);
  for (const [d, l] of [[true, true], [false, true], [false, false]]) {
    const url = build(d, l);
    if (url.length <= maxLength) return url;
  }
  return null;
}

// ---- カメラマン募集（recruit.html → /api/recruit/apply） ----
// 応募内容はDBに保存せず、運営にメールで知らせるだけ。画面とサーバーで同じ上限・判定を使う。
export const RECRUIT_AREAS = ['名古屋', '岐阜'];
export const RECRUIT_LIMITS = {
  name: 60, email: 254, phone: 30, gear: 400, experience: 1200, url: 500, instagram: 100, availability: 400, message: 2000,
};
// 入力を整えて確かめる。OK なら { app }、だめなら { error }。
// コーディネーター募集ページ（coordinator-recruit.html）の応募フォーム（/api/recruit/coordinator）。
export const COORDINATOR_RECRUIT_LIMITS = {
  name: 60, email: 254, phone: 30, experience: 1200, style: 400, url: 500, availability: 400, message: 2000,
};
export function normalizeCoordinatorApplication(input) {
  const src = input && typeof input === 'object' ? input : {};
  const L = COORDINATOR_RECRUIT_LIMITS;
  const str = (k, max) => String(src[k] == null ? '' : src[k]).replace(/\r\n?/g, '\n').trim().slice(0, max);
  const app = {
    name: str('name', L.name).replace(/\s+/g, ' '),
    email: str('email', L.email),
    phone: str('phone', L.phone),
    experience: str('experience', L.experience),
    style: str('style', L.style),
    portfolio: str('portfolio', L.url),
    availability: str('availability', L.availability),
    message: str('message', L.message),
  };
  if (!app.name || !app.email || !app.phone || !app.experience || !app.style || !app.availability) {
    return { error: '必須の項目を入力してください。' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(app.email) || /[\n,;<>]/.test(app.email)) return { error: 'メールアドレスの形式を確認してください。' };
  if (!/^[0-9０-９+\-－() ]{8,}$/.test(app.phone)) return { error: '電話番号を確認してください。' };
  if (app.portfolio && !/^https?:\/\/[^\s]+$/i.test(app.portfolio)) return { error: 'コーデの例のURLは http:// または https:// から入力してください。' };
  if (!src.agree) return { error: 'プライバシーポリシーへの同意が必要です。' };
  return { app };
}

export function normalizeRecruitApplication(input) {
  const src = input && typeof input === 'object' ? input : {};
  const str = (k, max) => String(src[k] == null ? '' : src[k]).replace(/\r\n?/g, '\n').trim().slice(0, max);
  const app = {
    name: str('name', RECRUIT_LIMITS.name).replace(/\s+/g, ' '),
    email: str('email', RECRUIT_LIMITS.email),
    phone: str('phone', RECRUIT_LIMITS.phone),
    areas: (Array.isArray(src.areas) ? src.areas : []).filter((a) => RECRUIT_AREAS.includes(a)),
    gear: str('gear', RECRUIT_LIMITS.gear),
    experience: str('experience', RECRUIT_LIMITS.experience),
    portfolio: str('portfolio', RECRUIT_LIMITS.url),
    instagram: str('instagram', RECRUIT_LIMITS.instagram),
    availability: str('availability', RECRUIT_LIMITS.availability),
    message: str('message', RECRUIT_LIMITS.message),
  };
  app.areas = [...new Set(app.areas)];
  if (!app.name || !app.email || !app.phone || !app.areas.length || !app.gear || !app.experience || !app.portfolio || !app.availability) {
    return { error: '必須の項目を入力してください。' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(app.email) || /[\n,;<>]/.test(app.email)) return { error: 'メールアドレスの形式を確認してください。' };
  if (!/^[0-9０-９+\-－() ]{8,}$/.test(app.phone)) return { error: '電話番号を確認してください。' };
  if (!/^https?:\/\/[^\s]+$/i.test(app.portfolio)) return { error: '作例のURLは http:// または https:// から入力してください。' };
  if (!src.agree) return { error: 'プライバシーポリシーへの同意が必要です。' };
  return { app };
}
