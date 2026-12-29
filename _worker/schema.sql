-- Tables for the grandparents-workouts worker (Cloudflare D1).
CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY, value TEXT NOT NULL);            -- 'plan': names and workouts, as JSON; 'own:<person>': exercises they added
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY, date TEXT NOT NULL, person TEXT NOT NULL,
  kind TEXT NOT NULL,          -- strength, walk or gentle
  title TEXT NOT NULL, minutes INTEGER NOT NULL, feel TEXT NOT NULL,   -- easy, good, hard or hurt
  vest INTEGER NOT NULL DEFAULT 0,
  effort TEXT NOT NULL DEFAULT 'usual');   -- how much they chose to do that day: easy, usual or strong
CREATE INDEX IF NOT EXISTS sessions_date ON sessions (date);
CREATE TABLE IF NOT EXISTS devices (hash TEXT PRIMARY KEY, made INTEGER NOT NULL);         -- unlocked devices, never the key itself
CREATE TABLE IF NOT EXISTS tries (id TEXT PRIMARY KEY, ip TEXT NOT NULL, at INTEGER NOT NULL);   -- wrong PINs in the last hour
