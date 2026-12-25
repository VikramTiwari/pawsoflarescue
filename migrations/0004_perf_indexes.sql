-- Performance indexes for frequently filtered and joined CRM/public columns
CREATE INDEX IF NOT EXISTS idx_volunteer_rsvps_shift_id ON volunteer_rsvps (shift_id);
CREATE INDEX IF NOT EXISTS idx_volunteer_rsvps_client_key ON volunteer_rsvps (client_key);
CREATE INDEX IF NOT EXISTS idx_contact_notes_contact_id ON contact_notes (contact_id);
CREATE INDEX IF NOT EXISTS idx_expenses_dog_id ON expenses (dog_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications (status);
CREATE INDEX IF NOT EXISTS idx_workflow_runs_owner_user_id ON workflow_runs (owner_user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks (status);
CREATE INDEX IF NOT EXISTS idx_messages_status ON messages (status);
