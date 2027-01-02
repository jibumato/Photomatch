// Lightweight client-side language switch for the customer-facing site:
// top page, search, profile, booking, login/reset-password, マイページ, the
// column, meeting points, monitor page, legal pages (courtesy translation —
// the Japanese text is authoritative) and the shared header/footer. The
// photographer/ops screens (pro-login, admin, ops) and the photographer
// guide (terms.html?key=pro) are Japanese-only.
//
// There is no build step and no router, so this is intentionally simple:
// the choice is stored in localStorage, every page re-reads it on load, and
// switching languages reloads the current page so each page's own render
// logic re-runs from scratch. Booking progress survives that reload via the
// existing draft mechanism (see js/pages/booking.js).
//
// Static page text uses declarative data-i18n / data-i18n-placeholder
// attributes, applied by applyI18n(). Text built from data — e.g. plan
// cards, FAQ entries — is translated by the page's own JS calling t()/tf()
// directly against the dictionaries below.
//
// What this does NOT do: translate email notifications (functions/_lib —
// those are server-side and always Japanese), or change the page's <title>/
// meta description for SEO (this is a visitor preference toggle, not a
// separate indexable /en/ URL).

const STORAGE_KEY = 'pm_lang';

export function getLang() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ja';
  } catch (e) {
    return 'ja';
  }
}

export function setLang(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang === 'en' ? 'en' : 'ja');
  } catch (e) {
    /* storage unavailable: the toggle just won't persist */
  }
}

// ---- static UI string dictionary (data-i18n keys) ----
// Keep keys grouped by page/component so a missing translation is easy to
// spot in review. Falls back to the key itself if a translation is missing,
// so a typo shows up as visibly wrong text rather than a blank.
const DICT = {
  // -- header / footer (js/layout.js) --
  'nav.search': { ja: 'カメラマンを探す', en: 'Find a Photographer' },
  'nav.meeting': { ja: '集合場所', en: 'Meeting Points' },
  'nav.column': { ja: 'コラム', en: 'Column' },
  'nav.faq': { ja: 'よくある質問', en: 'FAQ' },
  'nav.login': { ja: 'ログイン', en: 'Log In' },
  'nav.mypage': { ja: 'マイページ', en: 'My Page' },
  // サイト内の入口のボタンは「空き枠を見てみる」にそろえる（予約が確定するのは予約画面の「お支払いへ進む」だけ）。
  'nav.cta': { ja: '空き枠を見てみる', en: 'See open times' },
  'nav.menu': { ja: 'メニュー', en: 'Menu' },
  'footer.tagline': { ja: '東海発、マッチングアプリ写真専門サービス', en: 'Tokai-based dating-app photo service' },
  'footer.serviceInfo': { ja: 'サービス情報', en: 'Service Info' },
  'footer.areas': { ja: '対応エリア', en: 'Areas' },
  'footer.areaNagoya': { ja: '名古屋で撮影', en: 'Shoot in Nagoya' },
  'footer.areaGifu': { ja: '岐阜で撮影', en: 'Shoot in Gifu' },
  'footer.meeting': { ja: '集合場所', en: 'Meeting Points' },
  'footer.contact': { ja: 'お問い合わせ', en: 'Contact' },
  'footer.google': { ja: 'Googleマップ・口コミ', en: 'Google Maps & reviews' },
  'footer.googleAria': { ja: 'GoogleマップのPhotoMatchのページを開く（新しいタブ）', en: 'Open PhotoMatch on Google Maps (new tab)' },
  'footer.contactNote': { ja: 'InstagramのDMで受け付けています', en: 'Send us a DM on Instagram' },
  'footer.instagramAria': { ja: 'PhotoMatch運営のInstagram（@photomatch_form）を開く（新しいタブ）', en: 'Open PhotoMatch on Instagram (@photomatch_form, new tab)' },
  'footer.company': { ja: '運営会社', en: 'Company' },
  'footer.column': { ja: 'コラム', en: 'Column' },
  'footer.monitor': { ja: 'モニター価格プラン募集', en: 'Monitor Pricing' },
  'footer.recruit': { ja: 'カメラマン募集', en: 'Join as a Photographer' },
  'footer.coordinatorRecruit': { ja: 'コーディネーター募集', en: 'Join as a Coordinator' },
  'footer.tokushoho': { ja: '特定商取引法に基づく表記', en: 'Legal Notice' },
  'footer.privacy': { ja: 'プライバシーポリシー', en: 'Privacy Policy' },
  'footer.terms': { ja: '利用規約', en: 'Terms of Service' },
  'lang.toggle.label': { ja: 'English', en: '日本語' },

  // -- login.html --
  'login.title.login': { ja: 'ログイン', en: 'Log In' },
  'login.title.signup': { ja: '新規登録', en: 'Sign Up' },
  'login.lead': { ja: 'マイページから予約情報を確認できます。', en: 'Log in to view and manage your bookings.' },
  'login.field.name': { ja: 'お名前', en: 'Name' },
  'login.field.gender': { ja: '性別', en: 'Gender' },
  'login.gender.placeholder': { ja: '選択してください', en: 'Select' },
  'login.gender.hint': { ja: '「異性スタッフ写真セレクト」（オプション）の担当を決めるために使います。ほかの用途には使いません。', en: 'Used only to assign the Opposite-Gender Staff Pick option. Not used for anything else.' },
  'login.gender.required': { ja: '性別を選択してください。', en: 'Please select your gender.' },
  'login.field.email': { ja: 'メールアドレス', en: 'Email Address' },
  'login.field.password': { ja: 'パスワード', en: 'Password' },
  'login.submit.login': { ja: 'ログイン', en: 'Log In' },
  'login.submit.signup': { ja: '登録する', en: 'Sign Up' },
  'login.forgot': { ja: 'パスワードをお忘れの方', en: 'Forgot your password?' },
  'login.toggle.toSignup.prefix': { ja: 'アカウントをお持ちでない方は ', en: "Don't have an account? " },
  'login.toggle.toSignup.link': { ja: '新規登録', en: 'Sign up' },
  'login.toggle.toLogin.prefix': { ja: 'すでにアカウントをお持ちの方は ', en: 'Already have an account? ' },
  'login.toggle.toLogin.link': { ja: 'ログイン', en: 'Log in' },
  'login.signupConfirmSent': { ja: '{email} に確認メールをお送りしました。メール内のリンクを開くと登録が完了します。', en: "We've sent a confirmation email to {email}. Open the link inside it to finish signing up." },
  'login.genericError': { ja: 'メールアドレスまたはパスワードが正しくありません。', en: 'Incorrect email or password.' },
  'login.error.invalid': { ja: 'メールアドレスまたはパスワードが正しくありません。わからない場合は「パスワードをお忘れの方」から設定し直せます。', en: 'Incorrect email or password. If you are not sure, you can set a new one from "Forgot your password?".' },
  'login.error.notConfirmed': { ja: 'メールアドレスの確認が済んでいません。登録時にお送りした確認メールのリンクを開いてください。', en: 'Your email address is not confirmed yet. Please open the link in the confirmation email we sent.' },
  'login.error.rateLimited': { ja: '試行回数が多すぎます。少し時間をおいてから、もう一度お試しください。', en: 'Too many attempts. Please wait a moment and try again.' },
  'login.error.alreadyRegistered': { ja: 'このメールアドレスはすでに登録されています。ログインしてください。', en: 'This email address is already registered. Please log in.' },
  'login.error.weakPassword': { ja: 'パスワードは6文字以上でご記入ください。', en: 'Password must be at least 6 characters.' },
  'login.error.network': { ja: '通信に失敗しました。電波の良い場所で、もう一度お試しください。', en: 'Connection failed. Please check your connection and try again.' },

  // -- reset-password.html --
  'reset.back': { ja: '← ログインに戻る', en: '← Back to Log In' },
  'reset.title': { ja: 'パスワード再設定', en: 'Reset Password' },
  'reset.request.lead': { ja: 'ご登録のメールアドレスを入力してください。パスワード再設定用のリンクをお送りします。', en: 'Enter the email address on your account and we will send you a link to reset your password.' },
  'reset.request.emailLabel': { ja: 'メールアドレス', en: 'Email Address' },
  'reset.request.button': { ja: '再設定メールを送る', en: 'Send Reset Email' },
  'reset.update.lead': { ja: '新しいパスワードを入力してください。', en: 'Please enter a new password.' },
  'reset.update.passwordLabel': { ja: '新しいパスワード', en: 'New Password' },
  'reset.update.password2Label': { ja: '新しいパスワード（確認）', en: 'Confirm New Password' },
  'reset.update.button': { ja: 'パスワードを変更する', en: 'Change Password' },
  'reset.request.emailInvalid': { ja: 'メールアドレスを正しくご記入ください。', en: 'Please enter a valid email address.' },
  'reset.request.doneTitle': { ja: 'メールを送信しました', en: 'Email sent' },
  'reset.request.doneBody': { ja: '{email} がご登録済みの場合、パスワード再設定用のリンクをお送りしました。メール内のリンクを開いて、新しいパスワードを設定してください。届かない場合は迷惑メールフォルダもご確認ください。', en: "If {email} is registered with us, we've sent a password reset link to it. Open the link in the email to set a new password. If it doesn't arrive, please check your spam folder too." },
  'reset.request.resendButton': { ja: 'もう一度送る', en: 'Send again' },
  'reset.request.rateLimited': { ja: '短時間に何度も送信されています。数分おいてから再度お試しください。', en: 'Too many requests in a short time. Please wait a few minutes and try again.' },
  'reset.request.sendFailed': { ja: '送信に失敗しました。時間をおいて再度お試しください。', en: 'Failed to send. Please try again shortly.' },
  'reset.update.passwordTooShort': { ja: 'パスワードは6文字以上でご記入ください。', en: 'Password must be at least 6 characters.' },
  'reset.update.passwordMismatch': { ja: '確認用のパスワードが一致しません。', en: 'The passwords do not match.' },
  'reset.update.samePassword': { ja: '以前と同じパスワードは使えません。別のパスワードをご入力ください。', en: 'You cannot reuse your previous password. Please choose a different one.' },
  'reset.update.linkExpired': { ja: 'リンクの有効期限が切れています。お手数ですが、再設定メールをもう一度お送りください。', en: 'This link has expired. Please request a new password reset email.' },
  'reset.update.failed': { ja: 'パスワードを変更できませんでした。時間をおいて再度お試しください。', en: 'Could not change your password. Please try again shortly.' },
  'reset.link.invalidTitle': { ja: 'リンクが無効か、有効期限が切れています', en: 'This link is invalid or has expired' },
  'reset.link.invalidBody': { ja: 'お手数ですが、下のフォームから再設定メールをもう一度お送りください。', en: 'Please use the form below to send a new password reset email.' },
  'reset.link.expiredTitle': { ja: 'リンクの有効期限が切れています', en: 'This link has expired' },
  'reset.done.title': { ja: 'パスワードを変更しました', en: 'Password changed' },
  'reset.done.body': { ja: '自動的に移動します。移動しない場合は{link}。', en: "You'll be redirected automatically. If not, {link}." },
  'reset.done.linkText': { ja: 'こちら', en: 'click here' },
  'reset.backToBooking': { ja: '← ご予約に戻る', en: '← Back to Your Booking' },

  // ---------- email-confirmed.html ----------
  'confirm.title': { ja: 'メールアドレスの確認が完了しました', en: 'Your email address is confirmed' },
  'confirm.lead.client': { ja: 'ご登録ありがとうございます。ログインした状態になっています。', en: "Thanks for signing up. You're now logged in." },
  'confirm.lead.pro': { ja: 'カメラマンアカウントの登録が完了し、ログインした状態になっています。', en: "Your photographer account is set up and you're now logged in." },
  'confirm.pro.stepsTitle': { ja: 'はじめに設定すること', en: 'First steps' },
  'confirm.pro.step1': { ja: '撮影を受け付ける時間枠を設定する', en: 'Set the time slots you can take bookings' },
  'confirm.pro.step2': { ja: '報酬の振込先口座を登録する', en: 'Register the bank account for your payouts' },
  'confirm.pro.note': { ja: '写真・紹介文・料金プランなどのプロフィールは運営が整えたあと、検索ページに公開されます。', en: 'Your profile (photo, bio and plans) goes live in search once our team has set it up.' },
  'confirm.cta.pro': { ja: '管理画面へ進む', en: 'Go to Dashboard' },
  'confirm.cta.mypage': { ja: 'マイページへ進む', en: 'Go to My Page' },
  'confirm.cta.continue': { ja: '続ける', en: 'Continue' },
  'confirm.error.title': { ja: '確認リンクが無効か、有効期限が切れています', en: 'This confirmation link is invalid or has expired' },
  'confirm.error.body': { ja: 'このリンクはすでに使用済みの可能性があります。確認が済んでいれば、そのままログインできます。ログインできない場合は、お手数ですがもう一度ご登録ください。', en: "The link may already have been used. If your email is already confirmed, you can simply log in. If you can't, please sign up again." },
  'confirm.error.cta': { ja: 'ログイン画面へ', en: 'Go to Log In' },

  // -- search.html --
  'search.back': { ja: '← トップに戻る', en: '← Back to Top' },
  'search.title': { ja: 'カメラマンを探す', en: 'Find a Photographer' },
  'search.filter.area': { ja: '撮影エリア', en: 'Area' },
  'search.filter.conditions': { ja: 'こだわり条件', en: 'Preferences' },
  'search.filter.femaleOnly': { ja: '女性カメラマンのみ', en: 'Female photographers only' },
  'search.filter.femaleNote': { ja: '同伴者ありでの撮影もご相談いただけます。', en: "You're welcome to bring someone along to the shoot — just let us know." },
  'search.filter.englishOnly': { ja: '英語対応カメラマンのみ', en: 'English-speaking photographers only' },
  'search.filter.sort': { ja: '並び替え', en: 'Sort By' },
  'search.sort.recommended': { ja: 'おすすめ順', en: 'Recommended' },
  'search.sort.rating': { ja: '評価が高い順', en: 'Highest Rated' },
  'search.sort.reviews': { ja: 'レビューが多い順', en: 'Most Reviewed' },
  'search.filter.areaAll': { ja: 'すべて', en: 'All' },
  'search.badge.verified': { ja: '審査済', en: 'Verified' },
  'badge.shoots': { ja: '実績{n}+', en: '{n}+ shoots' },
  'search.badge.english': { ja: '英語対応', en: 'English OK' },
  'search.empty.reset': { ja: '条件をリセットする', en: 'Reset filters' },
  'search.empty.title': { ja: '条件に合うカメラマンが見つかりませんでした。', en: 'No photographers match those filters.' },
  'search.filterToggle': { ja: '絞り込み・並び替え', en: 'Filter & Sort' },
  'search.filter.hint.open': { ja: '絞り込む ▾', en: 'Filter ▾' },
  'search.filter.hint.close': { ja: '閉じる ▴', en: 'Close ▴' },
  'search.loadError': { ja: 'カメラマン情報の取得に失敗しました。Supabaseの接続設定（js/config.js）をご確認ください。', en: 'Failed to load photographers. Please check the Supabase connection settings (js/config.js).' },
  'common.loading': { ja: '読み込み中…', en: 'Loading…' },

  // -- profile.html --
  'profile.back': { ja: '← 検索結果に戻る', en: '← Back to Results' },
  'profile.badge.verified': { ja: '審査済カメラマン', en: 'Verified Photographer' },
  'profile.badge.english': { ja: '英語対応', en: 'English OK' },
  'profile.plans': { ja: '料金プラン', en: 'Pricing Plans' },
  'profile.reviews': { ja: 'レビュー', en: 'Reviews' },
  'profile.plansEmpty': { ja: 'プラン情報がありません。', en: 'No plans available.' },
  // プランが決まっている人のボタン（料金カード・プロフィールのプラン）。
  'search.card.book': { ja: '空き枠を見る', en: 'See open times' },
  'search.card.profile': { ja: 'プロフィール', en: 'Profile' },
  'profile.bookThisPlan': { ja: 'このプランの空き枠を見る', en: 'See open times for this plan' },
  'profile.chosenPlan': { ja: '選択中のプラン', en: 'Your plan' },
  'profile.otherPlans': { ja: 'ほかのプランに変更する', en: 'Choose a different plan' },
  'profile.bookCta': { ja: '空き枠を見てみる', en: 'See open times' },
  'profile.taxIncluded': { ja: '税込', en: 'tax incl.' },
  'profile.paused': { ja: '現在、こちらのカメラマンは新規のご予約受付を休止しています。', en: 'This photographer is not accepting new bookings right now.' },
  'profile.loadError': { ja: 'カメラマン情報の取得に失敗しました。', en: 'Failed to load photographer information.' },
  'profile.jaOnlyNote': { ja: '', en: 'Profile details below are shown as written by the photographer, in Japanese unless noted otherwise.' },
  'profile.bookHint': { ja: '空き枠を選ぶとその場で予約が確定します。', en: "Picking a time confirms your booking right away." },

  // -- booking.html --
  'booking.plan.back': { ja: '← プロフィールに戻る', en: '← Back to Profile' },
  'booking.plan.title': { ja: '撮影プランを選ぶ', en: 'Choose a Plan' },
  'booking.plan.loginNoteTitle': { ja: '会員登録について', en: 'About Creating an Account' },
  'booking.plan.loginNoteBody': { ja: '事前の会員登録は不要です。ご連絡先の入力画面でメールアドレスとパスワードを入れるだけで、そのまま登録・ご予約いただけます。', en: "No account needed up front — enter your email and a password on the contact step and you're registered and booked in one go." },
  'booking.slot.backToList': { ja: '← カメラマン選びに戻る', en: '← Back to Photographers' },
  'booking.slot.profileLink': { ja: 'プロフィール・レビューを見る', en: 'View profile & reviews' },
  'booking.slot.back': { ja: '← プラン選択に戻る', en: '← Back to Plans' },
  'booking.slot.title': { ja: '空き枠を選ぶ', en: 'Choose a Time' },
  'booking.slot.areaHeading': { ja: '撮影希望エリアを選ぶ', en: 'Choose a Shoot Area' },
  'booking.slot.areaInfoTitle': { ja: '{area}での撮影です', en: 'This shoot takes place in the {area}' },
  'booking.slot.meetingPoint': { ja: '集合場所：', en: 'Meeting point: ' },
  'booking.confirm.placeTitle': { ja: '撮影場所・集合場所', en: 'Shoot Location & Meeting Point' },
  'booking.confirm.spotLabel': { ja: '撮影場所', en: 'Shoot location' },
  'booking.confirm.meetLabel': { ja: '集合場所', en: 'Meeting point' },
  'booking.confirm.eveningNote': { ja: '17時以降の撮影のため、{place}で撮影します。', en: 'Because your shoot starts at 5:00 pm or later, it takes place {place}.' },
  'booking.confirm.meetNote': { ja: '当日は、この集合場所に直接お越しください。', en: 'Please come straight to this meeting point on the day.' },
  'booking.slot.meetingSeasonal': { ja: '撮影日の季節によって変わります（日時を選ぶと、次の画面に表示されます）。', en: 'It depends on the season of your shoot date (shown on the next screen once you pick a time).' },
  'booking.slot.meetingMap': { ja: 'Googleマップで見る', en: 'Open in Google Maps' },
  'booking.slot.meetingMore': { ja: '集合場所の案内', en: 'Meeting point guide' },
  'booking.slot.meetingNote': { ja: '当日はこの集合場所に直接お越しください。エリアをお間違えのないよう、ご確認ください。', en: 'Please come directly to this meeting point on the day. Double-check that this is the area you meant.' },
  'booking.payment.meetingLine': { ja: '集合場所：{detail}', en: 'Meeting point: {detail}' },
  'booking.slot.areaHeadingFixed': { ja: '撮影エリア（このカメラマンの担当エリア）', en: "Shoot Area (this photographer's area)" },
  'booking.slot.scrollHint': { ja: '→ 表がはみ出す場合は横にスクロールしてご覧ください', en: '→ Scroll sideways if the table runs off the screen' },
  'booking.slot.legend.available': { ja: '予約可能', en: 'Available' },
  'booking.slot.legend.taken': { ja: '予約済み', en: 'Booked' },
  'booking.slot.legend.insufficient': { ja: '受付なし・枠不足', en: 'Not offered / not enough time' },
  'booking.slot.loginNoteTitle': { ja: '会員登録について', en: 'About Creating an Account' },
  'booking.slot.loginNoteBody': { ja: '事前の会員登録は不要です。次の画面でメールアドレスとパスワードを入れるだけで、そのまま登録・ご予約いただけます。', en: "No account needed up front — enter your email and a password on the next step and you're registered and booked in one go." },
  'booking.contact.back': { ja: '← 枠選択に戻る', en: '← Back to Time Selection' },
  'booking.contact.title': { ja: 'ご連絡先の入力・お支払い', en: 'Contact Details & Payment' },
  'booking.contact.name': { ja: 'お名前', en: 'Name' },
  'booking.contact.gender': { ja: '性別', en: 'Gender' },
  'booking.contact.source': { ja: 'PhotoMatchを何で知りましたか？', en: 'How did you hear about PhotoMatch?' },
  'booking.contact.sourcePlaceholder': { ja: '選択してください', en: 'Please choose' },
  'booking.contact.sourceHint': { ja: 'サービスの改善に使います。', en: 'This helps us improve the service.' },
  'common.optional': { ja: '任意', en: 'Optional' },
  'booking.contact.genderHint': { ja: '「異性スタッフ写真セレクト」の担当を決めるために使います。ほかの用途には使いません。', en: 'Used only to assign the Opposite-Gender Staff Pick option. Not used for anything else.' },
  'booking.contact.genderError': { ja: '性別を選択してください', en: 'Please select your gender' },
  'booking.contact.genderOptionError': { ja: '「異性スタッフ写真セレクト」は、性別を「男性」または「女性」にした方のみご利用いただけます。性別を変更するか、このオプションを外してください。', en: 'The Opposite-Gender Staff Pick option is available only when your gender is Male or Female. Change your gender or remove this option.' },
  'booking.contact.namePlaceholder': { ja: '例）山田 太郎', en: 'e.g. Taro Yamada' },
  'booking.contact.nameError': { ja: 'お名前をご記入ください', en: 'Please enter your name' },
  'booking.contact.email': { ja: 'メールアドレス', en: 'Email Address' },
  'booking.contact.emailPlaceholder': { ja: '例）guest@example.com', en: 'e.g. guest@example.com' },
  'booking.contact.emailHint': { ja: '予約確定メールをお送りします。', en: "We'll send your booking confirmation here." },
  'booking.contact.loggedInEmailHint': { ja: 'ログイン中のアカウントのメールアドレスです。予約確定メールをこちらにお送りします。', en: "This is your logged-in account's email address. Your booking confirmation will be sent here." },
  'booking.contact.emailError': { ja: 'メールアドレスを正しくご記入ください', en: 'Please enter a valid email address' },
  'booking.contact.password': { ja: 'パスワード', en: 'Password' },
  'booking.contact.passwordPlaceholder': { ja: '6文字以上', en: '6+ characters' },
  'booking.contact.passwordHint': { ja: '初めての方はこのまま会員登録、登録済みの方はログインします（別ページへの移動はありません）。マイページでの予約確認・カメラマンとのメッセージに使います。', en: "First time here? This creates your account. Already registered? This logs you in — no separate page needed. You'll use it to check your booking and message the photographer." },
  'booking.contact.phone': { ja: '電話番号', en: 'Phone Number' },
  'booking.contact.optional': { ja: '任意', en: 'optional' },
  'booking.contact.phonePlaceholder': { ja: '例）090-1234-5678', en: 'e.g. 090-1234-5678' },
  'booking.contact.phoneHint': { ja: '当日、集合場所で会えないときなどの緊急連絡に使います。', en: "Used only to reach you on the day, e.g. if you can't find each other at the meeting point." },
  'booking.contact.phoneError': { ja: '電話番号を正しくご記入ください（例：090-1234-5678）', en: 'Please enter a valid phone number (e.g. 090-1234-5678).' },
  'booking.contact.options': { ja: 'オプション（追加料金・任意）', en: 'Add-ons (extra charge, optional)' },
  'booking.option.extendPer': { ja: '／15分', en: ' / 15 min' },
  'booking.option.extendDuration': { ja: '{base}分＋延長{ext}', en: '{base} min + {ext}' },
  'booking.option.extendNone': { ja: '延長なし', en: 'No extension' },
  'booking.option.extendValue': { ja: '＋{min}分（{n}個）', en: '+{min} min ({n})' },
  'booking.option.extendDec': { ja: '延長を15分減らす', en: 'Remove 15 minutes' },
  'booking.option.extendInc': { ja: '延長を15分増やす', en: 'Add 15 minutes' },
  'booking.option.coordinateTooLate': { ja: 'この撮影日では選べません（撮影日の5日前までのご予約が対象です）', en: 'Not available for this date (book at least 5 days before the shoot)' },
  'booking.option.extendMax': { ja: 'この開始時間からは、最大{min}分まで延長できます（後ろの時間が埋まっているため）。もっと延長したい場合は、日時を選び直してください。', en: 'From this start time you can extend by up to {min} min (the time after it is already taken). To extend further, pick another time.' },
  'booking.option.extendBlocked': { ja: 'この開始時間の後ろは埋まっているため、延長できません。延長したい場合は、日時を選び直してください。', en: "The time right after this slot is taken, so the shoot can't be extended. To extend, pick another time." },
  'booking.contact.dayOfTitle': { ja: '撮影当日について', en: 'On the Day of Your Shoot' },
  'booking.contact.changeTitle': { ja: 'お着替えについて', en: 'Changing outfits' },
  'booking.contact.changeBody': { ja: '撮影中に衣装を着替える場合は、お着替えの服を撮影当日にすべてご持参ください（撮影の途中で取りに戻ることはできません）。なお、着替えのお時間も撮影時間（45分）に含まれます。', en: "If you'd like to change outfits during the shoot, please bring all your changes of clothes with you on the day (there is no time to go and get them during the shoot). Note that the time it takes to change is included in the shoot time (45 minutes)." },
  'booking.contact.dayOfBody': { ja: '当日の流れ：集合場所でご挨拶・撮影イメージの確認 → 撮影 → その場で解散(データは後日メール)。<br>持ち物：特別なものは不要です。着替える場合は、お着替えの服（1〜2着）を撮影当日にすべてご持参ください（着替えの時間も撮影時間に含まれます）。<br>服装：白・ネイビー・ベージュなど明るめの無地がおすすめです。', en: "What to expect: meet at the pickup point, quickly go over the look you want, shoot, then you're free to go (photos follow by email).<br>What to bring: nothing special. If you'd like to change outfits, bring all of them (one or two) with you on the day (changing time is included in the shoot time).<br>What to wear: light, plain colors like white, navy, or beige tend to photograph best." },
  'booking.contact.cancelTitle': { ja: 'キャンセルポリシー', en: 'Cancellation Policy' },
  'booking.contact.cancelBody': { ja: '撮影日の3日前まで：無料 ／ 2日前：プラン料金の50% ／ 前日・当日：プラン料金の100%（オプション料金は、3日前までは全額返金。2日前以降のキャンセルでは返金しません。服装コーディネートは、提案の完了後は返金しません）<br>集合時間に15分以上遅れた場合、キャンセル扱いとなることがあり、その際の返金はできません。', en: '3+ days before: free ／ 2 days before: 50% of the plan fee ／ the day before or same day: 100% of the plan fee (options are refunded in full up to 3 days before, but not refunded from 2 days before; Outfit Coordination is not refunded once the suggestions are complete).<br>Arriving more than 15 minutes late may be treated as a same-day cancellation, which is non-refundable.' },
  'booking.contact.rescheduleTitle': { ja: '日程振替について', en: 'Rescheduling' },
  'booking.contact.rescheduleBody': { ja: '撮影日の3日前までは、マイページからいつでも無料で日程を変更できます。撮影日の2日前から撮影開始前までは、「あんしん振替プラン」（+¥4,800）にご加入の場合に限り、1回まで無料で日程を変更できます（当日の急な体調不良・急用にも対応）。未加入の場合、2日前以降の日程変更はできず、キャンセル（上記のキャンセル規定）となります。', en: 'Until 3 days before your shoot you can reschedule for free from My Page, as often as you like. From 2 days before until the shoot starts, you can reschedule once for free only with the Peace-of-Mind Reschedule Plan (+¥4,800) — it also covers sudden illness or an urgent conflict on the day. Without the plan, rescheduling is not available from 2 days before; the cancellation policy above applies.' },
  'booking.confirm.sheetNote': { ja: '', en: 'This questionnaire is only available in Japanese.' },
  'booking.contact.submit': { ja: 'お支払いへ進む', en: 'Continue to Payment' },
  'booking.contact.total': { ja: '合計（税込）', en: 'Total (tax incl.)' },
  'booking.payment.title': { ja: 'お支払い', en: 'Payment' },
  'booking.payment.lead': { ja: 'ご予約時に全額をお支払いいただきます。お支払いはクレジットカードとPayPayに対応しています。', en: 'Full payment is collected at booking, by credit card or PayPay.' },
  'booking.payment.stripeNote': { ja: 'Stripeの決済ページへ移動します。カード情報はPhotoMatchのサーバーを経由しません。', en: "You'll be taken to Stripe's secure payment page. Your card details never pass through PhotoMatch's servers." },
  'booking.payment.cancelTitle': { ja: 'キャンセルポリシー', en: 'Cancellation Policy' },
  'booking.payment.cancelBody': { ja: '撮影日の3日前まで：無料 ／ 2日前：プラン料金の50% ／ 前日・当日：プラン料金の100%（オプション料金は、3日前までは全額返金。2日前以降のキャンセルでは返金しません。服装コーディネートは、提案の完了後は返金しません）', en: '3+ days before: free ／ 2 days before: 50% of the plan fee ／ the day before or same day: 100% of the plan fee (options are refunded in full up to 3 days before, but not refunded from 2 days before; Outfit Coordination is not refunded once the suggestions are complete).' },
  'booking.payment.agree': { ja: '<a href="terms.html?key=terms" target="_blank" rel="noopener">利用規約</a>・<a href="terms.html?key=privacy" target="_blank" rel="noopener">プライバシーポリシー</a>・上記のキャンセルポリシーを確認し、同意します', en: 'I have read and agree to the <a href="terms.html?key=terms" target="_blank" rel="noopener">Terms of Service</a>, the <a href="terms.html?key=privacy" target="_blank" rel="noopener">Privacy Policy</a>, and the cancellation policy above' },
  'booking.payment.agreeRequired': { ja: 'お支払いの前に、利用規約などへの同意にチェックを入れてください。', en: 'Please check the box to agree to the terms before paying.' },
  'booking.confirm.title': { ja: 'お支払い・ご予約が完了しました', en: 'Payment Complete — Booking Confirmed' },
  'booking.confirm.checkingTitle': { ja: 'お支払いを確認しています…', en: 'Confirming your payment…' },
  'booking.confirm.checkingLead': { ja: '数秒〜1分ほどかかることがあります。このままお待ちください。', en: 'This can take a few seconds to a minute. Please wait.' },
  'booking.confirm.slowTitle': { ja: 'お支払いの確認に時間がかかっています', en: 'Payment confirmation is taking longer than usual' },
  'booking.confirm.slowLead': { ja: 'お支払いが完了していれば、まもなく予約確定のメールが届き、マイページに表示されます。しばらくしても届かない場合は、お手数ですが info.photomatch@gmail.com までご連絡ください。', en: 'If your payment went through, a confirmation email will arrive shortly and the booking will appear on My Page. If it does not, please contact info.photomatch@gmail.com.' },
  'booking.confirm.failedTitle': { ja: 'ご予約を確定できませんでした', en: 'We could not confirm this booking' },
  'booking.confirm.failedLead': { ja: 'お支払いの間に同じ枠が埋まったなどの理由で、ご予約を確定できませんでした。お支払いいただいた金額は全額返金いたします（運営からもご連絡します）。お手数ですが、別の日時でご予約ください。', en: 'This booking could not be confirmed (for example, the slot was taken while you were paying). Your payment will be refunded in full, and we will contact you. Please choose another time.' },
  'booking.confirm.detailsTitle': { ja: '予約内容', en: 'Booking Details' },
  'booking.confirm.sheetTitle': { ja: '📋 事前カウンセリングシート', en: '📋 Pre-Shoot Questionnaire' },
  'booking.confirm.sheetBody': { ja: '当日をスムーズに、そして理想の1枚に近づけるために、撮影のご希望をお聞かせください（全問任意・わかる範囲でOK）。', en: 'Tell us what you have in mind so the shoot goes smoothly (every question is optional — answer what you can).' },
  'booking.confirm.sheetButton': { ja: 'カウンセリングシートに回答する', en: 'Fill Out the Questionnaire' },
  'booking.confirm.home': { ja: 'トップに戻る', en: 'Back to Top' },
  'booking.paused': { ja: '現在、こちらのカメラマンは新規のご予約受付を休止しています。お手数ですが他のカメラマンをお探しください。', en: 'This photographer is not accepting new bookings right now — please choose another photographer.' },
  'booking.loadError': { ja: '情報の取得に失敗しました。時間をおいて再度お試しください。', en: 'Failed to load booking information. Please try again shortly.' },

  // -- booking.js: templated / dynamic strings (tf()) --
  'booking.plan.intro': { ja: '{name}さんのプランから選択してください。所要時間分の枠を次のステップで押さえます。', en: "Choose a plan from {name}. You'll pick the time slot in the next step." },
  'booking.slot.planLine': { ja: '{plan}（{duration}分）・{price}（税込）', en: '{plan} ({duration} min) · {price} (tax incl.)' },
  'booking.slot.tapHint': { ja: '空いている時間をタップして、ご連絡先の入力へ進みます。', en: 'Tap an open time to continue to your contact details.' },
  'booking.slot.weatherLoading': { ja: '天気予報を取得中…', en: 'Loading forecast…' },
  'booking.slot.weatherFor': { ja: '天気予報は「{area}」の予報です。', en: 'The forecast shown is for {area}.' },
  'booking.slot.weatherFailed': { ja: '天気予報を取得できませんでした。', en: "Couldn't load the weather forecast." },
  'booking.slot.windowNote': { ja: 'ご予約は3日後から30日先まで承っています。', en: 'Bookings are open from 3 to 30 days from today.' },
  'booking.contact.summary': { ja: '{name}さん ・ {plan}（{duration}分）<br>{date}（{day}） {start}〜{end}<br>撮影エリア：{area}', en: '{name} ・ {plan} ({duration} min)<br>{date} ({day}) {start}–{end}<br>Shoot area: {area}' },
  'booking.contact.passwordTooShort': { ja: 'パスワードは6文字以上でご記入ください', en: 'Password must be at least 6 characters' },
  'booking.contact.wrongPassword': { ja: 'このメールアドレスは登録済みです。登録時のパスワードをご入力ください。', en: "This email is already registered. Please enter the password you signed up with." },
  'booking.contact.forgotTitle': { ja: 'パスワードをお忘れの方', en: 'Forgot your password?' },
  'booking.contact.forgotLink': { ja: 'パスワードを再設定する', en: 'Reset your password' },
  'booking.contact.forgotSuffix': { ja: '（入力内容は保持されます）', en: ' (your entries will be kept)' },
  'booking.contact.confirmEmailTitle': { ja: 'メールアドレスの確認をお願いします', en: 'Please confirm your email' },
  'booking.contact.confirmEmailBody': { ja: '{email} に確認メールをお送りしました。メール内のリンクを開くと、入力内容をそのままにお支払いへ進めます（このブラウザで開いてください）。', en: "We've sent a confirmation email to {email}. Open the link inside it (in this same browser) to continue straight to payment with everything you've entered kept." },
  'booking.contact.resendLink': { ja: '確認メールを再送する', en: 'Resend the confirmation email' },
  'booking.contact.resendDone': { ja: '再送しました', en: 'Resent' },
  'booking.contact.resendFailed': { ja: '再送できませんでした。しばらくしてからお試しください', en: 'Could not resend — please try again shortly' },
  'booking.contact.rateLimited': { ja: '短時間にお試しいただいた回数が多すぎます。数分おいてから再度お試しください。', en: 'Too many attempts in a short time. Please wait a few minutes and try again.' },
  'booking.contact.authFailed': { ja: 'ログイン・登録に失敗しました。時間をおいて再度お試しください。', en: 'Log in / sign-up failed. Please try again shortly.' },
  'booking.payment.summaryDuration': { ja: '{plan}（{duration}分）', en: '{plan} ({duration} min)' },
  'booking.payment.optionLine': { ja: '＋{label}', en: '+ {label}' },
  'booking.payment.monitorApplied': { ja: 'モニター価格が適用されます', en: 'Monitor price applied' },
  'booking.payment.locationLine': { ja: '{name}さん ・ {area} ・ {date}（{day}） {start}〜{end}', en: '{name} ・ {area} ・ {date} ({day}) {start}–{end}' },
  'booking.payment.loginRequired': { ja: 'ログインが必要です。', en: 'You need to be logged in.' },
  'booking.payment.checkoutFailed': { ja: '決済ページの作成に失敗しました。', en: 'Failed to create the payment page.' },
  'booking.payment.checkoutFailedRetry': { ja: '決済ページの作成に失敗しました。時間をおいて再度お試しください。', en: 'Failed to create the payment page. Please try again shortly.' },
  'booking.payment.canceledNotice': { ja: 'お支払いがキャンセルされました。内容をご確認の上、再度お試しください。', en: 'Payment was canceled. Please review the details and try again.' },
  'booking.confirm.lead': { ja: '{name}さんとの撮影が確定しました。当日は撮影場所で直接お待ち合わせください。', en: 'Your shoot with {name} is confirmed. Please meet directly at the shoot location on the day.' },
  'booking.confirm.optionLine': { ja: '＋オプション：{label}（+¥{price}）', en: '+ Add-on: {label} (+¥{price})' },
  'booking.confirm.orderNumber': { ja: '注文番号：{n}', en: 'Order No.: {n}' },
  'booking.confirm.photographer': { ja: 'カメラマン：{name}', en: 'Photographer: {name}' },
  'booking.confirm.area': { ja: '撮影エリア：{area}', en: 'Shoot area: {area}' },
  'booking.confirm.datetime': { ja: '日時：{date} {start}〜{end}', en: 'Date & time: {date} {start}–{end}' },
  'booking.confirm.plan': { ja: 'プラン：{plan}（¥{price}　税込）', en: 'Plan: {plan} (¥{price}, tax incl.)' },
  'booking.confirm.total': { ja: 'お支払い合計：¥{total}（税込）', en: 'Total paid: ¥{total} (tax incl.)' },
  'booking.confirm.gcal': { ja: '📅 Googleカレンダーに追加 ↗', en: '📅 Add to Google Calendar ↗' },
  'booking.confirm.paidVia': { ja: 'お支払い：Stripeで決済完了', en: 'Payment: completed via Stripe' },
  'booking.confirm.customerName': { ja: 'お名前：{name}', en: 'Name: {name}' },
  'booking.confirm.customerContact': { ja: '連絡先：{contact}', en: 'Contact: {contact}' },
  'booking.confirm.sheetOpenTitle': { ja: '{date} {start}〜 ・ {name}さん', en: '{date} {start}– ・ {name}' },

  // -- index.html (top page) --
  'top.badge': { ja: '東海発、マッチングアプリ写真専門', en: 'Tokai-based · Dating App Photography' },
  'top.season.ribbon': { ja: '2027年の出会いは、<mark>新しい写真</mark>から。', en: 'Meet someone new in 2027 — <mark>start with a new photo</mark>.' },
  'top.voice.label': { ja: '撮影に緊張する方へ — お客様の声', en: 'Nervous about being photographed? — A customer review' },
  'top.voice.quote': { ja: '「撮影時は周りに人がいた事もあり、とても緊張していましたが、終始話しかけて下さりながら撮影して頂いたお陰で途中からはリラックスして撮影する事が出来ました。」', en: '"There were people around during the shoot and I was very nervous, but the photographer kept talking with me the whole time, and partway through I was able to relax." (translated from Japanese)' },
  'top.voice.meta': { ja: '岐阜で撮影・匿名のお客様', en: 'Shot in Gifu · Anonymous customer' },
  'top.voice.link': { ja: 'レビューを見る →', en: 'Read the review →' },
  'top.h1.pre': { ja: '会えば伝わる魅力を、', en: 'The charm people see in person,' },
  'top.h1.highlight': { ja: '会う前に。', en: 'before you even meet.' },
  'page.title.top': { ja: 'PhotoMatch（フォトマッチ）| 東海発、名古屋・岐阜のマッチングアプリ写真専門の出張撮影', en: 'PhotoMatch | On-location dating-app profile photos in Nagoya' },
  'page.title.search': { ja: 'カメラマンを探す（名古屋・岐阜）| PhotoMatch', en: 'Find a Photographer | PhotoMatch' },
  'page.title.profile': { ja: 'カメラマンプロフィール | PhotoMatch', en: 'Photographer Profile | PhotoMatch' },
  'page.title.booking': { ja: '撮影を予約する | PhotoMatch', en: 'Book a Shoot | PhotoMatch' },
  'page.title.login': { ja: 'ログイン | PhotoMatch', en: 'Log in | PhotoMatch' },
  'top.hero.baLabel': { ja: 'ビフォーアフター（お客様の声より）', en: 'Before & after (from customer reviews)' },
  'top.hero.baNote': { ja: '※お客様の声より。個人の感想です。結果には個人差があります。', en: '* From customer reviews. Individual experiences; results vary.' },
  'common.required': { ja: '必須', en: 'Required' },
  'top.hero.perPhoto': { ja: '¥{price}〜', en: 'From ¥{price}' },
  'top.strip.handsfree': { ja: '手ぶらでOK', en: 'Nothing to bring' },
  'top.hero.feat.handsfreeSub': { ja: '特別な持ち物は不要', en: 'Just come as you are' },
  'top.ctaNote.hero': { ja: '昼休みや仕事帰りの45分で撮影完了・3営業日以内に納品', en: 'Done in 45 min · photos within 3 business days' },
  'top.ctaNote.solution': { ja: '当日は手ぶらでOK・集合場所で待ち合わせ', en: 'Nothing to bring · meet at the spot' },
  'top.ctaNote.final': { ja: '空き枠の確認は登録不要', en: 'No sign-up to check availability' },
  'top.cancelFree': { ja: '撮影3日前までキャンセル無料', en: 'Free cancellation up to 3 days before' },
  'top.pricing.featured': { ja: '初めての方におすすめ', en: 'Best for first-timers' },
  'top.pricing.kindPhone': { ja: 'スマホで撮影', en: 'Shot on a smartphone' },
  'top.pricing.kindCamera': { ja: '一眼で撮影', en: 'Shot on a pro camera' },
  'top.pricing.kindPlus': { ja: '一眼＋スマホ用', en: 'Pro camera + phone set' },
  'top.pricing.min': { ja: '{n}分', en: '{n} min' },
  'top.pricing.photosCamera': { ja: '一眼{n}枚', en: '{n} camera photos' },
  'top.pricing.photosPhone': { ja: 'スマホ{n}枚', en: '{n} phone photos' },
  'top.pricing.deliveredPlus': { ja: '納品<br>＋スマホ用{n}枚', en: 'delivered<br>+ {n} phone shots' },
  'top.pricing.byPhone': { ja: 'スマホ', en: 'Phone' },
  'top.pricing.byCamera': { ja: '一眼', en: 'Pro camera' },
  'top.pricing.specShoot': { ja: '撮影', en: 'shoot' },
  'top.pricing.specDelivered': { ja: '納品', en: 'delivered' },
  'top.pricing.common.title': { ja: '全プラン共通', en: 'Included in every plan' },
  'top.pricing.common.vetted': { ja: '審査済みのカメラマン', en: 'Vetted photographers' },
  'top.pricing.common.guarantee': { ja: 'マッチ数保証つき', en: 'Match guarantee' },
  'top.pricing.common.delivery': { ja: '3営業日以内に納品', en: 'Photos within 3 business days' },
  'top.pricing.common.spots': { ja: '季節のスポットで撮影', en: 'Seasonal photo spots' },
  'top.pricing.recommend': { ja: 'こんな方におすすめ', en: 'Great if' },
  'top.sticky.off': { ja: '1,000円OFF中', en: '¥1,000 off now' },
  'top.sticky.sub': { ja: '税込', en: 'tax incl.' },
  'top.hero.chip4.v': { ja: 'マッチ数保証', en: 'Match guarantee' },
  'top.hero.chip4.l': { ja: '30日で増えなければ0円で撮り直し', en: 'Free reshoot if matches don’t rise in 30 days' },
  'top.hero.cta': { ja: '空き枠を見てみる', en: 'See open times' },
  'top.cta.see': { ja: '空き枠を見てみる', en: 'See open times' },
  'top.hero.ctaNote': { ja: '登録不要', en: 'no sign-up' },
  'top.hero.priceLink': { ja: '料金を見る', en: 'See pricing' },
  'top.hero.galleryLink': { ja: '撮影例を見る', en: 'See sample shots' },
  'top.hero.price.phone': { ja: 'スマホ撮影', en: 'Phone shoot' },
  'top.hero.price.camera': { ja: '一眼撮影', en: 'Pro camera shoot' },
  'top.hero.price.note': { ja: '税込・45分撮影・基本プランは20枚納品', en: 'Tax incl. · 45 min · 20 photos on our main plans' },
  'top.results.title': { ja: '撮影実績・お客様の声', en: 'Track Record & Reviews' },
  'top.pricing.lead': { ja: 'どのプランも45分撮影・税込。撮るカメラと納品枚数で選べます。', en: 'Every plan is a 45-minute shoot, tax included. Choose by camera and number of photos.' },
  'top.hero.lead': { ja: 'プロが街なかで45分撮影、<br>あなたの街から素敵な出会いを。', en: 'A pro photographer shoots you around town in 45 minutes — a wonderful match, starting in your town.' },
  'top.hours.from': { ja: '朝6時', en: '6 am' },
  'top.hours.to': { ja: '夜22時', en: '10 pm' },
  'top.hours.ok': { ja: 'まで撮影OK', en: 'shoots available' },
  'top.hours.title': { ja: '朝6時から夜22時まで。<br>仕事の前後に撮れます', en: 'From 6 am to 10 pm.<br>Shoot before or after work' },
  'top.hours.sub': { ja: '平日の出勤前や仕事帰りにも予約できるので、休みの日をつぶさずに撮影できます。', en: 'Book before work or after work on weekdays, so you do not have to give up your day off.' },
  'top.hours.morning.t': { ja: '出勤前の朝に', en: 'Before work' },
  'top.hours.morning.d': { ja: '出勤前の時間を使って撮影。45分なので、撮影のあとそのまま出勤できます。', en: 'Shoot before your workday starts. It only takes 45 minutes, so you can head straight to work.' },
  'top.hours.day.t': { ja: '休日の昼に', en: 'On your day off' },
  'top.hours.day.d': { ja: '季節のロケーションで、自然光を使った明るい写真に。お出かけのついでにも。', en: 'Bright, natural-light photos at a seasonal location. Easy to fit into a day out.' },
  'top.hours.night.t': { ja: '仕事帰りの夜に', en: 'After work' },
  'top.hours.night.d': { ja: '名古屋は栄、岐阜は岐阜駅周辺で。街の明かりを背景に、大人っぽい1枚が撮れます。', en: 'In Sakae (Nagoya) or around Gifu Station (Gifu), with city lights behind you for a grown-up look.' },
  'top.hours.note': { ja: '※開始時刻は6:00〜21:30（30分ごと）。空いている時間はカメラマンによって異なります。', en: '* Start times from 6:00 am to 9:30 pm, every 30 minutes. Open times vary by photographer.' },
  'top.hours.cta': { ja: '都合のいい時間の空き枠を見る', en: 'Find a time that works for you' },
  'top.pains.pre': { ja: 'マッチしない原因、', en: "Not getting matches? " },
  'top.pains.highlight': { ja: '写真かもしれません。', en: 'It might be your photo.' },
  'top.pains.lead': { ja: 'だからこそ、チャンスです。写真は、いちばん変えやすいポイントだから。', en: "Which is good news: your photo is the easiest thing to change." },
  'top.pains.footer': { ja: 'ひとつでも当てはまったら、写真を変えるチャンスです。', en: "If even one of these sounds familiar, it's your chance for a new photo." },
  'top.apps.title': { ja: '主要マッチングアプリに対応', en: 'Works With All the Major Apps' },
  'top.apps.desc': { ja: 'どのアプリのメイン写真・サブ写真にも使える一枚を撮影します。', en: "We shoot photos that work as your main or secondary picture on any app." },
  'top.apps.footnote': { ja: '上記以外のアプリでもご相談いただけます。', en: "Using a different app? Just ask — we can likely help." },
  'top.solution.title': { ja: 'PhotoMatchが選ばれる理由', en: 'Why PhotoMatch' },
  'top.solution.desc': { ja: '審査済みカメラマンが、名古屋中心部・岐阜の街で撮影します', en: 'Vetted photographers, shooting on location in central Nagoya and Gifu' },
  'top.reason1.title': { ja: '審査済みカメラマンのみ', en: 'Vetted Photographers Only' },
  'top.reason1.desc': { ja: 'マッチングアプリ向け撮影の経験とコミュニケーション研修を通過したカメラマンだけを掲載しています。', en: 'Every photographer listed has dating-app shoot experience and has passed our communication training.' },
  'top.reason2.title': { ja: 'マッチング数保証', en: 'Match-Count Guarantee' },
  'top.reason2.desc': { ja: 'サイト経由の予約なら、撮影から30日使ってマッチが増えなければ、もう一度無料で撮影します。', en: "Book through the site and if your match count hasn't improved after a month, we'll reshoot for free." },
  'top.reason3.title': { ja: '料金を事前に明示', en: 'Upfront Pricing' },
  'top.reason3.desc': { ja: 'プラン料金・納品枚数・所要時間を予約前に確認でき、当日の認識違いを防ぎます。', en: 'See the plan price, photo count, and duration before you book — no surprises on the day.' },
  'top.solution.ctaNote': { ja: '空き枠の確認は会員登録なしでできます', en: 'No account needed to check availability' },
  // STATS/TESTIMONIALS/TARGET_PAINS/HOW_IT_WORKS/SAFETY_POINTS/FAQS/PRICING_PLANS
  // text lives alongside its Japanese source as additive *En fields on the
  // arrays in js/data.js (see L() below) rather than here, so a translation
  // never drifts out of sync with the content it belongs to.
  'top.locations.more': { ja: 'ほかの季節のスポット（{seasons}）', en: 'Spots for other seasons ({seasons})' },
  'top.faq.more': { ja: 'ほかの質問を見る（{n}件）', en: 'See {n} more questions' },
  'top.faq.less': { ja: 'ほかの質問を閉じる', en: 'Show fewer questions' },
  'top.gallery.title': { ja: 'スタイル別の撮影例', en: 'Shots by Style' },
  'top.gallery.lead': { ja: '自然体からフォーマルまで。使うアプリや、なりたい印象に合わせて撮影します。', en: 'From relaxed to formal — we shoot for the app you use and the impression you want to give.' },
  'top.gallery.alt1': { ja: '撮影例：公園の木道で撮った、自然体の全身写真', en: 'Sample: relaxed full-body shot on a park boardwalk' },
  'top.gallery.alt2': { ja: '撮影例：一眼で撮ったフォーマルな写真', en: 'Sample: formal portrait, shot on a pro camera' },
  'top.gallery.alt3': { ja: '撮影例：私服で撮った、水辺の半身写真', en: 'Sample: half-body shot in everyday clothes, by the water' },
  'top.gallery.alt4': { ja: '撮影例：夜の街で撮った、横顔のスナップ', en: 'Sample: side-profile snapshot in the city at night' },
  'top.gallery.shot1': { ja: '自然体スナップ', en: 'Natural snap' },
  'top.gallery.shot2': { ja: 'フォーマル', en: 'Formal' },
  'top.gallery.shot3': { ja: '半身×私服', en: 'Half-body, casual' },
  'top.gallery.shot4': { ja: '夜の街スナップ', en: 'City at night' },
  'top.results.sourceNote': { ja: '※撮影実績は、代表カメラマンTAKUMIとカメラマンなつめのこれまでの撮影活動（PhotoMatch開始前を含む）の合計です。', en: "※ The shoot count combines the shooting careers of lead photographer TAKUMI and photographer Natsume, including work before PhotoMatch launched." },
  'top.pricing.title': { ja: 'シンプルな料金プラン', en: 'Simple, Transparent Pricing' },
  'top.pricing.chart.title': { ja: '専門サービスの45分プランと比べると', en: 'Compared with other 45-minute plans' },
  'top.pricing.chart.studio': { ja: '写真スタジオ（相場）', en: 'Photo studio (typical)' },
  'top.pricing.chart.studioSpec': { ja: '時間・枚数は店によります', en: 'time and photos vary' },
  'top.pricing.chart.oursSpec': { ja: '45分・一眼{n}枚', en: '45 min · {n} camera photos' },
  'top.pricing.chart.hoursTitle': { ja: '撮影できる時間帯', en: 'Shooting hours' },
  'top.pricing.chart.hours': { ja: '{from}〜{to}時', en: '{from}:00–{to}:00' },
  'top.pricing.chart.hoursHint': { ja: 'つまみを動かして、撮りたい時間を選べます', en: 'Move the slider to the time you want' },
  'top.pricing.chart.hoursPick': { ja: '撮りたい時間', en: 'Time you want to shoot' },
  'top.pricing.chart.hoursAt': { ja: '{h}時', en: '{h}:00' },
  'top.pricing.chart.hoursIn': { ja: '時間内', en: 'Open' },
  'top.pricing.chart.hoursOut': { ja: '時間外', en: 'Closed' },
  'top.pricing.chart.hoursAsk': { ja: '要相談', en: 'On request' },
  'top.pricing.chart.note': { ja: '※専門サービスは、マッチングアプリ写真専門の3社の、45分の定番プラン（税込）です。スマホ撮影だけのサービスは除いています。「+」はフォトマッチとの差額です。{date}に各社の公式サイトで確認しました。', en: '* A to C are the main 45-minute plans (tax included) of three services that specialize in dating-app photos, checked on their official sites on {date}. Phone-only services are not included. “+” is the difference from PhotoMatch.' },
  'top.pricing.chart.more': { ja: '社名と5社の詳しい比較を見る', en: 'See names and all five services' },
  'top.pricing.studioPrice': { ja: '¥20,000〜30,000', en: '¥20,000–30,000' },
  'top.locBand.title': { ja: '名古屋・岐阜の、<wbr>季節いちばんのスポットで撮影。', en: 'Shoot at the best spots in Nagoya and Gifu for each season.' },
  'top.locBand.link': { ja: 'スポットを見る', en: 'See the spots' },
  'top.locations.title': { ja: '季節のおすすめロケーション', en: 'Seasonal Photo Spots' },
  'top.locations.lead': { ja: '季節ごとに、いちばん映える撮影スポットをご紹介します。', en: 'The spots that look their best each season.' },
  'top.columns.title': { ja: '撮影のお悩み・コツ', en: 'Photo Tips & Common Worries' },
  'top.columns.sub': { ja: 'マッチングアプリの写真選びや撮影の不安に、撮影の現場からお答えします。', en: 'Answers to common worries about dating-app photos and photo shoots, straight from our shoots.' },
  'top.columns.more': { ja: 'コラムをすべて見る', en: 'See all columns' },
  'top.locations.areaLinks': { ja: 'エリアごとの詳しい案内', en: 'Area guides' },
  'top.locations.nagoyaPage': { ja: '名古屋エリアの撮影について詳しく見る →', en: 'More about shooting in Nagoya →' },
  'top.locations.gifuPage': { ja: '岐阜エリアの撮影について詳しく見る →', en: 'More about shooting in Gifu →' },
  'top.locations.note': { ja: '※撮影場所は、撮影日の季節のロケーション（各エリア・季節ごとに1か所）です。ただし、17時以降の撮影は、暗くなるため名古屋は栄エリア、岐阜は岐阜駅周辺のみとなります。', en: '※ Your shoot takes place at the location for that season (one per season in each area). Because it gets dark, shoots that start at 5:00 pm or later are held only in the Sakae area (Nagoya) or around Gifu Station (Gifu).' },
  'top.locations.now': { ja: '今の季節', en: 'In season now' },
  'seasonNote.spots': { ja: '※{month}月1日以降の撮影は、{season}のスポット（{names}）に変わります。', en: 'Note: shoots from {month}/1 move to the {season} spots ({names}).' },
  'seasonNote.meeting': { ja: '※{month}月1日以降の撮影は、{season}の集合場所（{names}）に変わります。', en: 'Note: shoots from {month}/1 use the {season} meeting point ({names}).' },
  'top.locations.time.label': { ja: '撮影の開始時刻で、撮影場所が変わります', en: 'Where you shoot depends on your start time' },
  'top.locations.time.dayTitle': { ja: '{from}〜{to} 開始', en: 'Start {from}–{to}' },
  'top.locations.time.dayText': { ja: '季節のおすすめロケーションで撮影', en: 'Shot at the seasonal spot below' },
  'top.locations.time.dayNow': { ja: '今の季節は「{spot}」', en: 'This season: {spot}' },
  'top.locations.time.nightTitle': { ja: '{from}〜 開始', en: 'Start {from} or later' },
  'top.locations.time.nightText': { ja: '暗くなるため、{place}のみで撮影', en: 'It gets dark, so shoots are held {place} only' },
  'top.locations.time.nightMeet': { ja: '集合：{meet}', en: 'Meet {meet}' },
  'top.locations.map': { ja: 'Googleマップで見る', en: 'View on Google Maps' },
  'top.locations.mapAria': { ja: '{name}をGoogleマップで見る（新しいタブ）', en: 'View {name} on Google Maps (opens in a new tab)' },
  'top.cta.solution': { ja: '保証つきで、空き枠を見てみる', en: 'See open times — with our guarantee' },
  'top.cta.locations': { ja: 'このスポットで撮れる空き枠を見る', en: 'See open times at these spots' },
  'top.locations.ctaNote': { ja: '撮影場所は、撮影日の季節に合わせてご案内します', en: "We'll guide you to the spot for your shoot date's season" },
  'top.pricing.ctaNote': { ja: 'プランは予約画面でも選べます・撮影3日前までキャンセル無料', en: "Choose a plan on the booking screen too · Free cancellation up to 3 days before" },
  'top.pay.title': { ja: 'お支払い方法', en: 'Payment methods' },
  'top.pay.final': { ja: 'カード・PayPayでお支払いいただけます', en: 'Pay by card or PayPay' },
  'top.pay.card': { ja: 'クレジットカード', en: 'Credit card' },
  'top.pay.qr': { ja: 'スマホ決済', en: 'Mobile payment' },
  'top.pay.note': { ja: 'ご予約時に、サイト上で全額をお支払いいただきます（現地でのお支払いはありません）。キャンセル時の返金も、お支払いに使った方法へ自動で戻ります。', en: 'Full payment is made on the site when you book (no payment on the day). Refunds for cancellations go back automatically to the method you paid with.' },
  'top.monitor.badge': { ja: '先着10名', en: 'First 10' },
  'top.monitor.banner': { ja: 'モニター価格プラン募集中：スタンダード ¥9,800 → ¥4,400、スマホ ¥7,800 → ¥3,400（税込）', en: 'Now recruiting monitors: Standard ¥9,800 → ¥4,400, Smartphone ¥7,800 → ¥3,400 (tax incl.)' },
  'top.monitor.link': { ja: '詳細を見る →', en: 'See details →' },
  'top.safety.title': { ja: '安心・安全への取り組み', en: 'Built for Peace of Mind' },
  'top.howItWorks.title': { ja: '初めてでも、迷いません', en: 'Simple, Even the First Time' },
  'top.howItWorks.desc': { ja: '予約から納品まで3ステップ。当日は手ぶらでお越しいただけます。', en: 'Three steps from booking to delivery — just show up on the day.' },
  'top.howItWorks.link': { ja: '集合場所・持ち物・服装のくわしい案内を見る', en: 'See details on meeting points, what to bring, and what to wear' },
  'top.faq.title': { ja: 'よくある質問', en: 'Frequently Asked Questions' },
  'top.finalCta.title': { ja: '次のマッチングは、この一枚から。', en: 'Your next match starts with this photo.' },
  'top.finalCta.desc': { ja: 'プロのカメラマンが、あなたの魅力が伝わる一枚を撮影します。', en: 'A professional photographer will take the shot that shows the real you.' },
};

export function t(key) {
  const entry = DICT[key];
  if (!entry) return key;
  const lang = getLang();
  if (entry[lang]) return entry[lang];
  // An intentionally empty Japanese string (e.g. a note shown only in English)
  // stays empty instead of falling back to the raw key.
  return typeof entry.ja === 'string' ? entry.ja : key;
}

// Lets a page (or a big feature module) keep its own strings in a separate
// file, js/i18n/<name>.js, instead of growing DICT below. Call it at import
// time, before the page's first t()/applyI18n(). Existing keys are not
// overwritten.
export function registerDict(entries) {
  Object.keys(entries).forEach((key) => {
    if (!(key in DICT)) DICT[key] = entries[key];
  });
}

// t() with {placeholder} substitution, for the sentences booking.js builds
// around a plan name, date, price, etc. — keeps the interpolation logic in
// one place instead of every call site building its own template branch.
export function tf(key, vars) {
  return t(key).replace(/\{(\w+)\}/g, (m, name) => (name in vars ? vars[name] : m));
}

// Applies every data-i18n[-placeholder] element under `root` to the current
// language. Safe to call repeatedly (e.g. after an innerHTML rebuild).
export function applyI18n(root = document) {
  const lang = getLang();
  document.documentElement.lang = lang;
  // A key missing from DICT leaves the element's baked-in Japanese text
  // alone instead of replacing it with the raw key (e.g. when a cached old
  // copy of this file meets newer HTML).
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (DICT[key]) el.textContent = t(key);
  });
  // For the handful of spots that need inline markup (e.g. a <br> in a note
  // box). The dictionary strings involved are all authored by us, never user
  // input, so setting innerHTML here is safe.
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (DICT[key]) el.innerHTML = t(key);
  });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (DICT[key]) el.placeholder = t(key);
  });
  // Image alt text and aria-labels; and the <title>, which is the only place
  // a page title is translated (the meta description stays Japanese for SEO).
  [['data-i18n-alt', 'alt'], ['data-i18n-aria-label', 'aria-label']].forEach(([dataAttr, attr]) => {
    root.querySelectorAll(`[${dataAttr}]`).forEach((el) => {
      const key = el.getAttribute(dataAttr);
      if (DICT[key]) el.setAttribute(attr, t(key));
    });
  });
  const titleEl = document.querySelector('title[data-i18n-title]');
  if (titleEl) {
    const key = titleEl.getAttribute('data-i18n-title');
    if (DICT[key]) document.title = t(key);
  }
}

// ---- small lookup tables for the fixed, small sets of DB-sourced strings
// that appear on in-scope pages (area names, availability labels, the
// handful of plan name/description pairs seeded in supabase/schema.sql).
// These intentionally do NOT restructure js/data.js's AREAS/EXTRA_OPTIONS
// (server-side Cloudflare Functions import those directly and match on the
// original Japanese .label), and they fall back to the original Japanese
// text for anything not in the map — a photographer's own free-text bio,
// custom plan names, etc. are never silently mistranslated or blanked.
const AREA_EN = {
  '名古屋エリア': 'Nagoya Area',
  '岐阜エリア': 'Gifu Area',
  '名古屋中心部・栄・名駅': 'Central Nagoya (Sakae / Nagoya Station)',
  '名古屋中心部・岐阜': 'Central Nagoya / Gifu',
};

const AVAILABILITY_EN = {
  '今週末 空きあり': 'Open this weekend',
  '来週 空きあり': 'Open next week',
  '今月 空きあり': 'Open this month',
  '今週末に空きあり': 'Open this weekend',
  '平日夕方に空きあり': 'Open weekday evenings',
};

const PLAN_NAME_EN = {
  'スマホプラン': 'Smartphone Plan',
  'スタンダード': 'Standard',
  'スタンダードプラス': 'Standard Plus',
  '結婚相談所': 'Matchmaking Agency',
};

// Discount badge text (plans.discount_label / PRICING_PLANS.discountLabel).
const DISCOUNT_LABEL_EN = {
  '1,000円OFF': '¥1,000 OFF',
};

const PLAN_DESC_EN = {
  '45分・20枚納品・スマホ撮影': '45 min · 20 photos delivered · shot on smartphone',
  '45分・スマホ20枚納品': '45 min · 20 smartphone photos delivered',
  '45分・20枚納品': '45 min · 20 photos delivered',
  '45分・20枚納品＋スマホ用5枚': '45 min · 20 photos delivered + 5 smartphone crops',
  '45分・10枚納品': '45 min · 10 photos delivered',
  // 「一眼」を明記した説明（2026年11月〜）。上の旧い説明は、それ以前の予約・DBの行のために残す。
  '45分・一眼20枚納品': '45 min · 20 photos delivered · shot on a pro camera',
  '45分・一眼20枚納品＋スマホ用5枚': '45 min · 20 photos delivered · shot on a pro camera + 5 smartphone crops',
  '45分・一眼10枚納品': '45 min · 10 photos delivered · shot on a pro camera',
};

// Translates a fixed-vocabulary string via the given map when English is
// selected, otherwise (or when there's no entry) returns the original text.
function localize(map, ja) {
  if (!ja) return ja;
  return getLang() === 'en' ? (map[ja] || ja) : ja;
}

// Builds the parenthesized "(N reviews)" / "（N件）" bit used on search cards
// and the profile page — handled as one function rather than dictionary
// strings because the punctuation (full-width vs ASCII parens) and plural
// form both depend on the count and the language together.
export function reviewsCountLabel(n, long = false) {
  const count = n ?? 0;
  // English wants a space before the opening paren; Japanese full-width
  // parens already carry that visual spacing themselves.
  if (getLang() === 'en') return ` (${count} review${count === 1 ? '' : 's'})`;
  return long ? `（${count}件のレビュー）` : `（${count}件）`;
}

// "（税込）" / " (tax incl.)" — used wherever a price is immediately
// followed by the tax-included note; centralized so every call site gets
// the correct paren width and spacing for the language automatically.
export function taxIncludedSuffix() {
  return getLang() === 'en' ? ` (${t('profile.taxIncluded')})` : `（${t('profile.taxIncluded')}）`;
}

const WEEKDAY_EN = { '日': 'Sun', '月': 'Mon', '火': 'Tue', '水': 'Wed', '木': 'Thu', '金': 'Fri', '土': 'Sat' };
export const weekdayText = (ja) => localize(WEEKDAY_EN, ja);

export const areaText = (ja) => localize(AREA_EN, ja);
export const availabilityText = (ja) => localize(AVAILABILITY_EN, ja);
export const planNameText = (ja) => localize(PLAN_NAME_EN, ja);
export const planDescText = (ja) => localize(PLAN_DESC_EN, ja);
export const discountLabelText = (ja) => localize(DISCOUNT_LABEL_EN, ja);

// A photographer's bio/price_comment are free text the photographer wrote
// themselves — never machine-translated on their behalf. If they (or ops)
// have supplied an explicit English version (bio_en / price_comment_en),
// show that when English is selected; otherwise fall back to the Japanese.
export function localizedField(row, jaKey, enKey) {
  if (getLang() === 'en' && row && row[enKey]) return row[enKey];
  return row ? row[jaKey] : '';
}

// Generic version of localizedField for the js/data.js arrays that carry
// additive `<field>En` translations (STATS, TESTIMONIALS, HOW_IT_WORKS,
// SAFETY_POINTS, FAQS, PRICING_PLANS, AREAS, EXTRA_OPTIONS, …). Falls back to
// the Japanese field whenever no English override is present, so an
// untranslated or newly-added entry degrades to Japanese rather than blank.
export function L(obj, field) {
  if (!obj) return '';
  const enField = field + 'En';
  return (getLang() === 'en' && obj[enField]) ? obj[enField] : obj[field];
}
