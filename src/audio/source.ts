import { db } from '../data/db';
import type { Reciter } from '../data/reciters';

/** Reads the real file names from the archive's metadata; no URL is guessed. Cached in audio_files. */
export async function ensureManifest(r: Reciter) {
  const count = () => db.getFirstSync<{ n: number }>('SELECT COUNT(*) n FROM audio_files WHERE reciter_id=?', r.id)!.n;
  if (count() === 114) return;
  const res = await fetch(`https://archive.org/metadata/${r.archiveItem}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { files = [] } = (await res.json()) as { files?: { name: string; source?: string }[] };
  db.withTransactionSync(() => {
    db.runSync('INSERT OR REPLACE INTO reciters VALUES(?,?)', r.id, r.name);
    for (const f of files) {
      const m = /^(\d{3})\D.*\.mp3$/i.exec(f.name);
      const surah = m ? Number(m[1]) : 0;
      if (f.source === 'original' && surah >= 1 && surah <= 114)
        db.runSync('INSERT OR IGNORE INTO audio_files(reciter_id,surah,url) VALUES(?,?,?)', r.id, surah, `https://archive.org/download/${r.archiveItem}/${encodeURIComponent(f.name)}`);
    }
  });
  if (count() !== 114) throw new Error(`ملفات ناقصة: ${114 - count()}`);
}
export type AudioRow = { surah: number; url: string; local_uri: string | null };
export const audioRow = (reciter: string, surah: number) => db.getFirstSync<AudioRow>('SELECT surah,url,local_uri FROM audio_files WHERE reciter_id=? AND surah=?', reciter, surah);
export const audioRows = (reciter: string) => db.getAllSync<AudioRow>('SELECT surah,url,local_uri FROM audio_files WHERE reciter_id=? ORDER BY surah', reciter);
