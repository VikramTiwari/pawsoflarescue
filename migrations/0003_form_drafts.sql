-- Cross-device save-and-resume drafts for native web applications
CREATE TABLE IF NOT EXISTS form_drafts (
  token TEXT PRIMARY KEY,
  form_key TEXT NOT NULL,
  data TEXT NOT NULL DEFAULT '{}',
  step INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_form_drafts_updated ON form_drafts (updated_at);
