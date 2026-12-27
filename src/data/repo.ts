import { db } from './db';
import { dayKey } from '../lib/khatmah';
import { normalizeArabic, type Line } from '../lib/quran';

export type VerseRow = { id: number; surah_id: number; name: string; ayah: number; page: number; juz: number | null; hizb: number | null; text: string; basmala: string | null };
const SELECT = 'SELECT v.id,v.surah_id,s.name,v.ayah,v.page,v.juz,v.hizb,v.text,s.basmala FROM verses v JOIN surahs s ON s.id=v.surah_id';

export const surahs = () => db.getAllSync<{ id: number; name: string; verse_count: number }>('SELECT * FROM surahs ORDER BY id');
export const divisions = (table: 'juz' | 'hizb' | 'pages') => db.getAllSync<{ id: number; name: string; ayah: number }>(`SELECT d.id, s.name, v.ayah FROM ${table} d JOIN verses v ON v.id=d.first_verse JOIN surahs s ON s.id=v.surah_id ORDER BY d.id`);
export const versesBy = (column: 'surah_id' | 'page' | 'juz' | 'hizb', value: number) => db.getAllSync<VerseRow>(`${SELECT} WHERE v.${column}=? ORDER BY v.id`, value);
export const verse = (id: number) => db.getFirstSync<VerseRow>(`${SELECT} WHERE v.id=?`, id);
export const pageLines = (page: number): Line[] => JSON.parse(db.getFirstSync<{ lines: string }>('SELECT lines FROM page_lines WHERE page=?', page)?.lines ?? '[]');
export const pageCount = () => db.getFirstSync<{ n: number | null }>('SELECT MAX(id) n FROM pages')?.n ?? 0;
export function searchVerses(q: string) {
  const key = normalizeArabic(q);
  return key.length < 2 ? [] : db.getAllSync<VerseRow>(`${SELECT} WHERE instr(v.search, ?) > 0 ORDER BY v.id LIMIT 200`, key);
}

export type Bookmark = VerseRow & { bid: number; folder: string; note: string };
export const bookmarks = () => db.getAllSync<Bookmark>(`SELECT b.id bid,b.folder,b.note,v.id,v.surah_id,s.name,v.ayah,v.page,v.juz,v.hizb,v.text,s.basmala FROM bookmarks b JOIN verses v ON v.id=b.verse_id JOIN surahs s ON s.id=v.surah_id ORDER BY b.folder,v.id`);
export const addBookmark = (verseId: number) => db.runSync('INSERT OR IGNORE INTO bookmarks(verse_id,created) VALUES(?,?)', verseId, new Date().toISOString());
export const editBookmark = (id: number, folder: string, note: string) => db.runSync('UPDATE bookmarks SET folder=?, note=? WHERE id=?', folder.trim() || 'عام', note, id);
export const removeBookmark = (id: number) => db.runSync('DELETE FROM bookmarks WHERE id=?', id);

export type Khatmah = { id: number; name: string; days: number; start: string; completed: number; finished: string | null };
export const khatmahs = () => db.getAllSync<Khatmah>('SELECT * FROM khatmah ORDER BY finished IS NOT NULL, id DESC');
export const addKhatmah = (name: string, days: number) => db.runSync('INSERT INTO khatmah(name,days,start) VALUES(?,?,?)', name, days, dayKey());
export const removeKhatmah = (id: number) => db.runSync('DELETE FROM khatmah WHERE id=?', id);
export function setKhatmahPages(k: Khatmah, completed: number) {
  const total = pageCount(); const c = Math.max(0, Math.min(total, completed));
  db.runSync('UPDATE khatmah SET completed=?, finished=? WHERE id=?', c, total > 0 && c === total ? dayKey() : null, k.id);
}
/** Logs the page and advances every khatmah whose next page it is. */
export function markPageRead(page: number) {
  db.runSync('INSERT OR IGNORE INTO reading_progress VALUES(?,?)', dayKey(), page);
  for (const k of khatmahs()) if (!k.finished && k.completed + 1 === page) setKhatmahPages(k, page);
}
export const pagesToday = () => db.getFirstSync<{ n: number }>('SELECT COUNT(*) n FROM reading_progress WHERE day=?', dayKey())!.n;
export const history = () => db.getAllSync<{ day: string; n: number }>('SELECT day, COUNT(*) n FROM reading_progress GROUP BY day ORDER BY day DESC LIMIT 30');

export type Dhikr = { id: number; category: string; text: string; repeat: number; reference: string; favorite: number };
export const adhkar = (category: string) => category === 'favorites'
  ? db.getAllSync<Dhikr>('SELECT * FROM adhkar WHERE favorite=1')
  : db.getAllSync<Dhikr>('SELECT * FROM adhkar WHERE category=?', category);
export const toggleFavorite = (id: number) => db.runSync('UPDATE adhkar SET favorite=1-favorite WHERE id=?', id);
