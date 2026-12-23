// All local storage (SQLite) lives here.
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('pathtrail.db');

db.execSync(`
  CREATE TABLE IF NOT EXISTS points (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day TEXT, session INTEGER, lat REAL, lng REAL, time INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_day ON points(day);
  CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
`);

// Local date as YYYY-MM-DD
export function toDay(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// A session is one Start -> Stop. Separate sessions are drawn as separate lines.
export function newSession() {
  db.runSync("INSERT OR REPLACE INTO meta VALUES ('session', ?)", String(Date.now()));
}

export function savePoint({ coords, timestamp }) {
  if (coords.accuracy > 50) return; // skip weak GPS readings
  const row = db.getFirstSync("SELECT value FROM meta WHERE key = 'session'");
  db.runSync(
    'INSERT INTO points (day, session, lat, lng, time) VALUES (?, ?, ?, ?, ?)',
    toDay(new Date(timestamp)), Number(row?.value ?? 0),
    coords.latitude, coords.longitude, timestamp
  );
}

export const getPoints = (day) =>
  db.getAllSync('SELECT * FROM points WHERE day = ? ORDER BY time', day);

export const getDays = () =>
  db.getAllSync('SELECT DISTINCT day FROM points').map((r) => r.day);

export const deleteDay = (day) => db.runSync('DELETE FROM points WHERE day = ?', day);