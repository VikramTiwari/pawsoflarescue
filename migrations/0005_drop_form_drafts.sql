-- Drop unused server-side form drafts table (auto-save uses localStorage directly)
DROP INDEX IF EXISTS idx_form_drafts_updated;
DROP TABLE IF EXISTS form_drafts;
