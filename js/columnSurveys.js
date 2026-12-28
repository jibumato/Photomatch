const zwei = {
  name: '結婚相談所ツヴァイ 婚活研究所', nameEn: 'ZWEI Marriage Research Institute（結婚相談所ツヴァイ 婚活研究所）',
  url: 'https://www.zwei.com/news/20261217-2/',
};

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
  zweiAll: {
    ...zwei,
    sample: '2026年4月 · 全国の結婚相談所ツヴァイ会員877人（女性323人・男性554人）',
    sampleEn: 'Apr 2026 · 877 ZWEI marriage agency members in Japan (323 women and 554 men)',
  },
  zweiWomen: {
    ...zwei,
    sample: '2026年4月 · 全国の結婚相談所ツヴァイの女性会員323人',
    sampleEn: 'Apr 2026 · 323 women from ZWEI marriage agencies across Japan',
  },
  zweiMen: {
    ...zwei,
    sample: '2026年4月 · 全国の結婚相談所ツヴァイの男性会員554人',
    sampleEn: 'Apr 2026 · 554 men from ZWEI marriage agencies across Japan',
  },
  omiai: {
    name: 'Omiai調べ（エニトグループ）', nameEn: 'Omiai (Enito Group)',
    sample: '2025年3月 · 過去3年以内にマッチングアプリを利用した20〜39歳の男女664人',
    sampleEn: 'Mar 2025 · 664 people aged 20–39 who had used dating apps in the past three years',
    url: 'https://enito.co.jp/news/%E3%80%90omiai%E3%80%91%E7%B4%849%E5%89%B2%E3%81%8C%E3%83%97%E3%83%AD%E3%83%95%E3%82%A3%E3%83%BC%E3%83%AB%E6%AE%B5%E9%9A%8E%E3%81%A7%E3%80%8C%E3%81%8A%E7%9B%B8%E6%89%8B%E3%81%AE%E4%BA%BA/',
  },
  tinder: {
    name: 'Tinder委託調査（Opinium）', nameEn: 'Opinium for Tinder',
    sample: '2024年6〜7月 · 日本を含む7カ国のアプリ利用者で、18〜25歳の独身者7,000人',
    sampleEn: 'Jun–Jul 2024 · 7,000 single dating app users aged 18–25 in seven countries including Japan',
    url: 'https://jp.tinderpressroom.com/photo_selector',
  },
  partnerAgent: {
    name: 'パートナーエージェント調べ', nameEn: 'Partner Agent',
    sample: '2017年11月 · 婚活経験のある20〜50歳の独身男女200人',
    sampleEn: 'Nov 2017 · 200 single people aged 20–50 who had looked for a marriage partner',
    url: 'https://www.p-a.jp/research/report_99/',
  },
  dateOutfit: {
    name: 'IBJ結婚みらい研究所', nameEn: 'IBJ Marriage Research Institute',
    sample: '2026年8月 · ブライダルネットの女性会員109人',
    sampleEn: 'Aug 2026 · 109 women on Bridal Net',
    url: 'https://www.ibjapan.jp/mirai-lab/survey-report/1103/',
  },
  dateTalk: {
    name: 'セキララゼクシィ（マクロミル調査・データ出典2）', nameEn: 'Zexy (Macromill survey 2)',
    sample: '2026年4月 · 男女310人',
    sampleEn: 'Apr 2026 · 310 men and women',
    url: 'https://zexy.net/contents/lovenews/article.php?d=20241119',
  },
  dateSpot: {
    name: 'マイナビウーマン調べ', nameEn: 'Mynavi Woman',
    sample: '2023年1月 · 20〜39歳の男女300人（女性126人・男性174人）',
    sampleEn: 'Jan 2023 · 300 people aged 20–39 (126 women and 174 men)',
    url: 'https://woman.mynavi.jp/article/210730-8/',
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
};
