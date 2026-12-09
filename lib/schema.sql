PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  phone         TEXT    NOT NULL UNIQUE,
  full_name     TEXT,
  cafe_name     TEXT,
  province      TEXT,
  city          TEXT,
  contact_phone TEXT,
  password_hash TEXT,
  role          TEXT    NOT NULL DEFAULT 'owner',
  trial_ends_at TEXT    NOT NULL,
  plan          TEXT    NOT NULL DEFAULT 'trial',
  plan_ends_at  TEXT,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  phone      TEXT    NOT NULL,
  code       TEXT    NOT NULL,
  purpose    TEXT    NOT NULL,              -- signup | reset
  token      TEXT    NOT NULL UNIQUE,       -- handed to the client after verification
  attempts   INTEGER NOT NULL DEFAULT 0,
  used       INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_otp_phone ON otp_codes (phone, purpose);

CREATE TABLE IF NOT EXISTS companies (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name       TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS company_members (
  company_id INTEGER NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role       TEXT    NOT NULL DEFAULT 'staff',   -- owner | staff
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (company_id, user_id)
);

CREATE TABLE IF NOT EXISTS systems (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER REFERENCES users(id) ON DELETE CASCADE, -- NULL = builtin/catalog
  title       TEXT    NOT NULL,
  url         TEXT    NOT NULL,
  category    TEXT    NOT NULL,
  description TEXT,
  tags        TEXT,
  is_builtin  INTEGER NOT NULL DEFAULT 0,
  sort_order  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_systems_user ON systems (user_id);

CREATE TABLE IF NOT EXISTS my_links (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      TEXT    NOT NULL,
  url        TEXT    NOT NULL,
  category   TEXT,
  note       TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS checklists (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      TEXT    NOT NULL,
  icon       TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS checklist_items (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  checklist_id INTEGER NOT NULL REFERENCES checklists(id) ON DELETE CASCADE,
  title        TEXT    NOT NULL,
  note         TEXT,
  done         INTEGER NOT NULL DEFAULT 0,
  done_at      TEXT,
  sort_order   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS invoices (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  number       TEXT    NOT NULL,
  customer     TEXT,
  customer_phone TEXT,
  items_json   TEXT    NOT NULL DEFAULT '[]',
  total        INTEGER NOT NULL DEFAULT 0,
  discount     INTEGER NOT NULL DEFAULT 0,
  payable      INTEGER NOT NULL DEFAULT 0,
  note         TEXT,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_invoices_user ON invoices (user_id, created_at);

CREATE TABLE IF NOT EXISTS files (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,  -- uploader
  company_id    INTEGER REFERENCES companies(id) ON DELETE CASCADE,
  recipient_id  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  original_name TEXT    NOT NULL,
  stored_name   TEXT    NOT NULL,
  mime          TEXT,
  size          INTEGER NOT NULL,
  status        TEXT    NOT NULL DEFAULT 'received', -- received | sent | print
  note          TEXT,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_files_user ON files (user_id, created_at);

CREATE TABLE IF NOT EXISTS tickets (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject    TEXT    NOT NULL,
  priority   TEXT    NOT NULL DEFAULT 'normal',
  status     TEXT    NOT NULL DEFAULT 'open',   -- open | answered | closed
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ticket_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id  INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  from_admin INTEGER NOT NULL DEFAULT 0,
  body       TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS news (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT    NOT NULL,
  body       TEXT    NOT NULL,
  tag        TEXT,
  published  INTEGER NOT NULL DEFAULT 1,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ratebooks (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  province   TEXT    NOT NULL,
  city       TEXT,
  title      TEXT    NOT NULL,
  category   TEXT,
  body       TEXT,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ratebooks_province ON ratebooks (province);

CREATE TABLE IF NOT EXISTS subscriptions (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan       TEXT    NOT NULL,
  price      INTEGER NOT NULL,
  months     INTEGER NOT NULL,
  status     TEXT    NOT NULL DEFAULT 'pending',  -- pending | paid | failed | free
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  paid_at    TEXT
);

CREATE TABLE IF NOT EXISTS tools_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  tool       TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);
