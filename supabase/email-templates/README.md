# Supabase の認証メールの文面（控え）

Supabase の「Authentication → Emails → Templates」に貼っている文面の控え。
Pro プランから Free プランに下げるとテンプレートが初期設定（英語）に戻り、カスタム SMTP を
設定するまで編集できなくなるため、ここに控えておく（2026-12-07 時点の内容）。

戻すとき：先に「Authentication → Emails → SMTP Settings」で Resend などのカスタム SMTP を有効にし、
そのあとテンプレートに貼り直す。変数（`{{ .ConfirmationURL }}`・`{{ .Data.name }}` など）はそのまま使う。

| テンプレート | 件名 | 本文 |
|---|---|---|
| Confirm signup（新規登録の確認） | 【PhotoMatch】メールアドレスの確認をお願いします | `confirm-signup.html` |
| Reset Password（パスワード再設定） | 【PhotoMatch】パスワードの再設定 | `reset-password.html` |

- 本文のリンクの有効期限は「24時間」と書いてある。Supabase の「Email OTP Expiration」の設定（秒。86400＝24時間）とそろえておく。
- Reset Password は、2026-12-07 に初期設定の英語から日本語にした（このファイルが、貼っている内容）。
- ほかのテンプレート（Change Email Address・Magic Link など）は、変更していなければ初期設定のまま。変更したら、この表に足す。
- ピタフレ（別プロジェクト）のテンプレートは、このリポジトリの対象外。
