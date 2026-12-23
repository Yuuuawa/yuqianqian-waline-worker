CREATE TABLE IF NOT EXISTS wl_comment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  comment TEXT,
  inserted_at DATETIME,
  ip TEXT,
  link TEXT,
  mail TEXT,
  nick TEXT,
  pid INTEGER,
  rid INTEGER,
  sticky BIT,
  status TEXT,
  ua TEXT,
  url TEXT,
  created_at DATETIME,
  updated_at DATETIME,
  like_count INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS wl_counter (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  time INTEGER,
  url TEXT,
  title TEXT,
  created_at DATETIME,
  updated_at DATETIME,
  reaction0 INTEGER DEFAULT 0,
  reaction1 INTEGER DEFAULT 0,
  reaction2 INTEGER DEFAULT 0,
  reaction3 INTEGER DEFAULT 0,
  reaction4 INTEGER DEFAULT 0,
  reaction5 INTEGER DEFAULT 0,
  reaction6 INTEGER DEFAULT 0,
  reaction7 INTEGER DEFAULT 0,
  reaction8 INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS wl_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  display_name TEXT,
  email TEXT,
  password TEXT,
  type TEXT,
  label TEXT,
  url TEXT,
  avatar TEXT,
  github TEXT,
  twitter TEXT,
  facebook TEXT,
  google TEXT,
  weibo TEXT,
  qq TEXT,
  oidc TEXT,
  "2fa" TEXT,
  created_at DATETIME,
  updated_at DATETIME
);

CREATE INDEX IF NOT EXISTS idx_wl_comment_url_status_rid ON wl_comment (url, status, rid);
CREATE INDEX IF NOT EXISTS idx_wl_comment_user_id ON wl_comment (user_id);
CREATE INDEX IF NOT EXISTS idx_wl_comment_mail ON wl_comment (mail);
CREATE INDEX IF NOT EXISTS idx_wl_counter_url ON wl_counter (url);
CREATE UNIQUE INDEX IF NOT EXISTS idx_wl_users_email ON wl_users (email);
