import { Directory, File, Paths } from 'expo-file-system';
import { db } from '../data/db';
import { audioRow } from './source';

const fileFor = (reciter: string, surah: number) => new File(Paths.document, 'audio', reciter, `${surah}.mp3`);
const log = (reciter: string, surah: number, status: string) => db.runSync('INSERT INTO download_history(reciter_id,surah,status,at) VALUES(?,?,?,?)', reciter, surah, status, new Date().toISOString());

/** Local path is rebuilt each time: the iOS container path can change between updates. */
export const localUri = (reciter: string, surah: number) => { const f = fileFor(reciter, surah); return f.exists ? f.uri : null; };

export async function download(reciter: string, surah: number, onProgress: (ratio: number) => void) {
  const row = audioRow(reciter, surah);
  if (!row) throw new Error('لا يوجد ملف');
  new Directory(Paths.document, 'audio', reciter).create({ intermediates: true, idempotent: true });
  const part = new File(Paths.document, 'audio', reciter, `${surah}.part`);
  if (part.exists) part.delete();
  try {
    const task = File.createDownloadTask(row.url, part, { onProgress: ({ bytesWritten, totalBytes }) => { if (totalBytes > 0) onProgress(bytesWritten / totalBytes); } });
    await task.downloadAsync();
    const target = fileFor(reciter, surah);
    if (target.exists) target.delete();
    await part.move(target);
    log(reciter, surah, 'done');
  } catch (e) {
    if (part.exists) part.delete();
    log(reciter, surah, 'failed');
    throw e;
  }
}
export function removeDownload(reciter: string, surah: number) {
  const f = fileFor(reciter, surah);
  if (f.exists) f.delete();
  log(reciter, surah, 'deleted');
}
