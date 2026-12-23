ALTER TABLE wl_Comment ADD COLUMN anchor TEXT;
ALTER TABLE wl_Comment ADD COLUMN anchorUrl TEXT;
ALTER TABLE wl_Comment ADD COLUMN anchorText TEXT;

CREATE INDEX IF NOT EXISTS wl_comment_url_anchor_idx ON wl_Comment(url, anchor);



