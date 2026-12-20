# 日本一周ドライブ データベース

配信「日本一周ドライブ」の視聴者向けデータベースサイトです。Cloudflare Pages で公開します。

- `public/` … 公開するページ（Cloudflare Pages の「ビルドの出力先」）。`public/data/` には公開してよい数字だけが入ります。
- `functions/` … ログインと本人用データの窓口（Cloudflare Pages Functions）。
- `schema.sql` … D1（データベース）の表。
- `tools/` … 配信用ノートPCで動かす書き出しスクリプト。`tools/config.json` と `tools/state/` はリポジトリに入れません。

好感度の内訳・おみやげの中身・飾り・豆などの本人用データは、このリポジトリには入れず、ノートPCから D1 に直接送ります。
設定の手順は `docs/手順書.md` にあります。
