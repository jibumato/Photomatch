---
name: add-column
description: PhotoMatch のコラム記事（column-<id>.html）を追加・編集し、挿し絵を入れる手順。「コラムを書いて」「○○の記事を追加して」「挿し絵ができた（画像の添付）」「コラムのテーマを提案して」のときに使う。本文の書き方、英語版、記事どうしのリンク、挿し絵の変換とシェア用の切り抜き、挿し絵のプロンプト、公開前の確認までを含む。
---

# コラム追加の手順（PhotoMatch）

ユーザーへの返答は日本語で。生成される HTML（`column-*.html`・`column.html`・`nagoya.html` など）は手で編集しない。

## 1. 出典と置き場所

- 記事の唯一の出典は `js/data.js` の `COLUMN_ARTICLES`。新しい記事は `  {\n    id: 'price',` の直前に入れる。
- 英語版は `js/i18n/columns-en.js` の `COLUMN_EN`。`  'omiai-with': {` の直前に入れる。キーにハイフンがあれば `'photo-gap'` のように引用符つき、なければ `selfie` のように引用符なしで書かれている（既存の書き方に合わせる）。
- 記事の項目：
  - `id`（英小文字とハイフン。ページは `column-<id>.html`）
  - `priority`（一覧の並び順。小数で既存の間に入れられる。季節ものは上のほうへ）
  - `keyword`（狙う検索語）、`tag`（`名古屋ローカル`・`岐阜ローカル`・`ノウハウ`・`お悩み解決`・`アプリ別`・`料金` のどれか）、`readMin`
  - `title`（「主題｜具体的な中身」の形）、`lead`（悩みへの共感から始める2〜3文）
  - `image`（挿し絵。5章）、`related`（「あわせて読みたい」に出す3本の id）
  - `sections: [{ h, b, link? }]`。`link` は `{ href, text }` で、1見出しに1つまで。
- 英語版の項目：`title`・`lead`・`sections: [{ h, b, link? }]`（`link` は文字列）、`imageAlt`。日本語側の見出しに後からリンクを足したときは、英語側の `sections[i].link` の代わりに `links: { i: '英訳' }` を足す（`js/pages/column-article.js` が両方を見る）。

## 2. 本文の書き方

- 4〜6見出し、1見出し 3〜5文。ですます調。悩みへの共感 → 具体的な対策 → 写真の話につなげる → 最後の見出しで予約へ誘導。
- 最後の見出しは `link: { href: 'search.html', text: '空き枠を見てみる' }`（英語は `'See available slots'`）。
- 知恵袋などの投稿は写さない。悩みの傾向だけを参考に、オリジナルで書く。
- サービスについて書いてよい事実（ほかは確認してから書く）：
  - 撮影は45分、名古屋・岐阜エリア、審査済みカメラマン、季節ごとのロケーション（`SEASONAL_LOCATIONS`）、17時以降は名古屋は栄エリア・岐阜は岐阜駅周辺
  - 予約後のカウンセリングシートで「なりたい雰囲気」「気になる部分」を事前に伝えられる
  - 女性カメラマンの指名、同伴者ありでの撮影の相談ができる（`SAFETY_POINTS`）
  - 料金は `PRICING_PLANS` を見て書く（数字を推測で書かない）
- ほかのアプリの細かい仕様（写真の枚数の上限など）は断言しない。店名、営業時間、混雑など変わりやすい情報は書かない（場所は公園・寺・駅などエリア単位で）。
- 実在の人や事例、数字を作らない。

## 3. 記事どうしのリンク（SEO のために毎回やる）

- 新しい記事の `related` に、内容が近い3本を選ぶ。
- 既存の記事を2〜3本選び、その `related` に新しい記事を入れる（いちばん関係の薄いものと入れ替え）。
- 既存の記事で、話の流れが合い、まだ `link` のない見出しがあれば、新しい記事への本文リンクを足す（英語は `links` に追加）。
- 新しい記事の本文にも、関連する既存記事やエリアページ（`nagoya.html`・`gifu.html`）へのリンクを入れる。
- 地域の記事なら `AREA_PAGES` の `columnIds`（エリアページに出す4本）も見直す。トップページに出す4本は `TOP_COLUMN_IDS`。

## 4. 点検と生成

```bash
node scripts/check-columns.mjs     # リンク切れ・英訳もれ・画像の有無を点検（エラーなら直す）
node scripts/build-articles.mjs    # 記事ページ・一覧・エリアページ・サイトマップ・トップの書き出しを生成
```

`git status` で、新しい `column-<id>.html` と、関連する HTML の差分（ほかは `?v=` のスタンプだけ）になっているかを見る。

## 5. 挿し絵

ユーザーが画像生成AIで作り、チャットに添付してくる（たいてい 1254×1254 の正方形 PNG）。添付の順番と絵の内容から、どの記事のものかを判断する。

```bash
S=<添付画像のパス>; ID=<記事の id>
convert "$S" -resize 1000x1000 -strip -interlace Plane -quality 72 assets/column-$ID.jpg
# シェア用 1200×630。Y は顔・大事なアイコンが入る位置（0〜595）を選ぶ
convert "$S" -crop 1254x659+0+Y +repage -resize 1200x630! -strip -interlace Plane -quality 82 assets/column-$ID-og.jpg
```

- シェア用の画像は必ず Read で目で見て確認する。顔や大事なアイコンが切れていたら Y を変える。
- 4分割やカードの寄せ集めのように切り抜くと崩れる絵は、全体を縮小して左右に余白を足す：
  `convert "$S" -resize x630 -background "<背景色>" -gravity center -extent 1200x630 ...`（背景色は `-format '%[pixel:p{3,3}]' info:` などで絵から取る）
- 続けて `bash scripts/make-webp.sh` を実行し、表示用の `column-<id>.webp`（記事用）と `column-<id>-thumb.webp`（カード用 480px）を作る。シェア用の `-og.jpg` は JPEG のまま使う。
- 記事データに `image: { src: 'assets/column-<id>.webp', og: 'assets/column-<id>-og.jpg', w: 1000, h: 1000, alt: '<絵の内容を説明する日本語>' }` を `related` の前に、英語版に `imageAlt` を足す（`src` は WebP、`og` は JPEG）。
- 挿し絵は記事のタイトル下・コラム一覧・「あわせて読みたい」・トップ・エリアページのカードに自動で出る。

### 挿し絵のプロンプト（ユーザーに渡す）

参考画像として `https://photo-match.jp/assets/column-pro-natural.jpg` などの既存の挿し絵を添付してもらい、次の共通スタイルを先頭に付けて、記事ごとの場面を英語で書く。

```
Match the style of the attached reference images exactly. Soft Japanese anime-style illustration with clean fine line art, gentle cel shading and a light watercolor texture. Attractive but natural-looking Japanese adults in their late 20s with friendly, expressive faces. Bright natural daylight, airy and fresh, softly blurred background. Palette of white, light beige and fresh greens with teal (#2EC4CF) accents. Small decorative touches: orange "!" emphasis marks, a heart in a white speech bubble, sparkles, small teal round icons. Square 1:1 composition. No text, no letters, no numbers, no logos, no real app names.
```

場面は記事の主張がひと目でわかるもの（例：入れ替える前後の写真カードと矢印、スマホに並ぶメイン写真とサブ写真）。アプリの画面やロゴ、文字は描かせない。

## 6. 公開前の確認

ローカルサーバーは立てない。Playwright で `http://site.test/` へのリクエストをリポジトリのファイルで返す方式で、390px（必要なら 1280px）で開いて確認する：見出しの数、横スクロールが出ないこと、JS エラーがないこと。

- 外部の `esm.sh` の読み込みは、空のスタブ（`createClient` を返すモジュール）で返す。
- `.pm-card` は `js/motion.js` でスクロールに合わせて表示されるので、画面全体を撮るときは、先に最後までスクロールしてから撮る。
- スクリーンショットや確認用スクリプトは scratchpad に置く（リポジトリに置かない）。

## 7. コミットと報告

- コミットメッセージは「コラム追加：…」「コラム挿し絵：…」の形で、変更内容を箇条書きにする。push 先と PR の作り方は、そのセッションの git の指示に従う。PR は「マージして」と言われてから作る。
- 報告では、各記事の見出し構成、記事どうしのリンクをどう足したか、挿し絵のプロンプト（まだ挿し絵がない場合）を伝える。
- 公開後は、Search Console の「URL 検査」で新しい記事の URL（`https://photo-match.jp/column-<id>`、拡張子なし）のインデックス登録をリクエストするよう案内する。
