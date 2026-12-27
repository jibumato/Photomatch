// 同じ調査でも集計対象が異なる場合は別のキーにする。人数は調査対象または該当する男女別の回答者数。
export const SURVEY_SOURCES = {
  ibjWomen: {
    name: '眉毛の王様調べ（IBJ）', nameEn: 'Mayuge no Osama via IBJ',
    sample: '2026年9〜10月 · ブライダルネットの女性会員546人',
    sampleEn: 'Sep–Oct 2026 · 546 women on Bridal Net',
    url: 'https://www.ibjapan.jp/match-lab/press-profile_photo/',
  },
  ibjMen: {
    name: '眉毛の王様調べ（IBJ）', nameEn: 'Mayuge no Osama via IBJ',
    sample: '2026年9〜10月 · ブライダルネットの男性会員921人',
    sampleEn: 'Sep–Oct 2026 · 921 men on Bridal Net',
    url: 'https://www.ibjapan.jp/match-lab/press-profile_photo/',
  },
  photos: {
    name: 'ワクワクメール調べ', nameEn: 'Wakuwaku Mail',
    sample: '2026年1月 · ワクワクメールを利用する20〜40代の女性1,136人',
    sampleEn: 'Jan 2026 · 1,136 women aged 20–49 using Wakuwaku Mail',
    url: 'https://odoriba.love/survey/6063/',
  },
  photosMen: {
    name: 'ワクワクメール調べ', nameEn: 'Wakuwaku Mail',
    sample: '2026年1月 · ワクワクメールを利用する20〜40代の男性5,845人',
    sampleEn: 'Jan 2026 · 5,845 men aged 20–49 using Wakuwaku Mail',
    url: 'https://odoriba.love/survey/6063/',
  },
  firstDate: {
    name: 'ワクワクメール調べ', nameEn: 'Wakuwaku Mail',
    sample: '2026年11月 · ワクワクメールの女性会員180人',
    sampleEn: 'Nov 2026 · 180 women on Wakuwaku Mail',
    url: 'https://550909.com/column/enquete/15532/',
  },
  profile: {
    name: 'Appliv出会い（現・出会いコンパス）', nameEn: 'Appliv Dating (Deai Compass)',
    sample: '2023年9月 · アプリ利用経験のある20〜40代の男女608人',
    sampleEn: 'Sep 2023 · 608 people aged 20–49 who had used dating apps',
    url: 'https://app-liv.jp/love/archives/145257/',
  },
  portrait: {
    name: 'Appliv出会い（現・出会いコンパス）', nameEn: 'Appliv Dating (Deai Compass)',
    sample: '2022年2月 · アプリを利用する20〜60代の未婚男女400人を対象に調査',
    sampleEn: 'Feb 2022 · Survey of 400 unmarried dating app users aged 20–69',
    url: 'https://deai.app-liv.jp/archive/135447/',
  },
  plus: {
    name: 'プラスエイト調べ', nameEn: 'Plus Eight',
    sample: '2022年10月 · アプリ利用経験のある20〜30代の女性1,005人',
    sampleEn: 'Oct 2022 · 1,005 women aged 20–39 who had used dating apps',
    url: 'https://prtimes.jp/main/html/rd/p/000000021.000045769.html',
  },
  marriage: {
    name: 'ブライダルネット調べ（IBJ）', nameEn: 'Bridal Net (IBJ)',
    sample: '2023年1月 · ブライダルネットの男女会員1,028人',
    sampleEn: 'Jan 2023 · 1,028 Bridal Net members',
    url: 'https://prtimes.jp/main/html/rd/p/000000624.000007950.html',
  },
  tapple: {
    name: 'タップル調べ', nameEn: 'Tapple',
    sample: '2025年2月 · 全国のタップル利用者3,835人',
    sampleEn: 'Feb 2025 · 3,835 Tapple users in Japan',
    url: 'https://prtimes.jp/main/html/rd/p/000000168.000044116.html',
  },
  editWomen: {
    name: 'LoveMA調べ', nameEn: 'LoveMA',
    sample: '2026年11月 · 国内の20歳以上の女性294人（アプリ未経験者を含む）',
    sampleEn: 'Nov 2026 · 294 women aged 20+ in Japan, including non-users of dating apps',
    url: 'https://lovema.jp/matching-app/profile-photo-kakou',
  },
};
