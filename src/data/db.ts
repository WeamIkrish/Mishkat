import * as SQLite from 'expo-sqlite';
import quran from '../../assets/quran/quran.json';
import adhkar from './adhkar.json';
import { normalizeArabic, type Line, type Surah, type Verse } from '../lib/quran';

const SCHEMA_VERSION = 1;
const DATA_VERSION = 3;
export const db = SQLite.openDatabaseSync('mishkat.db');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS surahs(id INTEGER PRIMARY KEY, name TEXT NOT NULL, verse_count INTEGER NOT NULL, basmala TEXT);
CREATE TABLE IF NOT EXISTS verses(id INTEGER PRIMARY KEY, surah_id INTEGER NOT NULL REFERENCES surahs(id), ayah INTEGER NOT NULL, page INTEGER NOT NULL, juz INTEGER, hizb INTEGER, text TEXT NOT NULL, search TEXT NOT NULL, UNIQUE(surah_id, ayah));
CREATE INDEX IF NOT EXISTS verses_page ON verses(page);
CREATE INDEX IF NOT EXISTS verses_juz ON verses(juz);
CREATE INDEX IF NOT EXISTS verses_hizb ON verses(hizb);
CREATE TABLE IF NOT EXISTS juz(id INTEGER PRIMARY KEY, first_verse INTEGER NOT NULL REFERENCES verses(id));
CREATE TABLE IF NOT EXISTS hizb(id INTEGER PRIMARY KEY, first_verse INTEGER NOT NULL REFERENCES verses(id));
CREATE TABLE IF NOT EXISTS pages(id INTEGER PRIMARY KEY, first_verse INTEGER NOT NULL REFERENCES verses(id));
CREATE TABLE IF NOT EXISTS page_lines(page INTEGER PRIMARY KEY, lines TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reciters(id TEXT PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS audio_files(reciter_id TEXT NOT NULL, surah INTEGER NOT NULL, url TEXT NOT NULL, local_uri TEXT, PRIMARY KEY(reciter_id, surah));
CREATE TABLE IF NOT EXISTS bookmarks(id INTEGER PRIMARY KEY AUTOINCREMENT, verse_id INTEGER NOT NULL UNIQUE REFERENCES verses(id), folder TEXT NOT NULL DEFAULT 'عام', note TEXT NOT NULL DEFAULT '', created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reading_progress(day TEXT NOT NULL, page INTEGER NOT NULL, PRIMARY KEY(day, page));
CREATE TABLE IF NOT EXISTS khatmah(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, days INTEGER NOT NULL CHECK(days > 0), start TEXT NOT NULL, completed INTEGER NOT NULL DEFAULT 0, finished TEXT);
CREATE TABLE IF NOT EXISTS adhkar(id INTEGER PRIMARY KEY, category TEXT NOT NULL, text TEXT NOT NULL, repeat INTEGER NOT NULL, reference TEXT NOT NULL, favorite INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS user_settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS download_history(id INTEGER PRIMARY KEY AUTOINCREMENT, reciter_id TEXT NOT NULL, surah INTEGER NOT NULL, status TEXT NOT NULL, at TEXT NOT NULL);
`;

const searchKey = (s: string) => [...new Set([normalizeArabic(s), normalizeArabic(s.replace(/\u0670/g, ''))])].join(' | ');

export const getKV = (key: string) => db.getFirstSync<{ value: string }>('SELECT value FROM user_settings WHERE key=?', key)?.value ?? null;
export const setKV = (key: string, value: string) => { db.runSync('INSERT OR REPLACE INTO user_settings VALUES(?,?)', key, value); };

export function initDb() {
  db.execSync('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
  db.execSync(SCHEMA);
  db.execSync(`PRAGMA user_version=${SCHEMA_VERSION}`);
  const stamp = `${DATA_VERSION}:${quran.sha256}:${JSON.stringify(adhkar)}`;
  if (getKV('data_stamp') === stamp) return;
  const data = quran as unknown as { surahs?: Surah[]; verses: Verse[]; pages?: Line[][] };
  db.withTransactionSync(() => {
    db.execSync('PRAGMA defer_foreign_keys=ON; DELETE FROM juz; DELETE FROM hizb; DELETE FROM pages; DELETE FROM page_lines;');
    const addSurah = db.prepareSync('INSERT INTO surahs VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, basmala=excluded.basmala');
    const addVerse = db.prepareSync('INSERT INTO verses VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET surah_id=excluded.surah_id, ayah=excluded.ayah, page=excluded.page, text=excluded.text, search=excluded.search');
    for (const x of data.surahs ?? []) addSurah.executeSync(x.id, x.name, 0, x.basmala);
    // juz and hizb stay empty: the official document does not mark them.
    data.verses.forEach((v, i) => addVerse.executeSync(i + 1, v.surah, v.ayah, v.page, null, null, v.text, searchKey(v.text)));
    data.pages?.forEach((lines, i) => db.runSync('INSERT INTO page_lines VALUES(?,?)', i + 1, JSON.stringify(lines)));
    addSurah.finalizeSync(); addVerse.finalizeSync();
    db.execSync(`UPDATE surahs SET verse_count=(SELECT COUNT(*) FROM verses WHERE surah_id=surahs.id);
      INSERT INTO juz SELECT juz, MIN(id) FROM verses WHERE juz IS NOT NULL GROUP BY juz;
      INSERT INTO hizb SELECT hizb, MIN(id) FROM verses WHERE hizb IS NOT NULL GROUP BY hizb;
      INSERT INTO pages SELECT page, MIN(id) FROM verses GROUP BY page;
      `);
    const favorites = new Set(db.getAllSync<{ text: string }>('SELECT text FROM adhkar WHERE favorite=1').map(a => a.text));
    db.execSync('DELETE FROM adhkar');
    for (const a of adhkar as { category: string; text: string; repeat: number; reference: string }[])
      db.runSync('INSERT INTO adhkar(category,text,repeat,reference,favorite) VALUES(?,?,?,?,?)', a.category, a.text, a.repeat, a.reference, favorites.has(a.text) ? 1 : 0);
    setKV('data_stamp', stamp);
  });
}
