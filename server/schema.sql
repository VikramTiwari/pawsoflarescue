-- Paws of L.A. Rescue CRM — PostgreSQL Schema
-- Compatible with Neon, Supabase, Railway, Render, local Postgres, and embedded PGlite.

CREATE TABLE IF NOT EXISTS dogs (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  short_subtitle TEXT NOT NULL DEFAULT '',
  age TEXT NOT NULL DEFAULT 'Unknown',
  weight TEXT NOT NULL DEFAULT 'TBD',
  breed TEXT NOT NULL DEFAULT 'Mixed Breed',
  location TEXT NOT NULL DEFAULT 'Los Angeles, CA',
  location_note TEXT,
  attributes JSONB NOT NULL DEFAULT '[]'::jsonb,
  summary_paragraphs JSONB NOT NULL DEFAULT '[]'::jsonb,
  full_bio_paragraphs JSONB NOT NULL DEFAULT '[]'::jsonb,
  thumbnail TEXT NOT NULL DEFAULT '/images/home-adoptable-mick.webp',
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  stage TEXT NOT NULL DEFAULT 'Intake',
  intake_date TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'City Shelter',
  foster_contact_id TEXT,
  adopter_contact_id TEXT,
  show_on_website BOOLEAN NOT NULL DEFAULT FALSE,
  medical JSONB NOT NULL DEFAULT '{}'::jsonb,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT 'Los Angeles, CA',
  roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  housing TEXT NOT NULL DEFAULT 'Unknown',
  landlord_consent BOOLEAN NOT NULL DEFAULT FALSE,
  age_verified_21 BOOLEAN NOT NULL DEFAULT FALSE,
  age_verified_25 BOOLEAN NOT NULL DEFAULT FALSE,
  background_check BOOLEAN NOT NULL DEFAULT FALSE,
  volunteer_area TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS contact_notes (
  id TEXT PRIMARY KEY,
  contact_id TEXT NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
  date TEXT NOT NULL,
  text TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS applications (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New',
  applicant_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT 'Los Angeles, CA',
  dog_name TEXT,
  contact_id TEXT REFERENCES contacts(id) ON DELETE SET NULL,
  summary TEXT NOT NULL DEFAULT '',
  submitted_at TEXT NOT NULL,
  assigned_to TEXT NOT NULL DEFAULT 'Rescue Care Coordinator',
  reviewer_notes TEXT NOT NULL DEFAULT '',
  housing TEXT,
  landlord_consent BOOLEAN,
  documents JSONB
);

CREATE TABLE IF NOT EXISTS donations (
  id TEXT PRIMARY KEY,
  donor_name TEXT NOT NULL,
  email TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  frequency TEXT NOT NULL DEFAULT 'One-time',
  method TEXT NOT NULL DEFAULT 'Donorbox',
  date TEXT NOT NULL,
  honoree TEXT,
  comment TEXT,
  stewardship_status TEXT NOT NULL DEFAULT 'Pending Letter',
  tax_receipt_sent BOOLEAN NOT NULL DEFAULT FALSE,
  contact_id TEXT REFERENCES contacts(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  dog_id TEXT REFERENCES dogs(id) ON DELETE SET NULL,
  dog_name TEXT NOT NULL,
  category TEXT NOT NULL,
  item TEXT NOT NULL,
  vendor TEXT NOT NULL DEFAULT '',
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  assignee TEXT NOT NULL DEFAULT 'Rescue Care Coordinator',
  due_date TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Normal',
  status TEXT NOT NULL DEFAULT 'Open',
  related_type TEXT,
  related_label TEXT
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  answer TEXT,
  birthday TEXT
);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,
  text TEXT NOT NULL,
  kind TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS volunteer_shifts (
  id TEXT PRIMARY KEY,
  date_label TEXT NOT NULL,
  time_label TEXT NOT NULL,
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  shift_type TEXT NOT NULL CHECK (shift_type IN ('On-Site', 'Remote')),
  capacity INTEGER NOT NULL DEFAULT 10,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS volunteer_rsvps (
  id TEXT PRIMARY KEY,
  shift_id TEXT NOT NULL REFERENCES volunteer_shifts(id) ON DELETE CASCADE,
  client_key TEXT NOT NULL,
  volunteer_name TEXT,
  volunteer_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (shift_id, client_key)
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'coordinator', 'volunteer', 'foster', 'pet_parent')),
  phone TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT 'Los Angeles, CA',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workflow_templates (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('adoption', 'fundraising', 'foster', 'intake', 'volunteer', 'pass_stay', 'custom')),
  summary TEXT NOT NULL DEFAULT '',
  audience_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workflow_runs (
  id TEXT PRIMARY KEY,
  template_id TEXT REFERENCES workflow_templates(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Completed', 'Archived')),
  owner_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  owner_name TEXT NOT NULL DEFAULT 'Paws Team',
  owner_email TEXT,
  linked_entity_type TEXT,
  linked_entity_label TEXT,
  visibility_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_channels (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  allowed_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL REFERENCES chat_channels(id) ON DELETE CASCADE,
  parent_id TEXT REFERENCES chat_messages(id) ON DELETE CASCADE,
  author_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL,
  is_bot BOOLEAN NOT NULL DEFAULT FALSE,
  body TEXT NOT NULL,
  linked_entity_type TEXT,
  linked_entity_id TEXT,
  linked_entity_label TEXT,
  linked_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_channel_created
  ON chat_messages (channel_id, created_at ASC);
