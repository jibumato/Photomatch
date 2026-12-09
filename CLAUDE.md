# PhotoMatch — Claude Code 向けメモ

名古屋・岐阜でマッチングアプリ用のプロフィール写真を撮るカメラマンを予約できるサイト（https://photo-match.jp）。

## 会話

- ユーザーへの返答は**日本語**で。専門用語は避け、何をしたか・ユーザーが何をすればよいかを短く伝える。
- ユーザーが「マージして」と言ったら、下の手順で PR を作ってマージする。言われるまでは PR を作らない。

## 構成

- 素の HTML / JavaScript（ビルドツールなし）。Cloudflare Pages ＋ Pages Functions（`functions/`）、Supabase（無料プラン）、Stripe（本番）、Resend、GA4。
- 画面の文言やコンテンツの出典は `js/data.js`。英語表示は `js/i18n.js` と `js/i18n/*.js`。
- 生成物（`column-*.html`・`column.html` の一覧・`nagoya.html`・`gifu.html`・`sitemap.xml`・`index.html` と `meeting-points.html` の書き出し部分・各 HTML の `?v=` スタンプ）は手で編集しない。`node scripts/build-articles.mjs` で作り直す。詳しくは README の「SEO」の章。
- コラムの追加・挿し絵は `.claude/skills/add-column/SKILL.md` の手順で。点検は `node scripts/check-columns.mjs`。
- 画像は表示用に WebP を使う（`bash scripts/make-webp.sh` で JPEG から作る）。シェア用（`og-image.jpg`・`*-og.jpg`）だけ JPEG。
- フォント（Google Fonts）は各ページの `<head>` で、表示を止めない読み込み方（`media="print" onload=…`）にしている。CSS の `@import` には戻さない。

## 確認のしかた

- ローカルサーバー（`python3 -m http.server` など）は立てない。Playwright で `http://site.test/` へのリクエストをリポジトリのファイルで返して確認する。外部の `esm.sh` は空のスタブで返す。
- スクリーンショットや確認用のスクリプトは scratchpad に置き、リポジトリに入れない。

## 「マージして」の手順（gh は REST の `gh api` だけ使える）

1. `git fetch -q origin main` → `git merge-base --is-ancestor origin/main HEAD`。main が進んでいたら `git merge --no-edit origin/main`（必要なら `node scripts/build-articles.mjs` で作り直す）して push。
2. PR の本文を scratchpad に書き、`gh api repos/jibumato/Photomatch/pulls -f title=… -f head=<開発ブランチ> -f base=main -F body=@<本文> --jq '.number'`。
3. `gh api -X PUT repos/jibumato/Photomatch/pulls/<番号>/merge -f merge_method=squash -f commit_title="… (#<番号>)"`
4. 同期：`git fetch -q origin main && git merge --no-edit -q origin/main && git diff --quiet origin/main HEAD && git push -q -u origin <開発ブランチ>`
- 強制 push・`reset --hard` はしない。

## 守ること

- 秘密情報（Supabase の service_role キー、DB のパスワード、Stripe の `sk_live_…`・`whsec_…` など）をチャットで尋ねたり、貼ってもらったりしない。ユーザーが Cloudflare / Supabase のダッシュボードに直接入れる。パスワードはどこにも記録しない（リポジトリにもファイルにも）。
- データベースには直接つながらない。必要な変更は、ユーザーが Supabase の SQL Editor で実行する SQL として渡す。
- スタイリスト用ページ（`stylist.html`）は noindex のまま、サイトからリンクしない。エリアの「一宮」は非表示のまま。
- お客様やスタッフの個人情報を外部サービスへのリクエストに含めない。
- 外部ライブラリのコードをリポジトリに取り込む（vendoring）ときは、先にユーザーに確認する。
