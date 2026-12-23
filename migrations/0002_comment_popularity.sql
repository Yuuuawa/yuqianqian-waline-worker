ALTER TABLE wl_Comment ADD COLUMN popularity REAL NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS wl_comment_url_popularity_idx
  ON wl_Comment(url, status, rid, popularity DESC, insertedAt DESC, id DESC);


