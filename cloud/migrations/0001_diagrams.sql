CREATE TABLE IF NOT EXISTS diagrams (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  xml TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  creator_hash TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS diagrams_created_at ON diagrams(created_at);
CREATE INDEX IF NOT EXISTS diagrams_creator_created ON diagrams(creator_hash, created_at);
