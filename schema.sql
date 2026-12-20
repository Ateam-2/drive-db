-- D1 の表（Cloudflare のダッシュボード「D1」→ データベース → Console に貼って実行）
-- チャンネルIDそのものは保存しない。チャンネルIDから作った10文字のドライバーIDでつなぐ。

-- 本人用データ（好感度・おみやげの中身・飾り・豆など）。配信用ノートPCが30分ごとに、変わった人の分だけ書く
CREATE TABLE IF NOT EXISTS private_data (
  driver_id  TEXT PRIMARY KEY,
  data       TEXT NOT NULL,      -- 本人用の項目をまとめたJSON
  updated_at INTEGER NOT NULL    -- 書いた時刻（ミリ秒）
) WITHOUT ROWID;

-- Googleアカウントとドライバーの結びつき（Googleの名前やメールは保存しない）
CREATE TABLE IF NOT EXISTS links (
  google_sub TEXT PRIMARY KEY,   -- GoogleのアカウントID
  driver_id  TEXT NOT NULL,
  linked_at  INTEGER NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS links_driver ON links (driver_id);

-- 連携コード（10分で無効、1回きり）
CREATE TABLE IF NOT EXISTS link_codes (
  code       TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL,
  created_at INTEGER NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS link_codes_sub ON link_codes (google_sub);

-- 訪問者数（日ごとの人数だけ。/api/visit が無ければ自分で作る）
CREATE TABLE IF NOT EXISTS visits (
  day TEXT PRIMARY KEY,          -- 日本の日付 YYYY-MM-DD
  n   INTEGER NOT NULL
) WITHOUT ROWID;
